from rest_framework import serializers
from .models import Scenario, ScenarioStep, ChecklistItem


class StepSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScenarioStep
        fields = ["phase", "order", "text"]


class ChecklistSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChecklistItem
        fields = ["id", "order", "text"]


class ScenarioListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Scenario
        fields = ["title", "slug", "overview", "featured"]


class ScenarioDetailSerializer(serializers.ModelSerializer):
    steps = StepSerializer(many=True, read_only=True)
    checklist = ChecklistSerializer(many=True, read_only=True)
    supplies = serializers.SerializerMethodField()

    def get_supplies(self, obj):
        return [line.strip() for line in obj.recommended_supplies.splitlines() if line.strip()]

    class Meta:
        model = Scenario
        fields = ["title", "slug", "overview", "steps", "warnings", "supplies", "checklist",
                  "source", "reviewed_by", "date_reviewed", "updated_at"]