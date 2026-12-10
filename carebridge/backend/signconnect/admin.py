from django.contrib import admin
from .models import SignEntry, Tutorial


@admin.register(SignEntry)
class SignEntryAdmin(admin.ModelAdmin):
    list_display = ("phrase", "category", "verified", "reviewed_by", "date_reviewed")
    list_filter = ("category", "verified")
    search_fields = ("phrase",)


@admin.register(Tutorial)
class TutorialAdmin(admin.ModelAdmin):
    list_display = ("title", "order", "verified", "reviewed_by")
    list_filter = ("verified",)
    prepopulated_fields = {"slug": ("title",)}
