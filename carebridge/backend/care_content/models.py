from django.db import models


class Article(models.Model):
    class Section(models.TextChoices):
        PARENT_BABY = "parent-baby", "Parent & Baby"
        ELDERLY = "elderly-care", "Elderly care"
        INCLUSIVE = "inclusive-care", "Inclusive care / disability support"

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        REVIEW = "review", "In review"
        APPROVED = "approved", "Approved"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    section = models.CharField(max_length=20, choices=Section.choices)
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    summary = models.CharField(max_length=300)
    body = models.TextField(help_text="Separate paragraphs with a blank line")
    key_points = models.TextField(blank=True, help_text="One point per line")
    seek_help_when = models.TextField("When to seek medical help", blank=True)
    source = models.CharField(max_length=300, blank=True)
    source_url = models.URLField(blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.DRAFT)
    reviewed_by = models.CharField(max_length=150, blank=True)
    date_reviewed = models.DateField(null=True, blank=True)
    featured = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class VaccineScheduleItem(models.Model):
    """One row of the childhood immunisation schedule.

    Enter these from the official Kenya Ministry of Health schedule (the child health
    booklet) and have a nurse or doctor check them. Do not type them from memory.
    """
    name = models.CharField(max_length=150, help_text="e.g. the vaccine name exactly as on the official schedule")
    due_weeks = models.PositiveSmallIntegerField(help_text="Age in WEEKS when due. Use 0 for birth.")
    notes = models.CharField(max_length=300, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    active = models.BooleanField(default=True)
    reviewed_by = models.CharField(max_length=150, blank=True)
    date_reviewed = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["due_weeks", "order", "name"]

    def __str__(self):
        return f"{self.name} (week {self.due_weeks})"
