from rest_framework.decorators import api_view, throttle_classes
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from payments.services import refresh_pending
from .models import Order
from .serializers import OrderCreateSerializer
from .services import create_order
from .utils import mask_phone


class OrderThrottle(AnonRateThrottle):
    scope = "orders"
    rate = "20/hour"


@api_view(["POST"])
@throttle_classes([OrderThrottle])
def create(request):
    serializer = OrderCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    order = create_order(serializer.validated_data)
    return Response({"reference": order.reference, "total_kes": order.total_kes}, status=201)


@api_view(["GET"])
def detail(request, reference):
    try:
        order = Order.objects.prefetch_related("items").get(reference=reference)
    except Order.DoesNotExist:
        raise NotFound("Order not found.")
    refresh_pending(order)          # asks Safaricom if the callback has not arrived yet
    order.refresh_from_db()
    payment = order.payments.order_by("-created_at").first()
    return Response({
        "reference": order.reference,
        "status": order.status,
        "total_kes": order.total_kes,
        "customer_name": order.customer_name,
        "phone": mask_phone(order.phone),
        "items": [{"name": i.product_name, "quantity": i.quantity,
                   "unit_price_kes": i.unit_price_kes, "subtotal_kes": i.subtotal_kes}
                  for i in order.items.all()],
        "payment": None if not payment else {
            "status": payment.status,
            "message": payment.result_desc if payment.status != "success" else "",
            "receipt": payment.mpesa_receipt or "",
        },
    })
