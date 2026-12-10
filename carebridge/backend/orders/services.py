from django.db import transaction
from django.db.models import F
from rest_framework.exceptions import ValidationError

from store.models import Product
from .models import Order, OrderItem


def create_order(data):
    """Build an order from the cart. Prices and stock ALWAYS come from the database,
    never from the browser, so nobody can change what they pay by editing their cart."""
    wanted = {}
    for item in data["items"]:
        wanted[item["slug"]] = wanted.get(item["slug"], 0) + item["quantity"]

    with transaction.atomic():
        products = {
            p.slug: p for p in Product.objects.select_for_update()
            .filter(slug__in=wanted.keys(), status=Product.Status.ACTIVE)
        }
        problems = []
        for slug, qty in wanted.items():
            product = products.get(slug)
            if product is None:
                problems.append(f"'{slug}' is no longer available.")
            elif product.stock < qty:
                problems.append(f"Only {product.stock} of '{product.name}' left in stock.")
        if problems:
            raise ValidationError({"items": problems})

        total = sum(products[s].price_kes * q for s, q in wanted.items())
        order = Order.objects.create(
            customer_name=data["customer_name"], phone=data["phone"],
            email=data.get("email", ""), delivery_address=data["delivery_address"],
            total_kes=total,
        )
        for slug, qty in wanted.items():
            p = products[slug]
            OrderItem.objects.create(order=order, product=p, product_name=p.name,
                                     unit_price_kes=p.price_kes, quantity=qty)
            Product.objects.filter(pk=p.pk).update(stock=F("stock") - qty)   # reserve stock
    return order


def release_stock(order):
    """Give reserved stock back (used when an unpaid order expires). Safe to call twice."""
    with transaction.atomic():
        order = Order.objects.select_for_update().get(pk=order.pk)
        if not order.stock_reserved:
            return
        for item in order.items.all():
            Product.objects.filter(pk=item.product_id).update(stock=F("stock") + item.quantity)
        order.stock_reserved = False
        order.save(update_fields=["stock_reserved"])
