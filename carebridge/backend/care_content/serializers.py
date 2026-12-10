from rest_framework import serializers
from .models import Article, VaccineScheduleItem


class ArticleListSerializer(serializers.ModelSerializer):
    section_label = serializers.CharField(source="get_section_display", read_only=True)

    class Meta:
        model = Article
        fields = ["title", "slug", "section", "section_label", "summary", "featured"]


class ArticleDetailSerializer(serializers.ModelSerializer):
    paragraphs = serializers.SerializerMethodField()
    points = serializers.SerializerMethodField()

    def get_paragraphs(self, obj):
        return [p.strip() for p in obj.body.split("\n\n") if p.strip()]

    def get_points(self, obj):
        return [l.strip() for l in obj.key_points.splitlines() if l.strip()]

    class Meta:
        model = Article
        fields = ["title", "slug", "section", "summary", "paragraphs", "points", "seek_help_when",
                  "source", "source_url", "reviewed_by", "date_reviewed", "updated_at"]


class VaccineScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = VaccineScheduleItem
        fields = ["id", "name", "due_weeks", "notes"]
