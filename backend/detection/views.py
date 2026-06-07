import os
from pathlib import Path

from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated

from .models import ExamenPatient, ImageExamen, CorrectionImage
from .serializers import (
    ExamenPatientSerializer,
    CorrectionImageSerializer,
    NvDatasetSerializer,
)
from .utils import ajouter_au_nv_dataset

FORMATS_AUTORISES = {'png', 'jpg', 'jpeg', 'bmp', 'tiff', 'tif', 'webp'}


class AnalyzeView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        nom_patient = request.data.get('nom_patient', '').strip()
        lateralite = request.data.get('lateralite', 'G').strip() or 'G'
        if lateralite not in ('D', 'G'):
            lateralite = 'G'
        fichiers = request.FILES.getlist('images')

        erreurs = {}
        if not nom_patient:
            erreurs['nom_patient'] = 'Le nom du patient est requis.'
        if not fichiers:
            erreurs['images'] = 'Au moins une image est requise.'
        for f in fichiers:
            ext = f.name.rsplit('.', 1)[-1].lower()
            if ext not in FORMATS_AUTORISES:
                erreurs['images'] = f'Format non supporté : {f.name}'
                break
        if erreurs:
            return Response({'errors': erreurs}, status=400)

        examen = ExamenPatient.objects.create(
            utilisateur=request.user,
            nom_patient=nom_patient,
            lateralite=lateralite,
        )

        au_moins_une_fracture = False

        for fichier in fichiers:
            img_record = ImageExamen(examen=examen, image_originale=fichier)
            img_record.save()

            img_abs = os.path.join(settings.MEDIA_ROOT, str(img_record.image_originale))

            try:
                from .yolo_service import run_detection
                result = run_detection(img_abs, lateralite=lateralite)
            except Exception as e:
                img_record.delete()
                return Response(
                    {'errors': {'model': f'Erreur modèle YOLO : {str(e)}'}},
                    status=500,
                )

            rel_annotee = Path(result['image_annotee_path']).relative_to(settings.MEDIA_ROOT)
            img_record.fracture_detectee = result['fracture_detectee']
            img_record.nb_detections = result['nb_detections']
            img_record.confiance_max = result['confiance_max']
            img_record.detections_json = result['detections']
            img_record.image_annotee = str(rel_annotee)
            img_record.save()

            if result['fracture_detectee']:
                au_moins_une_fracture = True

        examen.fracture_detectee = au_moins_une_fracture
        examen.save()

        serializer = ExamenPatientSerializer(examen, context={'request': request})
        return Response(serializer.data, status=201)


class HistoriqueView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        examens = ExamenPatient.objects.filter(utilisateur=request.user)
        serializer = ExamenPatientSerializer(
            examens, many=True, context={'request': request}
        )
        return Response(serializer.data)


def _examen_for_user(request, examen_id):
    qs = ExamenPatient.objects.all()
    if getattr(request.user, 'role', None) != 'admin':
        qs = qs.filter(utilisateur=request.user)
    return qs.get(id=examen_id)


class ExamenDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, examen_id):
        try:
            examen = _examen_for_user(request, examen_id)
        except ExamenPatient.DoesNotExist:
            return Response({'error': 'Examen introuvable.'}, status=404)

        serializer = ExamenPatientSerializer(examen, context={'request': request})
        return Response(serializer.data)


class ValiderImageView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        examen_id = request.data.get('examen_id')
        if not examen_id:
            return Response({'error': 'examen_id requis.'}, status=400)

        try:
            examen = _examen_for_user(request, examen_id)
        except ExamenPatient.DoesNotExist:
            return Response({'error': 'Examen introuvable.'}, status=404)

        images = examen.images.all().order_by('cree_le')
        entrees = []

        for i, image in enumerate(images, start=1):
            boxes = []
            for d in image.detections_json or []:
                if d.get('cx_norm') is not None:
                    boxes.append({
                        'class_id': 3,
                        'cx': d['cx_norm'],
                        'cy': d['cy_norm'],
                        'w_norm': d['w_norm'],
                        'h_norm': d['h_norm'],
                    })

            entry = ajouter_au_nv_dataset(
                examen=examen,
                image_examen=image,
                boxes=boxes,
                numero_incidence=i,
            )
            entrees.append(NvDatasetSerializer(entry).data)

        return Response({
            'message': f'{len(entrees)} image(s) ajoutée(s) au NvDataset.',
            'entrees': entrees,
        }, status=201)


class EnregistrerCorrectionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        examen_id = request.data.get('examen_id')
        corrections = request.data.get('corrections', [])

        if not examen_id:
            return Response({'error': 'examen_id requis.'}, status=400)
        if not isinstance(corrections, list):
            return Response({'error': 'corrections doit être une liste.'}, status=400)

        try:
            examen = _examen_for_user(request, examen_id)
        except ExamenPatient.DoesNotExist:
            return Response({'error': 'Examen introuvable.'}, status=404)

        images_ordonnees = list(examen.images.all().order_by('cree_le'))
        resultats = []

        for item in corrections:
            image_id = item.get('image_id')
            boxes = item.get('boxes', [])

            try:
                image = ImageExamen.objects.get(id=image_id, examen=examen)
            except ImageExamen.DoesNotExist:
                continue

            boxes_valides = []
            for b in boxes:
                if all(k in b for k in ['class_id', 'cx', 'cy', 'w_norm', 'h_norm']):
                    boxes_valides.append({
                        'class_id': 3,
                        'cx': float(b['cx']),
                        'cy': float(b['cy']),
                        'w_norm': float(b['w_norm']),
                        'h_norm': float(b['h_norm']),
                    })

            est_fracture = len(boxes_valides) > 0

            correction, _ = CorrectionImage.objects.update_or_create(
                image_examen=image,
                defaults={
                    'boxes_json': boxes_valides,
                    'est_fracture': est_fracture,
                },
            )

            try:
                numero = images_ordonnees.index(image) + 1
            except ValueError:
                numero = 1

            entry = ajouter_au_nv_dataset(
                examen=examen,
                image_examen=image,
                boxes=boxes_valides,
                numero_incidence=numero,
            )

            resultats.append({
                'correction': CorrectionImageSerializer(correction).data,
                'nv_dataset': NvDatasetSerializer(entry).data,
            })

        return Response({
            'examen_id': examen_id,
            'message': f'{len(resultats)} image(s) corrigée(s) et ajoutée(s) au NvDataset.',
            'resultats': resultats,
        }, status=201)
