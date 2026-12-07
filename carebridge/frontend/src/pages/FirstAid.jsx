import { useState } from "react";
import { Link } from "react-router-dom";
import { getGuides } from "../services/api.js";
import { useFetch } from "../hooks.js";

export default function FirstAid() {
  const [q, setQ] = useState("");
  const { data, loading, error } = useFetch(() => getGuides(`?search=${encodeURIComponent(q)}`), [q]);
  const guides = data?.results ?? data;

  return (
    <div className="container mt-5">
      <h1>First Aid</h1>
      <label htmlFor="s" className="form-label mt-3">Search guides</label>
      <input id="s" className="form-control form-control-lg mb-4" value={q}
             onChange={(e) => setQ(e.target.value)} placeholder="e.g. burns" />
      {loading && <p role="status">Loading…</p>}
      {error && <p className="text-danger" role="alert">Could not load guides.</p>}
      {guides?.length === 0 && <p>No guides found.</p>}
      <div className="row g-4">
        {guides?.map((g) => (
          <div className="col-md-6 col-lg-4" key={g.slug}>
            <div className="cb-card">
              <small className="text-muted">{g.category}</small>
              <h2 className="h5">{g.title}</h2>
              <Link to={`/first-aid/${g.slug}`} className="stretched-link fw-bold">Read guide</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
