from django.urls import path
from . import views

urlpatterns = [
    path("shop/categories/", views.CategoryList.as_view()),
    path("shop/products/", views.ProductList.as_view()),
    path("shop/products/<slug:slug>/", views.ProductDetail.as_view()),
]