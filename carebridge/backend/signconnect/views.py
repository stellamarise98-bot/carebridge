from rest_framework import generics, filters
from .models import SignEntry, Tutorial
from .serializers import SignEntrySerializer, TutorialSerializer


class SignList(generics.ListAPIView):
    serializer_class = SignEntrySerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["phrase", "description"]

    def get_queryset(self):
        qs = SignEntry.objects.filter(verified=True)   # verified entries only
        if cat := self.request.query_params.get("category"):
            qs = qs.filter(category=cat)
        return qs


class TutorialList(generics.ListAPIView):
    serializer_class = TutorialSerializer
    pagination_class = None

    def get_queryset(self):
        return Tutorial.objects.filter(verified=True)
