
from django.contrib import admin
from .models import Scenario, ScenarioStep, ChecklistItem


class StepInline(admin.TabularInline):
    model = ScenarioStep
    extra = 3


class ChecklistInline(admin.TabularInline):
    model = ChecklistItem
    extra = 3


@admin.register(Scenario)
class ScenarioAdmin(admin.ModelAdmin):
    list_display = ("title", "status", "reviewed_by", "date_reviewed", "featured")
    list_filter = ("status", "featured")
    search_fields = ("title", "overview")
    prepopulated_fields = {"slug": ("title",)}
    inlines = [StepInline, ChecklistInline]