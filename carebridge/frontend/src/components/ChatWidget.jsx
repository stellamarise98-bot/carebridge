import { useState } from "react";
import { Link } from "react-router-dom";
import { askAssistant } from "../services/api.js";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [reply, setReply] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true); setError(""); setReply(null);
    try { setReply(await askAssistant(text)); }
    catch { setError("Could not reach the assistant. If this is an emergency, call your local emergency number."); }
    setLoading(false);
  }

  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 1050, maxWidth: "92vw" }}>
      {open && (
        <div className="cb-card mb-2" style={{ width: 360, maxHeight: "70vh", overflowY: "auto" }}
             role="dialog" aria-label="CareBridge Assistant">
          <h2 className="h6">CareBridge Assistant</h2>
          <p className="small text-muted">Shows reviewed CareBridge guides. It cannot diagnose or contact emergency services.</p>
          <form onSubmit={send} className="d-flex gap-2 mb-3">
            <label htmlFor="q" className="visually-hidden">Your question</label>
            <input id="q" className="form-control" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. how to treat a burn" />
            <button className="btn btn-cb" disabled={loading}>Ask</button>
          </form>
          {loading && <p role="status">Searching guides…</p>}
          {error && <p className="text-danger" role="alert">{error}</p>}
          {reply?.emergency && (
            <div className="cb-emergency-box mb-3">
              <strong>This may be an emergency.</strong> Call your local emergency number now.{" "}
              <Link to="/emergency">See verified contacts</Link>
            </div>
          )}
          {reply && reply.guides.length === 0 && (
            <p>I don't have a reviewed guide on that. <Link to="/first-aid">Browse all guides</Link> or <Link to="/emergency">see emergency contacts</Link>.</p>
          )}
          {reply?.guides.map((g) => (
            <div key={g.slug} className="mb-3">
              <h3 className="h6">{g.title}</h3>
              <ol>{g.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
              <Link to={`/first-aid/${g.slug}`}>Open full guide</Link>
            </div>
          ))}
        </div>
      )}
      <button className="btn btn-cb shadow" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? "Close assistant" : "Ask CareBridge"}
      </button>
    </div>
  );
}