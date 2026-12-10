from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from orders.models import Order
from orders.services import release_stock


class Command(BaseCommand):
    help = "Expire unpaid orders older than N minutes and give their stock back."

    def add_arguments(self, parser):
        parser.add_argument("--minutes", type=int, default=30)

    def handle(self, *args, **options):
        cutoff = timezone.now() - timedelta(minutes=options["minutes"])
        count = 0
        for order in Order.objects.filter(status=Order.Status.PENDING, created_at__lt=cutoff):
            if order.payments.filter(status="pending").exists():
                continue                       # a payment prompt may still be answered
            order.status = Order.Status.EXPIRED
            order.save(update_fields=["status"])
            release_stock(order)
            count += 1
        self.stdout.write(self.style.SUCCESS(f"Expired {count} order(s)."))
