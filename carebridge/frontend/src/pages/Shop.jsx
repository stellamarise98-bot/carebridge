import { useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, getShopCategories } from "../services/api.js";
import { useFetch } from "../hooks.js";

export default function Shop() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [ordering, setOrdering] = useState("");

  const cats = useFetch(getShopCategories);
  const params = new URLSearchParams();
  if (q) params.set("search", q);
  if (category) params.set("category", category);
  if (ordering) params.set("ordering", ordering);
  const { data, loading, error } = useFetch(() => getProducts(`?${params}`), [q, category, ordering]);
  const products = data?.results ?? data;
  const categories = cats.data?.results ?? cats.data;

  return (
    <div className="container mt-5">
      <h1>Care &amp; Safety Shop</h1>
      <div className="row g-3 my-3">
        <div className="col-md-5">
          <label htmlFor="q" className="form-label">Search</label>
          <input id="q" className="form-control" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="col-md-4">
          <label htmlFor="cat" className="form-label">Category</label>
          <select id="cat" className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories?.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label htmlFor="ord" className="form-label">Sort by</label>
          <select id="ord" className="form-select" value={ordering} onChange={(e) => setOrdering(e.target.value)}>
            <option value="">Newest</option>
            <option value="price_kes">Price: low to high</option>
            <option value="-price_kes">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {loading && <p role="status">Loading…</p>}
      {error && <p className="text-danger" role="alert">Could not load products.</p>}
      {products?.length === 0 && <p>No products found.</p>}

      <div className="row g-4">
        {products?.map((p) => (
          <div className="col-sm-6 col-lg-4" key={p.slug}>
            <div className="cb-card">
              
{p.image
  ? <img
      src={p.image}
      alt={p.name}
      className="img-fluid rounded mb-3"
      style={{
        width: "100%",
        height: "220px",
        objectFit: "contain",
        backgroundColor: "#fff"
      }}
    />
  : <div
      className="rounded mb-3 d-flex align-items-center justify-content-center"
      style={{
        height: "220px",
        background: "var(--cb-beige)"
      }}
    >
      No image
    </div>}

              <small className="text-muted">{p.category}</small>
              <h2 className="h5">{p.name}</h2>
              <p className="fw-bold mb-1">KES {p.price_kes.toLocaleString()}</p>
              {!p.in_stock && <span className="badge text-bg-secondary">Out of stock</span>}
              <Link to={`/shop/${p.slug}`} className="stretched-link d-block mt-2 fw-bold">View product</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}