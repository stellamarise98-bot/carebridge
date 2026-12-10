from django.urls import path
from . import views

urlpatterns = [
    path("articles/", views.ArticleList.as_view()),
    path("articles/<slug:slug>/", views.ArticleDetail.as_view()),
    path("immunisation-schedule/", views.VaccineSchedule.as_view()),
]
