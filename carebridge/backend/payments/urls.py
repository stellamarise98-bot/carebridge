from django.urls import path
from . import views

urlpatterns = [
    path("payments/start/", views.start),
    path("payments/callback/<str:token>/", views.callback),
]
