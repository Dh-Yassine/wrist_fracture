from django.db import models
from django.conf import settings


class ExamenPatient(models.Model):
    LATERALITE_CHOICES = [
        ('D', 'Droite'),
        ('G', 'Gauche'),
    ]

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='examens',
    )
    nom_patient = models.CharField(max_length=150)
    lateralite = models.CharField(max_length=1, choices=LATERALITE_CHOICES, default='G')
    fracture_detectee = models.BooleanField(default=False)
    cree_le = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-cree_le']
        verbose_name = 'Examen'
        verbose_name_plural = 'Examens'

    def __str__(self):
        statut = 'Fracture' if self.fracture_detectee else 'Normal'
        return f'{self.nom_patient} — {self.get_lateralite_display()} — {statut}'


class ImageExamen(models.Model):
    examen = models.ForeignKey(
        ExamenPatient,
        on_delete=models.CASCADE,
        related_name='images',
    )
    image_originale = models.ImageField(upload_to='uploads/')
    image_annotee = models.ImageField(upload_to='annotated/', null=True, blank=True)
    fracture_detectee = models.BooleanField(default=False)
    nb_detections = models.IntegerField(default=0)
    confiance_max = models.FloatField(null=True, blank=True)
    detections_json = models.JSONField(default=list)
    cree_le = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['cree_le']


class CorrectionImage(models.Model):
    image_examen = models.OneToOneField(
        ImageExamen,
        on_delete=models.CASCADE,
        related_name='correction',
    )
    boxes_json = models.JSONField(default=list)
    est_fracture = models.BooleanField(default=False)
    cree_le = models.DateTimeField(auto_now_add=True)
    modifie_le = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Correction image #{self.image_examen_id} — {len(self.boxes_json)} box(es)'


class NvDataset(models.Model):
    LATERALITE_CHOICES = [('D', 'Droite'), ('G', 'Gauche')]

    examen = models.ForeignKey(
        ExamenPatient,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='nv_dataset',
    )
    image_examen = models.ForeignKey(
        ImageExamen,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='nv_dataset',
    )
    id_patient = models.AutoField(primary_key=True)
    nom_patient = models.CharField(max_length=150)
    lateralite = models.CharField(max_length=1, choices=LATERALITE_CHOICES)
    numero_incidence = models.IntegerField(default=1)
    chemin_image = models.CharField(max_length=500)
    chemin_reel = models.CharField(max_length=500, default='')
    chemin_label = models.CharField(max_length=500)
    est_fracture = models.BooleanField(default=False)
    boxes_json = models.JSONField(default=list)
    cree_le = models.DateTimeField(auto_now_add=True)
    modifie_le = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-cree_le']
        verbose_name = 'NV Dataset'
        unique_together = [('image_examen',)]
