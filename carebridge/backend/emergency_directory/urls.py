from django.urls import path
from .views import ContactList

urlpatterns = [path("emergency-contacts/", ContactList.as_view())]
