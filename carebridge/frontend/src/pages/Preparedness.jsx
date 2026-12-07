import { useState } from "react";
import { Link } from "react-router-dom";
import { getScenarios } from "../services/api.js";
import { useFetch } from "../hooks.js";

export default function Preparedness() {
  const [q, setQ] = useState("");
  const { data, loading, error } = useFetch(() => getScenarios(`?search=${encodeURIComponent(q)}`), [q]);
  const items = data?.results ?? data;

  return (
    <div className="container mt-5">
      <h1>Survival &amp; Preparedness</h1>
      <p>Get ready before an emergency happens. Each guide has steps and a checklist you can tick off and print.</p>
      <label htmlFor="s" className="form-label mt-3">Search</label>
      <input id="s" className="form-control form-control-lg mb-4" value={q}
             onChange={(e) => setQ(e.target.value)} placeholder="e.g. floods" />
      {loading && <p role="status">Loading…</p>}
      {error && <p className="text-danger" role="alert">Could not load guides.</p>}
      {items?.length === 0 && <p>No guides found.</p>}
      <div className="row g-4">
        {items?.map((s) => (
          <div className="col-md-6 col-lg-4" key={s.slug}>
            <div className="cb-card blue">
              <h2 className="h5">{s.title}</h2>
              <p>{s.overview.slice(0, 110)}</p>
              <Link to={`/preparedness/${s.slug}`} className="stretched-link fw-bold">Open guide</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}