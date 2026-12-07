from django.contrib import admin
from .models import Contact


@admin.register(Contact)
class ContactAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "phone", "location", "verified", "date_verified")
    list_filter = ("category", "verified")
    search_fields = ("name", "location")
