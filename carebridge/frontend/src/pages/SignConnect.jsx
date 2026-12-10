import { useState } from "react";
import VideoPlayer from "../components/VideoPlayer.jsx";
import { getSigns, getTutorials } from "../services/api.js";
import { useFetch } from "../hooks.js";

const CATEGORIES = [
  ["", "All categories"], ["emergency", "Emergency"], ["symptoms", "Symptoms and pain"],
  ["places", "Places and people"], ["phrases", "Healthcare phrases"], ["other", "Other"],
];

export default function SignConnect() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const tutorialsState = useFetch(getTutorials);
  const params = new URLSearchParams();
  if (q) params.set("search", q);
  if (category) params.set("category", category);
  const signsState = useFetch(() => getSigns(`?${params}`), [q, category]);

  const tutorials = tutorialsState.data?.results ?? tutorialsState.data;
  const signs = signsState.data?.results ?? signsState.data;

  return (
    <div className="container mt-5">
      <h1>SignConnect</h1>
      <p className="lead" style={{ maxWidth: "65ch" }}>
        Learn and look up healthcare signs in Kenyan Sign Language (KSL).
      </p>
      <div className="cb-card blue mb-4">
        <p className="mb-1"><strong>Please note:</strong> sign languages are not universal, and KSL has its own grammar.
        This is a learning and lookup tool, not a translator, and it does not replace a qualified sign language interpreter.
        Only entries checked by a KSL signer or interpreter are shown.</p>
      </div>

      <section className="mb-5">
        <h2>Tutorials</h2>
        {tutorialsState.loading && <p role="status">Loading…</p>}
        {tutorialsState.error && <p className="text-danger" role="alert">Could not load tutorials.</p>}
        {tutorials?.length === 0 && <p>No tutorials yet. They will appear here once they have been checked and added.</p>}
        <div className="row g-4">
          {tutorials?.map((t) => (
            <div className="col-md-6" key={t.id}>
              <div className="cb-card sage">
                <h3 className="h5">{t.title}</h3>
                <VideoPlayer file={t.video} url={t.video_url} title={t.title} />
                <p className="mt-3 mb-1">{t.description}</p>
                {t.reviewed_by && <p className="small text-muted mb-0">Checked by: {t.reviewed_by}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Sign dictionary</h2>
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label htmlFor="sq" className="form-label">Search a word or phrase</label>
            <input id="sq" className="form-control" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. pain" />
          </div>
          <div className="col-md-4">
            <label htmlFor="sc" className="form-label">Category</label>
            <select id="sc" className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        {signsState.loading && <p role="status">Loading…</p>}
        {signsState.error && <p className="text-danger" role="alert">Could not load the dictionary.</p>}
        {signs?.length === 0 && <p>No signs found.</p>}
        <div className="row g-4">
          {signs?.map((s) => (
            <div className="col-md-6 col-lg-4" key={s.id}>
              <div className="cb-card">
                <small className="text-muted">{s.category_label}</small>
                <h3 className="h5">{s.phrase}</h3>
                <VideoPlayer file={s.video} url={s.video_url} title={`KSL sign for ${s.phrase}`} />
                {s.description && <p className="mt-3 mb-0">{s.description}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
