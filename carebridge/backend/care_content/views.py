from rest_framework import generics, filters
from .models import Article, VaccineScheduleItem
from .serializers import ArticleListSerializer, ArticleDetailSerializer, VaccineScheduleSerializer


def published():
    # Only PUBLISHED articles are shown publicly.
    return Article.objects.filter(status=Article.Status.PUBLISHED)


class ArticleList(generics.ListAPIView):
    serializer_class = ArticleListSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["title", "summary", "body"]

    def get_queryset(self):
        qs = published()
        if section := self.request.query_params.get("section"):
            qs = qs.filter(section=section)
        return qs


class ArticleDetail(generics.RetrieveAPIView):
    serializer_class = ArticleDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return published()


class VaccineSchedule(generics.ListAPIView):
    serializer_class = VaccineScheduleSerializer
    pagination_class = None

    def get_queryset(self):
        return VaccineScheduleItem.objects.filter(active=True)
