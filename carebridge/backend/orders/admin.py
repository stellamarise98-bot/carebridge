from django.contrib import admin
from .models import Order, OrderItem


class ItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = ("product", "product_name", "unit_price_kes", "quantity")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("reference", "customer_name", "phone", "total_kes", "status", "fulfilment", "created_at")
    list_filter = ("status", "fulfilment")
    list_editable = ("fulfilment",)
    search_fields = ("reference", "customer_name", "phone")
    readonly_fields = ("reference", "customer_name", "phone", "email", "delivery_address",
                       "total_kes", "status", "stock_reserved", "created_at")
    inlines = [ItemInline]

    def has_add_permission(self, request):
        return False
