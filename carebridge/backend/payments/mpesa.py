"""Talks to Safaricom's Daraja API using only Python's built-in tools (no extra packages to install).
Keys are read from settings (which read .env). Never hard-code them."""
import base64
import json
import logging
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

from django.conf import settings
from django.core.cache import cache

log = logging.getLogger(__name__)


class MpesaError(Exception):
    pass


def base_url():
    return "https://api.safaricom.co.ke" if settings.MPESA_ENV == "production" else "https://sandbox.safaricom.co.ke"


def is_configured():
    return all([settings.MPESA_CONSUMER_KEY, settings.MPESA_CONSUMER_SECRET, settings.MPESA_SHORTCODE,
                settings.MPESA_PASSKEY, settings.MPESA_CALLBACK_BASE_URL, settings.MPESA_CALLBACK_TOKEN])


def _call(method, url, payload=None, headers=None, basic_auth=None, params=None, timeout=20):
    """Send one request and return Safaricom's JSON reply.

    Daraja puts error details in the body of 4xx/5xx replies, so those bodies are returned too.
    Network problems and non-JSON replies raise MpesaError."""
    if params:
        url = f"{url}?{urllib.parse.urlencode(params)}"
    data = json.dumps(payload).encode() if payload is not None else None
    request = urllib.request.Request(url, data=data, method=method)
    if payload is not None:
        request.add_header("Content-Type", "application/json")
    for name, value in (headers or {}).items():
        request.add_header(name, value)
    if basic_auth:
        token = base64.b64encode(f"{basic_auth[0]}:{basic_auth[1]}".encode()).decode()
        request.add_header("Authorization", f"Basic {token}")
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
    except (urllib.error.URLError, OSError) as exc:      # includes timeouts and refused connections
        raise MpesaError("Could not reach Safaricom.") from exc
    try:
        return json.loads(body)
    except ValueError as exc:
        raise MpesaError("Safaricom sent an unexpected reply.") from exc


def get_access_token():
    token = cache.get("daraja_token")
    if token:
        return token
    data = _call("GET", f"{base_url()}/oauth/v1/generate", params={"grant_type": "client_credentials"},
                 basic_auth=(settings.MPESA_CONSUMER_KEY, settings.MPESA_CONSUMER_SECRET))
    token = data.get("access_token") if isinstance(data, dict) else None
    if not token:
        raise MpesaError("Could not get an access token from Safaricom.")
    cache.set("daraja_token", token, 50 * 60)
    return token


def _password():
    timestamp = datetime.now(ZoneInfo("Africa/Nairobi")).strftime("%Y%m%d%H%M%S")
    raw = f"{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}"
    return base64.b64encode(raw.encode()).decode(), timestamp


def callback_url():
    return f"{settings.MPESA_CALLBACK_BASE_URL.rstrip('/')}/api/payments/callback/{settings.MPESA_CALLBACK_TOKEN}/"


def stk_push(payment):
    """Ask Safaricom to show the M-Pesa PIN prompt on the customer's phone."""
    if not is_configured():
        raise MpesaError("M-Pesa is not configured.")
    password, timestamp = _password()
    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": settings.MPESA_TRANSACTION_TYPE,   # CustomerPayBillOnline or CustomerBuyGoodsOnline
        "Amount": int(payment.amount_kes),                     # whole shillings only
        "PartyA": payment.phone,
        "PartyB": settings.MPESA_PARTY_B or settings.MPESA_SHORTCODE,
        "PhoneNumber": payment.phone,
        "CallBackURL": callback_url(),
        "AccountReference": payment.order.reference[:12],
        "TransactionDesc": "CareBridge",
    }
    data = _call("POST", f"{base_url()}/mpesa/stkpush/v1/processrequest", payload=payload,
                 headers={"Authorization": f"Bearer {get_access_token()}"})
    if str(data.get("ResponseCode")) != "0" or not data.get("CheckoutRequestID"):
        log.warning("STK push rejected: %s", data.get("errorCode") or data.get("ResponseCode"))
        raise MpesaError(data.get("errorMessage") or data.get("CustomerMessage") or "Safaricom rejected the request.")
    return data


def stk_query(payment):
    """Ask Safaricom how a payment ended. Returns (result_code, description), or None if still unknown."""
    password, timestamp = _password()
    payload = {"BusinessShortCode": settings.MPESA_SHORTCODE, "Password": password, "Timestamp": timestamp,
               "CheckoutRequestID": payment.checkout_request_id}
    data = _call("POST", f"{base_url()}/mpesa/stkpushquery/v1/query", payload=payload,
                 headers={"Authorization": f"Bearer {get_access_token()}"})
    if "ResultCode" not in data:        # e.g. "the transaction is being processed", or a 429 reply
        return None
    return int(data["ResultCode"]), data.get("ResultDesc", "")
