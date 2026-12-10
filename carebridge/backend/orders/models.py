import secrets

from django.db import models


def new_reference():
    return secrets.token_urlsafe(9)   # unguessable, 12 characters


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending_payment", "Pending payment"
        PAID = "paid", "Paid"
        EXPIRED = "expired", "Expired (not paid)"

    class Fulfilment(models.TextChoices):
        NEW = "new", "New"
        PROCESSING = "processing", "Processing"
        SHIPPED = "shipped", "Shipped"
        DELIVERED = "delivered", "Delivered"

    reference = models.CharField(max_length=24, unique=True, default=new_reference, editable=False)
    customer_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    email = models.EmailField(blank=True)
    delivery_address = models.TextField()
    total_kes = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    fulfilment = models.CharField(max_length=12, choices=Fulfilment.choices, default=Fulfilment.NEW)
    stock_reserved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order {self.reference} ({self.get_status_display()})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey("store.Product", on_delete=models.PROTECT)
    product_name = models.CharField(max_length=200)        # copied, so history stays correct
    unit_price_kes = models.PositiveIntegerField()         # price at the time of purchase
    quantity = models.PositiveSmallIntegerField()

    @property
    def subtotal_kes(self):
        return self.unit_price_kes * self.quantity
