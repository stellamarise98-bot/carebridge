import { useParams } from "react-router-dom";
import { getGuide } from "../services/api.js";
import { useFetch } from "../hooks.js";

export default function GuideDetail() {
  const { slug } = useParams();
  const { data: g, loading, error } = useFetch(() => getGuide(slug), [slug]);

  if (loading) return <p className="container mt-5" role="status">Loading…</p>;
  if (error) return <p className="container mt-5 text-danger" role="alert">Guide not found.</p>;

  return (
    <article className="container mt-5" style={{ maxWidth: 780 }}>
      <small className="text-muted">{g.category}</small>
      <h1>{g.title}</h1>
      <p className="lead">{g.overview}</p>
      {g.seek_help_when && (
        <div className="cb-emergency-box my-4"><strong>Get emergency help when:</strong> {g.seek_help_when}</div>
      )}
      <h2 className="h4">Steps</h2>
      <ol className="fs-5">{g.steps.map((s) => <li key={s.order} className="mb-2">{s.text}</li>)}</ol>
      {g.warnings && <p><strong>Warnings:</strong> {g.warnings}</p>}
      {g.do_not && <p><strong>Do not:</strong> {g.do_not}</p>}
      <hr />
      <p className="small text-muted">
        Source: {g.source || "not stated"}. Reviewed by: {g.reviewed_by || "pending review"}
        {g.date_reviewed && ` on ${g.date_reviewed}`}
      </p>
    </article>
  );
}
