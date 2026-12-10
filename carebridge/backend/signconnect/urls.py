from django.urls import path
from . import views

urlpatterns = [
    path("signconnect/signs/", views.SignList.as_view()),
    path("signconnect/tutorials/", views.TutorialList.as_view()),
]
