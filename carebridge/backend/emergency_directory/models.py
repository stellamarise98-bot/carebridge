from django.db import models


class Contact(models.Model):
    class Category(models.TextChoices):
        NATIONAL = "national", "National emergency number"
        AMBULANCE = "ambulance", "Ambulance"
        POLICE = "police", "Police"
        FIRE = "fire", "Fire"
        HOSPITAL = "hospital", "Hospital"
        POISON = "poison", "Poisoning support"
        CHILD = "child", "Child protection"
        GBV = "gbv", "Gender-based violence support"
        MENTAL = "mental", "Mental-health crisis"
        DISABILITY = "disability", "Disability support"
        OTHER = "other", "Other"

    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=Category.choices)
    phone = models.CharField(max_length=30)
    location = models.CharField(max_length=200, blank=True)
    hours = models.CharField(max_length=100, blank=True, help_text="Only if verified")
    description = models.TextField(blank=True)
    website = models.URLField(blank=True)
    verified = models.BooleanField(default=False, help_text="Tick ONLY after confirming the number")
    date_verified = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["category", "name"]

    def __str__(self):
        return self.name
