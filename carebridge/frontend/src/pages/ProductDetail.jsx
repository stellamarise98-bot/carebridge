import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProduct } from "../services/api.js";
import { useFetch } from "../hooks.js";
import { useCart } from "../context/CartContext.jsx";

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: p, loading, error } = useFetch(() => getProduct(slug), [slug]);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (loading) return <p className="container mt-5" role="status">Loading…</p>;
  if (error) return <p className="container mt-5 text-danger" role="alert">Product not found.</p>;

  function addToCart() {
    add(p, qty);
    setAdded(true);
  }

  return (
    <article className="container mt-5">
      <div className="row g-5">
        <div className="col-md-5">
          {p.image
            ? <img src={p.image} alt={p.name} className="img-fluid rounded" />
            : <div className="rounded d-flex align-items-center justify-content-center"
                   style={{ height: 300, background: "var(--cb-beige)" }}>No image</div>}
        </div>
        <div className="col-md-7">
          <small className="text-muted">{p.category}</small>
          <h1>{p.name}</h1>
          <p className="fs-3 fw-bold">KES {p.price_kes.toLocaleString()}</p>
          <p>{p.description}</p>

          {p.feature_list.length > 0 && (
            <>
              <h2 className="h5">Features</h2>
              <ul>{p.feature_list.map((f, i) => <li key={i}>{f}</li>)}</ul>
            </>
          )}
          {p.safety_info && <p><strong>Safety information:</strong> {p.safety_info}</p>}

          {p.in_stock ? (
            <div className="d-flex align-items-end gap-3 mt-4">
              <div>
                <label htmlFor="qty" className="form-label">Quantity</label>
                <input id="qty" type="number" min="1" max={p.stock} value={qty} style={{ width: 90 }}
                       className="form-control" onChange={(e) => setQty(Math.max(1, Math.min(Number(e.target.value) || 1, p.stock)))} />
              </div>
              <button className="btn btn-cb" onClick={addToCart}>Add to cart</button>
            </div>
          ) : <p className="mt-4"><span className="badge text-bg-secondary">Out of stock</span></p>}

          {added && <p className="mt-3" role="status">Added to cart. <Link to="/cart">Go to cart</Link></p>}
        </div>
      </div>

      {p.related.length > 0 && (
        <section className="mt-5">
          <h2 className="h4">Related products</h2>
          <div className="row g-4">
            {p.related.map((r) => (
              <div className="col-md-4" key={r.slug}>
                <div className="cb-card">
                  <h3 className="h6">{r.name}</h3>
                  <p className="mb-1">KES {r.price_kes.toLocaleString()}</p>
                  <Link to={`/shop/${r.slug}`} className="stretched-link fw-bold">View product</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}