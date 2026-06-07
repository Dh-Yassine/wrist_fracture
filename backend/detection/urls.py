from django.urls import path
from .views import (
    AnalyzeView,
    HistoriqueView,
    ExamenDetailView,
    ValiderImageView,
    EnregistrerCorrectionView,
)
from .admin_views import AdminExamensView, AdminExamenDetailView, AdminDatasetView

urlpatterns = [
    path('analyze/', AnalyzeView.as_view(), name='detection-analyze'),
    path('historique/', HistoriqueView.as_view(), name='detection-historique'),
    path('examens/<int:examen_id>/', ExamenDetailView.as_view(), name='detection-examen-detail'),
    path('valider/', ValiderImageView.as_view(), name='detection-valider'),
    path('corrections/enregistrer/', EnregistrerCorrectionView.as_view(), name='detection-corrections-enregistrer'),
    path('admin/examens/', AdminExamensView.as_view(), name='admin-examens'),
    path('admin/examens/<int:examen_id>/', AdminExamenDetailView.as_view(), name='admin-examen-detail'),
    path('admin/dataset/', AdminDatasetView.as_view(), name='admin-dataset'),
]
