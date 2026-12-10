import hmac
import logging

from django.conf import settings
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from orders.models import Order
from orders.utils import normalize_phone
from . import mpesa
from .models import Payment
from .services import apply_result, start_payment

log = logging.getLogger(__name__)
ACK = {"ResultCode": 0, "ResultDesc": "Accepted"}


class PaymentThrottle(AnonRateThrottle):
    scope = "payments"
    rate = "15/hour"


@api_view(["POST"])
@throttle_classes([PaymentThrottle])
def start(request):
    try:
        order = Order.objects.get(reference=str(request.data.get("order_ref", "")))
    except Order.DoesNotExist:
        return Response({"error": "Order not found."}, status=404)
    if order.status == Order.Status.PAID:
        return Response({"error": "This order is already paid."}, status=409)
    if order.status == Order.Status.EXPIRED:
        return Response({"error": "This order has expired. Please place it again."}, status=400)

    phone = normalize_phone(request.data.get("phone") or order.phone)
    if not phone:
        return Response({"error": "Enter a valid Safaricom number, like 0712345678."}, status=400)

    try:
        payment = start_payment(order, phone)
    except mpesa.MpesaError:
        return Response({"error": "We could not start the M-Pesa payment. Please try again in a moment."}, status=502)
    return Response({"payment_status": payment.status})


@api_view(["POST"])
@throttle_classes([])          # Safaricom calls this, not a visitor
def callback(request, token):
    # The secret in the URL stops strangers from posting fake "payment successful" messages.
    if not settings.MPESA_CALLBACK_TOKEN or not hmac.compare_digest(token, settings.MPESA_CALLBACK_TOKEN):
        return Response(status=404)

    try:
        body = request.data["Body"]["stkCallback"]
        checkout_id = body["CheckoutRequestID"]
        code = int(body["ResultCode"])
    except (KeyError, TypeError, ValueError):
        log.warning("Malformed callback ignored")
        return Response(ACK)

    payment = Payment.objects.filter(checkout_request_id=checkout_id).first()
    if payment is None:
        log.warning("Callback for unknown checkout id ignored")
        return Response(ACK)

    receipt = amount = None
    items = (body.get("CallbackMetadata") or {}).get("Item") or []
    for item in items:
        if item.get("Name") == "MpesaReceiptNumber":
            receipt = str(item.get("Value"))
        elif item.get("Name") == "Amount":
            amount = item.get("Value")

    apply_result(payment.pk, code, body.get("ResultDesc", ""), receipt=receipt, amount=amount)
    return Response(ACK)
