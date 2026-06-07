from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Administrateur'),
        ('medecin', 'Médecin'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='medecin')
    telephone = models.CharField(max_length=20, blank=True)
    specialite = models.CharField(max_length=100, blank=True)

    # first_name et last_name existent déjà dans AbstractUser ✅

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.username})"