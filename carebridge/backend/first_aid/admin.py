from django.contrib import admin
from .models import Category, Guide, GuideStep


class StepInline(admin.TabularInline):
    model = GuideStep
    extra = 3


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Guide)
class GuideAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "status", "reviewed_by", "date_reviewed", "featured")
    list_filter = ("status", "category", "featured")
    search_fields = ("title", "overview")
    prepopulated_fields = {"slug": ("title",)}
    inlines = [StepInline]
