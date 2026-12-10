import logging
from datetime import timedelta

from django.core.cache import cache
from django.db import transaction
from django.utils import timezone

from orders.models import Order
from . import mpesa
from .models import Payment

log = logging.getLogger(__name__)


def start_payment(order, phone):
    """Create a Payment and send the STK push. Safe to call twice: a recent pending payment is reused."""
    recent = order.payments.filter(status=Payment.Status.PENDING,
                                   created_at__gte=timezone.now() - timedelta(seconds=90)).first()
    if recent:
        return recent

    payment = Payment.objects.create(order=order, amount_kes=order.total_kes, phone=phone)
    try:
        data = mpesa.stk_push(payment)
    except mpesa.MpesaError as exc:
        payment.status = Payment.Status.FAILED
        payment.result_desc = str(exc)[:255]
        payment.save(update_fields=["status", "result_desc", "updated_at"])
        raise
    payment.checkout_request_id = data["CheckoutRequestID"]
    payment.merchant_request_id = data.get("MerchantRequestID", "")
    payment.save(update_fields=["checkout_request_id", "merchant_request_id", "updated_at"])
    return payment


def apply_result(payment_id, result_code, result_desc="", receipt=None, amount=None):
    """Record how a payment ended. Idempotent: a repeated or late callback changes nothing."""
    with transaction.atomic():
        payment = Payment.objects.select_for_update().select_related("order").get(pk=payment_id)
        if payment.status != Payment.Status.PENDING:
            # A late callback may still carry the receipt for a payment confirmed by a status query.
            if (payment.status == Payment.Status.SUCCESS and not payment.mpesa_receipt and receipt
                    and not Payment.objects.filter(mpesa_receipt=receipt).exists()):
                payment.mpesa_receipt = receipt
                payment.save(update_fields=["mpesa_receipt", "updated_at"])
            return payment

        payment.result_code = result_code
        payment.result_desc = (result_desc or "")[:255]
        order = Order.objects.select_for_update().get(pk=payment.order_id)

        if result_code == 0:
            try:
                amount_ok = amount is None or int(round(float(amount))) == payment.amount_kes
            except (TypeError, ValueError):
                amount_ok = False
            duplicate_receipt = bool(receipt) and Payment.objects.filter(
                mpesa_receipt=receipt).exclude(pk=payment.pk).exists()
            if not amount_ok or duplicate_receipt or order.status != Order.Status.PENDING:
                # Money may have moved but something does not add up. A human must check it.
                payment.status = Payment.Status.REVIEW
                log.error("Payment %s needs review (amount_ok=%s, duplicate=%s, order=%s)",
                          payment.pk, amount_ok, duplicate_receipt, order.status)
            else:
                payment.status = Payment.Status.SUCCESS
                payment.mpesa_receipt = receipt or None
                order.status = Order.Status.PAID
                order.save(update_fields=["status"])
        elif result_code == 1032:
            payment.status = Payment.Status.CANCELLED
        elif result_code == 1037:
            payment.status = Payment.Status.TIMEOUT
        else:
            payment.status = Payment.Status.FAILED
        payment.save()
        log.info("Payment %s -> %s (code %s)", payment.pk, payment.status, result_code)
        return payment


def refresh_pending(order):
    """If the callback has not arrived after 20 seconds, ask Safaricom directly.

    The answer comes straight from Safaricom using our own credentials, so it can be trusted.
    This also covers a lost callback, and local development where Safaricom cannot reach your laptop."""
    if order.status != Order.Status.PENDING or not mpesa.is_configured():
        return
    payment = order.payments.filter(status=Payment.Status.PENDING).exclude(checkout_request_id=None).first()
    if not payment or payment.created_at > timezone.now() - timedelta(seconds=20):
        return
    if not cache.add(f"stkquery-{payment.pk}", 1, 10):      # at most one query per 10 seconds
        return
    try:
        result = mpesa.stk_query(payment)
    except mpesa.MpesaError:
        return
    if result is not None:
        apply_result(payment.pk, result[0], result[1])
