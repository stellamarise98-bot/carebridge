import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { createOrder, startPayment } from "../services/api.js";

export default function Checkout() {
  const { items, total } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  if (items.length === 0) {
    return (
      <div className="container mt-5">
        <h1>Checkout</h1>
        <p>Your cart is empty. <Link to="/shop">Browse the shop</Link></p>
      </div>
    );
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    let order;
    try {
      // Only the product and quantity are sent. The server looks up the real prices itself.
      order = await createOrder({
        customer_name: form.name, phone: form.phone, email: form.email, delivery_address: form.address,
        items: items.map((i) => ({ slug: i.slug, quantity: i.qty })),
      });
    } catch (err) {
      setError(err.message); setBusy(false); return;
    }
    try { await startPayment(order.reference, form.phone); } catch { /* the order page lets the person retry */ }
    navigate(`/order/${order.reference}`);
  }

  return (
    <div className="container mt-5" style={{ maxWidth: 820 }}>
      <h1>Checkout</h1>
      <div className="row g-4">
        <div className="col-md-7">
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <form onSubmit={submit}>
            <div className="mb-3">
              <label htmlFor="n" className="form-label">Full name</label>
              <input id="n" className="form-control" required maxLength={100} value={form.name} onChange={set("name")} />
            </div>
            <div className="mb-3">
              <label htmlFor="p" className="form-label">M-Pesa phone number</label>
              <input id="p" className="form-control" required inputMode="tel" placeholder="0712345678"
                     value={form.phone} onChange={set("phone")} aria-describedby="phelp" />
              <div id="phelp" className="form-text">A payment request will be sent to this number.</div>
            </div>
            <div className="mb-3">
              <label htmlFor="e" className="form-label">Email (optional)</label>
              <input id="e" type="email" className="form-control" value={form.email} onChange={set("email")} />
            </div>
            <div className="mb-3">
              <label htmlFor="a" className="form-label">Delivery address</label>
              <textarea id="a" className="form-control" rows="3" required maxLength={500}
                        value={form.address} onChange={set("address")} />
            </div>
            <button className="btn btn-cb btn-lg" disabled={busy}>
              {busy ? "Please wait…" : `Pay KES ${total.toLocaleString()} with M-Pesa`}
            </button>
            <p className="small text-muted mt-3">
              You will get a prompt on your phone. Enter your M-Pesa PIN only on that official prompt.
              CareBridge never asks for your PIN.
            </p>
          </form>
        </div>
        <div className="col-md-5">
          <div className="cb-card">
            <h2 className="h5">Your order</h2>
            <ul className="list-unstyled mb-3">
              {items.map((i) => (
                <li key={i.slug} className="d-flex justify-content-between">
                  <span>{i.name} × {i.qty}</span>
                  <span>KES {(i.qty * i.price_kes).toLocaleString()}</span>
                </li>
              ))}
            </ul>
            <p className="fw-bold mb-0">Total: KES {total.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
