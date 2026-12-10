from unittest.mock import patch

import json
import threading
import urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer
from django.core.cache import cache
from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone
from datetime import timedelta
from rest_framework.test import APITestCase

from orders.models import Order
from orders.utils import normalize_phone
from payments import mpesa
from payments.models import Payment
from store.models import Product, ProductCategory

MPESA = dict(MPESA_ENV="sandbox", MPESA_CONSUMER_KEY="k", MPESA_CONSUMER_SECRET="s", MPESA_SHORTCODE="174379",
             MPESA_PASSKEY="p", MPESA_CALLBACK_BASE_URL="https://example.test", MPESA_CALLBACK_TOKEN="secret-token",
             MPESA_PARTY_B="", MPESA_TRANSACTION_TYPE="CustomerPayBillOnline")


def callback_body(checkout_id, code=0, amount=1500, receipt="QWE123ABC", desc="ok"):
    body = {"MerchantRequestID": "m1", "CheckoutRequestID": checkout_id, "ResultCode": code, "ResultDesc": desc}
    if code == 0:
        body["CallbackMetadata"] = {"Item": [{"Name": "Amount", "Value": amount},
                                             {"Name": "MpesaReceiptNumber", "Value": receipt},
                                             {"Name": "PhoneNumber", "Value": 254712345678}]}
    return {"Body": {"stkCallback": body}}


@override_settings(**MPESA)
class ShopFlowTests(APITestCase):
    def setUp(self):
        cache.clear()
        cat = ProductCategory.objects.create(name="Kits", slug="kits")
        self.kit = Product.objects.create(category=cat, name="Kit", slug="kit", description="d",
                                          price_kes=750, stock=5, status="active")
        self.hidden = Product.objects.create(category=cat, name="Hidden", slug="hidden", description="d",
                                             price_kes=10, stock=5, status="draft")

    # ---- helpers
    def place_order(self, qty=2, **extra):
        data = {"customer_name": "Amina", "phone": "0712345678", "delivery_address": "Nairobi",
                "items": [{"slug": "kit", "quantity": qty}]}
        data.update(extra)
        return self.client.post("/api/orders/", data, format="json")

    def start_payment(self, ref):
        with patch("payments.mpesa.get_access_token", return_value="tok"), \
             patch("payments.mpesa._call") as post:
            post.return_value = {"ResponseCode": "0", "CheckoutRequestID": "ws_CO_1", "MerchantRequestID": "m1"}
            return self.client.post("/api/payments/start/", {"order_ref": ref}, format="json"), post

    def send_callback(self, body, token="secret-token"):
        return self.client.post(f"/api/payments/callback/{token}/", body, format="json")

    # ---- orders
    def test_total_comes_from_database_not_browser(self):
        r = self.place_order(qty=2, total_kes=1, items=[{"slug": "kit", "quantity": 2, "price_kes": 1}])
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json()["total_kes"], 1500)

    def test_stock_reserved_and_oversell_blocked(self):
        self.place_order(qty=2)
        self.kit.refresh_from_db()
        self.assertEqual(self.kit.stock, 3)
        self.assertEqual(self.place_order(qty=4).status_code, 400)

    def test_inactive_product_cannot_be_ordered(self):
        r = self.place_order(items=[{"slug": "hidden", "quantity": 1}])
        self.assertEqual(r.status_code, 400)

    def test_bad_phone_rejected(self):
        self.assertEqual(self.place_order(phone="12345").status_code, 400)

    def test_phone_normalising(self):
        for raw in ("0712345678", "+254712345678", "254712345678", "0112345678"):
            self.assertTrue(normalize_phone(raw).startswith("254"))
        self.assertIsNone(normalize_phone("0812345678"))

    # ---- payments
    def test_successful_payment(self):
        ref = self.place_order().json()["reference"]
        r, post = self.start_payment(ref)
        self.assertEqual(r.status_code, 200)
        sent = post.call_args.kwargs["payload"]
        self.assertEqual(sent["Amount"], 1500)
        self.assertEqual(sent["PartyA"], "254712345678")
        self.assertIn("/api/payments/callback/secret-token/", sent["CallBackURL"])
        self.assertEqual(self.send_callback(callback_body("ws_CO_1")).json()["ResultCode"], 0)
        order = Order.objects.get(reference=ref)
        self.assertEqual(order.status, "paid")
        self.assertEqual(order.payments.get().mpesa_receipt, "QWE123ABC")

    def test_duplicate_callback_is_harmless(self):
        ref = self.place_order().json()["reference"]
        self.start_payment(ref)
        self.send_callback(callback_body("ws_CO_1"))
        self.send_callback(callback_body("ws_CO_1"))
        self.assertEqual(Payment.objects.count(), 1)
        self.assertEqual(Payment.objects.get().status, "success")

    def test_cancelled_payment_keeps_order_open(self):
        ref = self.place_order().json()["reference"]
        self.start_payment(ref)
        self.send_callback(callback_body("ws_CO_1", code=1032, desc="Request cancelled by user"))
        self.assertEqual(Payment.objects.get().status, "cancelled")
        self.assertEqual(Order.objects.get(reference=ref).status, "pending_payment")

    def test_timeout_and_failure(self):
        for code, expected in ((1037, "timeout"), (1, "failed")):
            Payment.objects.all().delete()
            ref = self.place_order(qty=1).json()["reference"]
            Payment.objects.create(order=Order.objects.get(reference=ref), amount_kes=750, phone="254712345678",
                                   checkout_request_id=f"id{code}")
            self.send_callback(callback_body(f"id{code}", code=code))
            self.assertEqual(Payment.objects.get().status, expected)

    def test_wrong_token_is_rejected(self):
        ref = self.place_order().json()["reference"]
        self.start_payment(ref)
        r = self.send_callback(callback_body("ws_CO_1"), token="wrong")
        self.assertEqual(r.status_code, 404)
        self.assertEqual(Order.objects.get(reference=ref).status, "pending_payment")

    def test_garbage_and_unknown_callbacks_do_nothing(self):
        self.assertEqual(self.send_callback({"hello": "world"}).json()["ResultCode"], 0)
        self.assertEqual(self.send_callback(callback_body("does_not_exist")).json()["ResultCode"], 0)
        self.assertEqual(Payment.objects.count(), 0)

    def test_amount_mismatch_goes_to_review_not_paid(self):
        ref = self.place_order().json()["reference"]
        self.start_payment(ref)
        self.send_callback(callback_body("ws_CO_1", amount=10))
        self.assertEqual(Payment.objects.get().status, "review")
        self.assertEqual(Order.objects.get(reference=ref).status, "pending_payment")

    def test_network_error_marks_payment_failed(self):
        ref = self.place_order().json()["reference"]
        with patch("payments.mpesa.get_access_token", return_value="tok"), \
             patch("payments.mpesa.urllib.request.urlopen", side_effect=urllib.error.URLError("down")):
            r = self.client.post("/api/payments/start/", {"order_ref": ref}, format="json")
        self.assertEqual(r.status_code, 502)
        self.assertEqual(Payment.objects.get().status, "failed")

    def test_double_tap_does_not_create_two_payments(self):
        ref = self.place_order().json()["reference"]
        self.start_payment(ref)
        self.start_payment(ref)
        self.assertEqual(Payment.objects.count(), 1)

    def test_cannot_pay_a_paid_order(self):
        ref = self.place_order().json()["reference"]
        self.start_payment(ref)
        self.send_callback(callback_body("ws_CO_1"))
        r, _ = self.start_payment(ref)
        self.assertEqual(r.status_code, 409)

    def test_status_query_settles_lost_callback(self):
        ref = self.place_order().json()["reference"]
        self.start_payment(ref)
        Payment.objects.update(created_at=timezone.now() - timedelta(seconds=60))
        with patch("payments.mpesa.get_access_token", return_value="tok"), \
             patch("payments.mpesa._call") as post:
            post.return_value = {"ResponseCode": "0", "ResultCode": "0", "ResultDesc": "ok"}
            r = self.client.get(f"/api/orders/{ref}/")
        self.assertEqual(r.json()["status"], "paid")
        # the late callback then adds the receipt
        self.send_callback(callback_body("ws_CO_1"))
        self.assertEqual(Payment.objects.get().mpesa_receipt, "QWE123ABC")

    def test_order_status_hides_full_phone(self):
        ref = self.place_order().json()["reference"]
        self.assertNotIn("254712345678", str(self.client.get(f"/api/orders/{ref}/").json()))
        self.assertEqual(self.client.get("/api/orders/nope/").status_code, 404)

    # ---- housekeeping
    def test_unpaid_orders_expire_and_stock_returns(self):
        ref = self.place_order(qty=2).json()["reference"]
        Order.objects.update(created_at=timezone.now() - timedelta(hours=2))
        call_command("expire_orders")
        self.kit.refresh_from_db()
        self.assertEqual(self.kit.stock, 5)
        self.assertEqual(Order.objects.get(reference=ref).status, "expired")
        call_command("expire_orders")           # running again must not add stock twice
        self.kit.refresh_from_db()
        self.assertEqual(self.kit.stock, 5)


class _Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        code, body = (400, {"errorCode": "400.008.01", "errorMessage": "Invalid Authentication passed"}) \
            if "bad" in self.path else (200, {"access_token": "abc123"})
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        echoed = json.loads(self.rfile.read(length) or b"{}")
        data = json.dumps({"echo": echoed, "auth": self.headers.get("Authorization")}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


class RealHttpTests(APITestCase):
    """These talk to a tiny local web server, to prove the built-in HTTP code really works."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.server = HTTPServer(("127.0.0.1", 0), _Handler)
        cls.url = f"http://127.0.0.1:{cls.server.server_port}"
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        super().tearDownClass()

    def test_get_with_basic_auth(self):
        self.assertEqual(mpesa._call("GET", f"{self.url}/ok", basic_auth=("k", "s"))["access_token"], "abc123")

    def test_error_body_is_returned_not_raised(self):
        self.assertEqual(mpesa._call("GET", f"{self.url}/bad")["errorCode"], "400.008.01")

    def test_post_sends_json_and_headers(self):
        r = mpesa._call("POST", f"{self.url}/x", payload={"Amount": 5}, headers={"Authorization": "Bearer t"})
        self.assertEqual(r["echo"], {"Amount": 5})
        self.assertEqual(r["auth"], "Bearer t")

    def test_refused_connection_raises_mpesa_error(self):
        with self.assertRaises(mpesa.MpesaError):
            mpesa._call("GET", "http://127.0.0.1:1/nothing", timeout=2)
