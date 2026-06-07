from rest_framework import serializers
from .models import ExamenPatient, ImageExamen, CorrectionImage, NvDataset


class ImageExamenSerializer(serializers.ModelSerializer):
    image_originale_url = serializers.SerializerMethodField()
    image_annotee_url = serializers.SerializerMethodField()

    class Meta:
        model = ImageExamen
        fields = [
            'id',
            'fracture_detectee',
            'nb_detections',
            'confiance_max',
            'detections_json',
            'image_originale_url',
            'image_annotee_url',
            'cree_le',
        ]

    def get_image_originale_url(self, obj):
        req = self.context.get('request')
        if obj.image_originale and req:
            return req.build_absolute_uri(obj.image_originale.url)
        return None

    def get_image_annotee_url(self, obj):
        req = self.context.get('request')
        if obj.image_annotee and req:
            return req.build_absolute_uri(obj.image_annotee.url)
        return None


class ExamenPatientSerializer(serializers.ModelSerializer):
    images = ImageExamenSerializer(many=True, read_only=True)
    lateralite_display = serializers.CharField(
        source='get_lateralite_display', read_only=True
    )

    class Meta:
        model = ExamenPatient
        fields = [
            'id',
            'nom_patient',
            'lateralite',
            'lateralite_display',
            'fracture_detectee',
            'cree_le',
            'images',
        ]


class AdminExamenListSerializer(serializers.ModelSerializer):
    lateralite_display = serializers.CharField(
        source='get_lateralite_display', read_only=True
    )
    images_count = serializers.IntegerField(read_only=True)
    medecin = serializers.SerializerMethodField()

    class Meta:
        model = ExamenPatient
        fields = [
            'id',
            'nom_patient',
            'lateralite',
            'lateralite_display',
            'fracture_detectee',
            'cree_le',
            'images_count',
            'medecin',
        ]

    def get_medecin(self, obj):
        u = obj.utilisateur
        if not u:
            return None
        name = f'{u.first_name} {u.last_name}'.strip()
        return {
            'id': u.id,
            'username': u.username,
            'full_name': name or u.username,
        }


class CorrectionImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CorrectionImage
        fields = ['id', 'image_examen', 'boxes_json', 'est_fracture', 'cree_le', 'modifie_le']
        read_only_fields = ['est_fracture', 'cree_le', 'modifie_le']


class NvDatasetSerializer(serializers.ModelSerializer):
    lateralite_display = serializers.CharField(
        source='get_lateralite_display', read_only=True
    )

    class Meta:
        model = NvDataset
        fields = [
            'id_patient',
            'nom_patient',
            'lateralite',
            'lateralite_display',
            'numero_incidence',
            'chemin_image',
            'chemin_label',
            'est_fracture',
            'boxes_json',
            'cree_le',
            'modifie_le',
        ]
