import { useState } from "react";
import { Link } from "react-router-dom";
import { getArticles } from "../services/api.js";
import { useFetch } from "../hooks.js";

// One page layout reused for Parent & Baby, Elderly Care and Inclusive Care.
export default function ArticleList({ section, title, intro, extra }) {
  const [q, setQ] = useState("");
  const { data, loading, error } = useFetch(() => getArticles(section, q), [section, q]);
  const items = data?.results ?? data;

  return (
    <div className="container mt-5">
      <h1>{title}</h1>
      <p className="lead" style={{ maxWidth: "65ch" }}>{intro}</p>
      {extra}
      <label htmlFor="s" className="form-label mt-4">Search articles</label>
      <input id="s" className="form-control form-control-lg mb-4" value={q} onChange={(e) => setQ(e.target.value)} />
      {loading && <p role="status">Loading…</p>}
      {error && <p className="text-danger" role="alert">Could not load articles. Check that the backend is running.</p>}
      {items?.length === 0 && <p>No articles yet. Add and publish some in the admin site.</p>}
      <div className="row g-4">
        {items?.map((a) => (
          <div className="col-md-6 col-lg-4" key={a.slug}>
            <div className="cb-card sage">
              <h2 className="h5">{a.title}</h2>
              <p>{a.summary}</p>
              <Link to={`/learn/${a.slug}`} className="stretched-link fw-bold">Read article</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
