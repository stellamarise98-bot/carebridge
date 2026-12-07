
from rest_framework import generics, filters
from .models import Scenario
from .serializers import ScenarioListSerializer, ScenarioDetailSerializer


def published():
    # Only PUBLISHED scenarios are exposed publicly.
    return Scenario.objects.filter(status=Scenario.Status.PUBLISHED)


class ScenarioList(generics.ListAPIView):
    serializer_class = ScenarioListSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["title", "overview"]

    def get_queryset(self):
        return published()


class ScenarioDetail(generics.RetrieveAPIView):
    serializer_class = ScenarioDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return published().prefetch_related("steps", "checklist")