import { useParams, Link } from "react-router-dom";
import { getArticle } from "../services/api.js";
import { useFetch } from "../hooks.js";
import ListenButton from "../components/ListenButton.jsx";

const BACK = {
  "parent-baby": ["/parent-baby", "Parent & Baby"],
  "elderly-care": ["/elderly-care", "Elderly Care"],
  "inclusive-care": ["/inclusive-care", "Inclusive Care"],
};

export default function ArticleDetail() {
  const { slug } = useParams();
  const { data: a, loading, error } = useFetch(() => getArticle(slug), [slug]);

  if (loading) return <p className="container mt-5" role="status">Loading…</p>;
  if (error) return <p className="container mt-5 text-danger" role="alert">Article not found.</p>;

  const [backTo, backLabel] = BACK[a.section] || ["/", "Home"];
  const spoken = [a.title, a.summary, ...a.paragraphs, ...a.points,
    a.seek_help_when && `Seek medical help when: ${a.seek_help_when}`].filter(Boolean).join(" ");

  return (
    <article className="container mt-5" style={{ maxWidth: 780 }}>
      <Link to={backTo}>← Back to {backLabel}</Link>
      <h1 className="mt-3">{a.title}</h1>
      <div className="mb-3"><ListenButton text={spoken} label="Listen to this article" /></div>
      <p className="lead">{a.summary}</p>
      {a.paragraphs.map((p, i) => <p key={i} className="fs-5">{p}</p>)}

      {a.points.length > 0 && (
        <>
          <h2 className="h4 mt-4">Key points</h2>
          <ul className="fs-5">{a.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </>
      )}

      {a.seek_help_when && (
        <div className="cb-emergency-box my-4"><strong>Seek medical help when:</strong> {a.seek_help_when}</div>
      )}

      <hr />
      <p className="small text-muted">
        General education only. It does not replace advice from a doctor or nurse.<br />
        Source: {a.source || "not stated"}
        {a.source_url && <> (<a href={a.source_url} target="_blank" rel="noopener noreferrer">read the original</a>)</>}.
        {" "}Reviewed by: {a.reviewed_by || "pending review"}
        {a.date_reviewed && ` on ${a.date_reviewed}`}
      </p>
    </article>
  );
}
