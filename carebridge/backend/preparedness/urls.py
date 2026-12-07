from django.urls import path
from . import views

urlpatterns = [
    path("preparedness/", views.ScenarioList.as_view()),
    path("preparedness/<slug:slug>/", views.ScenarioDetail.as_view()),
]