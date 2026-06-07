from django.contrib import admin
from .models import ExamenPatient, ImageExamen, CorrectionImage, NvDataset


class ImageExamenInline(admin.TabularInline):
    model = ImageExamen
    extra = 0


@admin.register(ExamenPatient)
class ExamenPatientAdmin(admin.ModelAdmin):
    list_display = ('id', 'nom_patient', 'lateralite', 'fracture_detectee', 'cree_le')
    list_filter = ('fracture_detectee', 'lateralite')
    inlines = [ImageExamenInline]


@admin.register(CorrectionImage)
class CorrectionImageAdmin(admin.ModelAdmin):
    list_display = ('id', 'image_examen', 'est_fracture', 'modifie_le')


@admin.register(NvDataset)
class NvDatasetAdmin(admin.ModelAdmin):
    list_display = ('id_patient', 'nom_patient', 'numero_incidence', 'est_fracture', 'cree_le')
