from rest_framework import generics, filters
from .models import Contact
from .serializers import ContactSerializer


class ContactList(generics.ListAPIView):
    """Only VERIFIED contacts are shown publicly."""
    serializer_class = ContactSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["name", "location", "description"]

    def get_queryset(self):
        qs = Contact.objects.filter(verified=True)
        if cat := self.request.query_params.get("category"):
            qs = qs.filter(category=cat)
        return qs
