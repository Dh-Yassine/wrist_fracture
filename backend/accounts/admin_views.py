from datetime import timedelta

from django.db.models import Count, Max, Q
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from detection.models import ExamenPatient, ImageExamen, NvDataset
from detection.serializers import ExamenPatientSerializer

from .admin_serializers import AdminUserSerializer, AdminUserUpdateSerializer
from .models import User
from .permissions import IsAdminRole


def _medecin_queryset():
    return User.objects.filter(role='medecin').annotate(
        examen_count=Count('examens', distinct=True),
        fracture_examens=Count(
            'examens',
            filter=Q(examens__fracture_detectee=True),
            distinct=True,
        ),
        last_examen_at=Max('examens__cree_le'),
    )


class AdminStatsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        now = timezone.now()
        since_7d = now - timedelta(days=7)
        since_30d = now - timedelta(days=30)

        medecins = User.objects.filter(role='medecin')
        examens = ExamenPatient.objects.all()
        images = ImageExamen.objects.all()

        recent_examens = (
            ExamenPatient.objects.select_related('utilisateur')
            .order_by('-cree_le')[:8]
        )
        recent_payload = []
        for ex in recent_examens:
            u = ex.utilisateur
            recent_payload.append({
                'id': ex.id,
                'nom_patient': ex.nom_patient,
                'fracture_detectee': ex.fracture_detectee,
                'cree_le': ex.cree_le,
                'medecin': {
                    'id': u.id if u else None,
                    'username': u.username if u else None,
                    'full_name': (
                        f'{u.first_name} {u.last_name}'.strip() if u else '—'
                    ),
                },
            })

        top_medecins = list(
            _medecin_queryset()
            .order_by('-examen_count')[:5]
            .values(
                'id',
                'username',
                'first_name',
                'last_name',
                'examen_count',
                'last_examen_at',
            )
        )

        total_ex = examens.count()
        fractures = examens.filter(fracture_detectee=True).count()

        return Response({
            'medecins_total': medecins.count(),
            'medecins_actifs': medecins.filter(is_active=True).count(),
            'medecins_inactifs': medecins.filter(is_active=False).count(),
            'examens_total': total_ex,
            'examens_7j': examens.filter(cree_le__gte=since_7d).count(),
            'examens_30j': examens.filter(cree_le__gte=since_30d).count(),
            'images_total': images.count(),
            'fractures_detectees': fractures,
            'taux_fracture': round(fractures / total_ex * 100, 1) if total_ex else 0,
            'nv_dataset_total': NvDataset.objects.count(),
            'recent_examens': recent_payload,
            'top_medecins': top_medecins,
        })


class AdminUsersView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        qs = _medecin_queryset().order_by('-date_joined')
        if q:
            qs = qs.filter(
                Q(username__icontains=q)
                | Q(first_name__icontains=q)
                | Q(last_name__icontains=q)
                | Q(email__icontains=q)
            )
        serializer = AdminUserSerializer(qs, many=True)
        return Response(serializer.data)


class AdminUserDetailView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request, user_id):
        try:
            user = _medecin_queryset().get(id=user_id, role='medecin')
        except User.DoesNotExist:
            return Response({'error': 'Médecin introuvable.'}, status=404)

        examens = (
            ExamenPatient.objects.filter(utilisateur=user)
            .prefetch_related('images')
            .order_by('-cree_le')[:50]
        )
        return Response({
            'user': AdminUserSerializer(user).data,
            'examens': ExamenPatientSerializer(
                examens, many=True, context={'request': request}
            ).data,
        })

    def patch(self, request, user_id):
        try:
            user = User.objects.get(id=user_id, role='medecin')
        except User.DoesNotExist:
            return Response({'error': 'Médecin introuvable.'}, status=404)

        serializer = AdminUserUpdateSerializer(
            user, data=request.data, partial=True, context={'request': request}
        )
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)
        serializer.save()
        refreshed = _medecin_queryset().get(id=user_id)
        return Response(AdminUserSerializer(refreshed).data)
