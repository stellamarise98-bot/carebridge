
from rest_framework import generics, filters
from .models import ProductCategory, Product
from .serializers import ProductCategorySerializer, ProductListSerializer, ProductDetailSerializer


def active_products():
    # Only ACTIVE products are shown publicly.
    return Product.objects.filter(status=Product.Status.ACTIVE).select_related("category")


class CategoryList(generics.ListAPIView):
    queryset = ProductCategory.objects.all()
    serializer_class = ProductCategorySerializer


class ProductList(generics.ListAPIView):
    serializer_class = ProductListSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name", "description"]
    ordering_fields = ["price_kes", "name", "created_at"]

    def get_queryset(self):
        qs = active_products()
        if cat := self.request.query_params.get("category"):
            qs = qs.filter(category__slug=cat)
        return qs


class ProductDetail(generics.RetrieveAPIView):
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return active_products()