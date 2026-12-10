from rest_framework import serializers
from .models import SignEntry, Tutorial


class SignEntrySerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = SignEntry
        fields = ["id", "phrase", "category", "category_label", "description", "video", "video_url",
                  "reviewed_by", "date_reviewed"]


class TutorialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tutorial
        fields = ["id", "title", "slug", "description", "video", "video_url", "reviewed_by", "date_reviewed"]
