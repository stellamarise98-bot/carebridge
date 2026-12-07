from rest_framework import serializers
from .models import Contact


class ContactSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = Contact
        exclude = ["verified"]
