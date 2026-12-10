from rest_framework import serializers
from .utils import normalize_phone


class CartItemSerializer(serializers.Serializer):
    slug = serializers.SlugField()
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class OrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=100)
    phone = serializers.CharField(max_length=20)
    email = serializers.EmailField(required=False, allow_blank=True)
    delivery_address = serializers.CharField(max_length=500)
    items = CartItemSerializer(many=True, allow_empty=False, max_length=20)

    def validate_phone(self, value):
        phone = normalize_phone(value)
        if not phone:
            raise serializers.ValidationError("Enter a valid Safaricom number, like 0712345678.")
        return phone
