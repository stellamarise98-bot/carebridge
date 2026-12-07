import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getScenario } from "../services/api.js";
import { useFetch } from "../hooks.js";

const PHASES = [
  ["before", "Before: prepare"],
  ["during", "During"],
  ["after", "After"],
];

export default function PreparednessDetail() {
  const { slug } = useParams();
  const { data: s, loading, error } = useFetch(() => getScenario(slug), [slug]);
  const storageKey = `cb-checklist-${slug}`;
  const [done, setDone] = useState({});

  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(storageKey)) || {}); }
    catch { setDone({}); }
  }, [storageKey]);

  function toggle(id) {
    const next = { ...done, [id]: !done[id] };
    setDone(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* storage blocked */ }
  }

  if (loading) return <p className="container mt-5" role="status">Loading…</p>;
  if (error) return <p className="container mt-5 text-danger" role="alert">Guide not found.</p>;

  const doneCount = s.checklist.filter((c) => done[c.id]).length;

  return (
    <article className="container mt-5" style={{ maxWidth: 780 }}>
      <h1>{s.title}</h1>
      <p className="lead">{s.overview}</p>

      {PHASES.map(([key, label]) => {
        const steps = s.steps.filter((x) => x.phase === key);
        if (!steps.length) return null;
        return (
          <section key={key} className="mb-4">
            <h2 className="h4">{label}</h2>
            <ol className="fs-5">{steps.map((x) => <li key={x.order} className="mb-2">{x.text}</li>)}</ol>
          </section>
        );
      })}

      {s.warnings && <div className="cb-emergency-box my-4"><strong>Safety warnings:</strong> {s.warnings}</div>}

      {s.supplies.length > 0 && (
        <section className="mb-4">
          <h2 className="h4">Recommended supplies</h2>
          <ul>{s.supplies.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </section>
      )}

      {s.checklist.length > 0 && (
        <section className="mb-4">
          <h2 className="h4">Checklist ({doneCount} of {s.checklist.length} done)</h2>
          <ul className="list-unstyled">
            {s.checklist.map((c) => (
              <li key={c.id} className="form-check mb-2">
                <input className="form-check-input" type="checkbox" id={`c${c.id}`}
                       checked={!!done[c.id]} onChange={() => toggle(c.id)} />
                <label className="form-check-label" htmlFor={`c${c.id}`}>{c.text}</label>
              </li>
            ))}
          </ul>
          <button className="btn btn-cb no-print" onClick={() => window.print()}>Print checklist</button>
        </section>
      )}

      <hr />
      <p className="small text-muted">
        Source: {s.source || "not stated"}. Reviewed by: {s.reviewed_by || "pending review"}
        {s.date_reviewed && ` on ${s.date_reviewed}`}
      </p>
    </article>
  );
}