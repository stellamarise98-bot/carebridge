from rest_framework import generics, filters
from .models import Category, Guide
from .serializers import CategorySerializer, GuideListSerializer, GuideDetailSerializer


def published_guides():
    # Only PUBLISHED guides are ever exposed publicly.
    return Guide.objects.filter(status=Guide.Status.PUBLISHED).select_related("category")


class CategoryList(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class GuideList(generics.ListAPIView):
    serializer_class = GuideListSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["title", "overview"]

    def get_queryset(self):
        qs = published_guides()
        if cat := self.request.query_params.get("category"):
            qs = qs.filter(category__slug=cat)
        if self.request.query_params.get("featured") == "1":
            qs = qs.filter(featured=True)
        return qs


class GuideDetail(generics.RetrieveAPIView):
    serializer_class = GuideDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return published_guides().prefetch_related("steps")
