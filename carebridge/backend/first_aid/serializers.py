from rest_framework import serializers
from .models import Category, Guide, GuideStep


class StepSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuideStep
        fields = ["order", "text"]


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug"]


class GuideListSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name")

    class Meta:
        model = Guide
        fields = ["title", "slug", "category", "overview", "featured"]


class GuideDetailSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name")
    steps = StepSerializer(many=True, read_only=True)

    class Meta:
        model = Guide
        fields = ["title", "slug", "category", "overview", "steps", "warnings", "do_not",
                  "seek_help_when", "source", "reviewed_by", "date_reviewed", "updated_at"]
