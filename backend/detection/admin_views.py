from django.db.models import Count, Q
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole

from .models import ExamenPatient, NvDataset
from .serializers import AdminExamenListSerializer, ExamenPatientSerializer, NvDatasetSerializer


class AdminExamensView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        medecin_id = request.query_params.get('medecin_id')
        fracture = request.query_params.get('fracture')

        qs = (
            ExamenPatient.objects.select_related('utilisateur')
            .annotate(images_count=Count('images'))
            .order_by('-cree_le')
        )

        if q:
            qs = qs.filter(
                Q(nom_patient__icontains=q)
                | Q(utilisateur__username__icontains=q)
                | Q(utilisateur__first_name__icontains=q)
                | Q(utilisateur__last_name__icontains=q)
            )
        if medecin_id:
            qs = qs.filter(utilisateur_id=medecin_id)
        if fracture in ('1', 'true', 'yes'):
            qs = qs.filter(fracture_detectee=True)
        elif fracture in ('0', 'false', 'no'):
            qs = qs.filter(fracture_detectee=False)

        limit = min(int(request.query_params.get('limit', 100)), 200)
        qs = qs[:limit]

        serializer = AdminExamenListSerializer(
            qs, many=True, context={'request': request}
        )
        return Response(serializer.data)


class AdminExamenDetailView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request, examen_id):
        try:
            examen = ExamenPatient.objects.prefetch_related('images').get(id=examen_id)
        except ExamenPatient.DoesNotExist:
            return Response({'error': 'Examen introuvable.'}, status=404)

        serializer = ExamenPatientSerializer(examen, context={'request': request})
        data = serializer.data
        u = examen.utilisateur
        data['medecin'] = None
        if u:
            data['medecin'] = {
                'id': u.id,
                'username': u.username,
                'full_name': f'{u.first_name} {u.last_name}'.strip() or u.username,
                'email': u.email,
            }
        return Response(data)


class AdminDatasetView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        qs = NvDataset.objects.select_related('examen', 'image_examen').order_by('-cree_le')

        if q:
            qs = qs.filter(Q(nom_patient__icontains=q))

        limit = min(int(request.query_params.get('limit', 50)), 100)
        entries = qs[:limit]
        fracture_count = NvDataset.objects.filter(est_fracture=True).count()

        return Response({
            'total': NvDataset.objects.count(),
            'fracture_entries': fracture_count,
            'entries': NvDatasetSerializer(entries, many=True).data,
        })
