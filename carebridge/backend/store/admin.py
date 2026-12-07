
from django.contrib import admin
from .models import ProductCategory, Product


@admin.register(ProductCategory)
class ProductCategoryAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price_kes", "stock", "status")
    list_filter = ("status", "category")
    list_editable = ("price_kes", "stock", "status")
    search_fields = ("name", "sku")
    prepopulated_fields = {"slug": ("name",)}