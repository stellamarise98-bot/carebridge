from rest_framework import serializers
from .models import ProductCategory, Product


class ProductCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductCategory
        fields = ["name", "slug"]


class ProductListSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name")
    in_stock = serializers.SerializerMethodField()

    def get_in_stock(self, obj):
        return obj.stock > 0

    class Meta:
        model = Product
        fields = ["name", "slug", "category", "price_kes", "image", "in_stock"]


class ProductDetailSerializer(ProductListSerializer):
    feature_list = serializers.SerializerMethodField()
    related = serializers.SerializerMethodField()

    def get_feature_list(self, obj):
        return [l.strip() for l in obj.features.splitlines() if l.strip()]

    def get_related(self, obj):
        qs = Product.objects.filter(status=Product.Status.ACTIVE, category=obj.category).exclude(pk=obj.pk)[:3]
        return ProductListSerializer(qs, many=True, context=self.context).data

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            "description", "feature_list", "safety_info", "sku", "stock", "related"]