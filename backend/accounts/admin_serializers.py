from rest_framework import serializers
from .models import User


class AdminUserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    examen_count = serializers.IntegerField(read_only=True)
    fracture_examens = serializers.IntegerField(read_only=True)
    last_examen_at = serializers.DateTimeField(read_only=True, allow_null=True)

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'full_name',
            'email',
            'role',
            'telephone',
            'specialite',
            'is_active',
            'date_joined',
            'examen_count',
            'fracture_examens',
            'last_examen_at',
        ]

    def get_full_name(self, obj):
        name = f'{obj.first_name} {obj.last_name}'.strip()
        return name or obj.username


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['is_active']

    def validate(self, attrs):
        user = self.instance
        request_user = self.context['request'].user
        if user.id == request_user.id and attrs.get('is_active') is False:
            raise serializers.ValidationError(
                'Vous ne pouvez pas désactiver votre propre compte.'
            )
        if user.role == 'admin' and attrs.get('is_active') is False:
            raise serializers.ValidationError(
                'Impossible de désactiver un compte administrateur.'
            )
        return attrs
