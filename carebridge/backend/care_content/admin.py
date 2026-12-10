from django.contrib import admin
from .models import Article, VaccineScheduleItem


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("title", "section", "status", "reviewed_by", "date_reviewed", "featured")
    list_filter = ("section", "status", "featured")
    search_fields = ("title", "summary", "body")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(VaccineScheduleItem)
class VaccineScheduleItemAdmin(admin.ModelAdmin):
    list_display = ("name", "due_weeks", "order", "active", "reviewed_by", "date_reviewed")
    list_filter = ("active",)
    list_editable = ("due_weeks", "order", "active")
