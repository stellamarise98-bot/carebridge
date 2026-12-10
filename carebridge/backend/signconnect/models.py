from django.db import models


class SignEntry(models.Model):
    """A word or phrase with a Kenyan Sign Language (KSL) video.

    Only tick "verified" after a fluent KSL signer or interpreter has checked it.
    """
    class Category(models.TextChoices):
        EMERGENCY = "emergency", "Emergency"
        SYMPTOMS = "symptoms", "Symptoms and pain"
        PLACES = "places", "Places and people"
        PHRASES = "phrases", "Healthcare phrases"
        OTHER = "other", "Other"

    phrase = models.CharField(max_length=150)
    category = models.CharField(max_length=15, choices=Category.choices, default=Category.PHRASES)
    description = models.TextField(blank=True)
    video = models.FileField(upload_to="signs/", blank=True)
    video_url = models.URLField(blank=True, help_text="Or a YouTube link")
    verified = models.BooleanField(default=False)
    reviewed_by = models.CharField(max_length=150, blank=True)
    date_reviewed = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["phrase"]
        verbose_name_plural = "sign entries"

    def __str__(self):
        return self.phrase


class Tutorial(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    video = models.FileField(upload_to="tutorials/", blank=True)
    video_url = models.URLField(blank=True, help_text="Or a YouTube link")
    order = models.PositiveSmallIntegerField(default=0)
    verified = models.BooleanField(default=False)
    reviewed_by = models.CharField(max_length=150, blank=True)
    date_reviewed = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title
