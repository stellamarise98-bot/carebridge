import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { getOrder, startPayment } from "../services/api.js";

const WHY = {
  cancelled: "You cancelled the payment request.",
  timeout: "The payment request timed out before it was answered.",
  failed: "The payment did not go through.",
};

export default function OrderStatus() {
  const { ref } = useParams();
  const { clear } = useCart();
  const [order, setOrder] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [phone, setPhone] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");
  const startedAt = useRef(Date.now());

  const load = useCallback(async () => {
    try { setOrder(await getOrder(ref)); setLoadError(false); }
    catch { setLoadError(true); }
  }, [ref]);

  const payment = order?.payment;
  const waiting = order?.status === "pending_payment" && (!payment || payment.status === "pending");

  // Check for the result every 3 seconds while we are waiting, for up to 3 minutes.
  useEffect(() => {
    load();
    const id = setInterval(() => {
      if (Date.now() - startedAt.current < 180000) load();
    }, 3000);
    return () => clearInterval(id);
  }, [load]);

  // Empty the cart once the order is paid.
  useEffect(() => {
    if (order?.status === "paid") clear();
  }, [order?.status]); // eslint-disable-line

  async function retry(e) {
    e.preventDefault();
    setRetrying(true); setRetryError("");
    try { await startPayment(ref, phone || undefined); startedAt.current = Date.now(); await load(); }
    catch (err) { setRetryError(err.message); }
    setRetrying(false);
  }

  if (loadError && !order) return <p className="container mt-5 text-danger" role="alert">We could not find this order.</p>;
  if (!order) return <p className="container mt-5" role="status">Loading…</p>;

  return (
    <div className="container mt-5" style={{ maxWidth: 720 }}>
      <h1>Order {order.reference}</h1>

      <div aria-live="polite">
        {order.status === "paid" && (
          <div className="alert alert-success">
            <h2 className="h4">Payment received. Thank you!</h2>
            {payment?.receipt && <p className="mb-1">M-Pesa receipt: <strong>{payment.receipt}</strong></p>}
            <p className="mb-0">We will contact you about delivery. Keep this order number: {order.reference}</p>
          </div>
        )}

        {waiting && (
          <div className="alert alert-info">
            <h2 className="h4">Check your phone</h2>
            <p className="mb-1">A payment request for KES {order.total_kes.toLocaleString()} was sent to {order.phone}.
              Enter your M-Pesa PIN on the official M-Pesa prompt.</p>
            <p className="mb-0 small">Never share your PIN with anyone. CareBridge will never ask for it.</p>
            <p role="status" className="mt-2 mb-0">Waiting for your payment…</p>
          </div>
        )}

        {payment?.status === "review" && (
          <div className="alert alert-warning">
            <h2 className="h4">We need to check your payment</h2>
            <p className="mb-0">Something about this payment needs a manual check. Please contact us and quote order
              <strong> {order.reference}</strong>. Do not pay again.</p>
          </div>
        )}

        {order.status === "pending_payment" && payment && ["failed", "cancelled", "timeout"].includes(payment.status) && (
          <div className="alert alert-warning">
            <h2 className="h4">Payment not completed</h2>
            <p>{WHY[payment.status]}{payment.status === "failed" && payment.message ? ` (${payment.message})` : ""}</p>
            {retryError && <p className="text-danger" role="alert">{retryError}</p>}
            <form onSubmit={retry} className="d-flex flex-wrap gap-2 align-items-end">
              <div>
                <label htmlFor="rp" className="form-label mb-1">Use a different number (optional)</label>
                <input id="rp" className="form-control" inputMode="tel" placeholder="0712345678"
                       value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <button className="btn btn-cb" disabled={retrying}>{retrying ? "Sending…" : "Try again"}</button>
            </form>
          </div>
        )}

        {order.status === "expired" && (
          <div className="alert alert-secondary">
            <p className="mb-1">This order was not paid in time and has expired.</p>
            <Link to="/shop">Back to the shop</Link>
          </div>
        )}
      </div>

      <div className="cb-card mt-4">
        <h2 className="h5">Items</h2>
        <ul className="list-unstyled mb-2">
          {order.items.map((i, idx) => (
            <li key={idx} className="d-flex justify-content-between">
              <span>{i.name} × {i.quantity}</span>
              <span>KES {i.subtotal_kes.toLocaleString()}</span>
            </li>
          ))}
        </ul>
        <p className="fw-bold mb-0">Total: KES {order.total_kes.toLocaleString()}</p>
      </div>
    </div>
  );
}
