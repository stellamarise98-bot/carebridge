from django.db import models


class ProductCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)

    class Meta:
        verbose_name_plural = "product categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft (hidden)"
        ACTIVE = "active", "Active (for sale)"
        ARCHIVED = "archived", "Archived (hidden)"

    category = models.ForeignKey(ProductCategory, on_delete=models.PROTECT, related_name="products")
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    sku = models.CharField(max_length=50, unique=True, null=True, blank=True)
    description = models.TextField()
    features = models.TextField(blank=True, help_text="One feature per line")
    safety_info = models.TextField(blank=True, help_text="Safety information, if applicable")
    # Whole Kenyan shillings. M-Pesa only accepts whole numbers, and integers avoid rounding errors.
    price_kes = models.PositiveIntegerField()
    stock = models.PositiveIntegerField(default=0)
    image = models.ImageField(upload_to="products/", blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name