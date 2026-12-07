import { useState } from "react";
import { getEmergencyContacts } from "../services/api.js";
import { useFetch } from "../hooks.js";

export default function Emergency() {
  const [q, setQ] = useState("");
  const { data, loading, error } = useFetch(() => getEmergencyContacts(`?search=${encodeURIComponent(q)}`), [q]);
  const contacts = data?.results ?? data;

  return (
    <div className="container mt-5">
      <h1>Emergency Help</h1>
      <p>Call first. CareBridge does not dispatch responders.</p>
      <label htmlFor="s" className="form-label">Search by name or place</label>
      <input id="s" className="form-control form-control-lg mb-4" value={q} onChange={(e) => setQ(e.target.value)} />
      {loading && <p role="status">Loading…</p>}
      {error && <p className="text-danger" role="alert">Could not load contacts.</p>}
      {contacts?.length === 0 && <p>No verified contacts yet. Add and verify them in the admin site.</p>}
      <div className="row g-4">
        {contacts?.map((c) => (
          <div className="col-md-6" key={c.id}>
            <div className="cb-card">
              <small className="text-muted">{c.category_label}</small>
              <h2 className="h5">{c.name}</h2>
              <p className="mb-2">{c.location} {c.hours && `(${c.hours})`}</p>
              <a className="btn btn-emergency" href={`tel:${c.phone}`}>Call {c.phone}</a>
              <p className="small text-muted mt-2 mb-0">Last verified: {c.date_verified || "n/a"}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
