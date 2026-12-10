import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { askAssistant } from "../services/api.js";
import ListenButton from "./ListenButton.jsx";

// Change the name and tagline here. They appear everywhere in the chat.
const BOT_NAME = "tunza";
const BOT_TAGLINE = "Ask me about first aid, babies, elderly care and more";

const QUICK = [
  ["🩸", "Bleeding"], ["🔥", "Burns"], ["😮", "Choking"], ["😵", "Fainting"],
  ["👶", "Baby care"], ["📋", "Show all topics"],
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [text, setText] = useState("");
  const [reply, setReply] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // A small "Need help?" bubble appears once per visit, after a few seconds.
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("cb-bubble") === "1"; } catch { /* ignore */ }
    if (seen) return undefined;
    const t = setTimeout(() => setShowBubble(true), 4000);
    return () => clearTimeout(t);
  }, []);

  function dismissBubble() {
    setShowBubble(false);
    try { sessionStorage.setItem("cb-bubble", "1"); } catch { /* ignore */ }
  }

  function toggle() {
    dismissBubble();
    setOpen(!open);
  }

  async function ask(message) {
    if (!message.trim()) return;
    setLoading(true); setError(""); setReply(null);
    try { setReply(await askAssistant(message)); }
    catch { setError("Could not reach the assistant. If this is an emergency, call 999 or 112 now."); }
    setLoading(false);
  }

  function send(e) {
    e.preventDefault();
    ask(text);
  }

  function quick(label) {
    setText(label);
    ask(label);
  }

  const noResults = reply && !reply.emergency && !reply.catalog && reply.results.length === 0;

  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 1050, maxWidth: "94vw" }}>
      {open && (
        <div className="cb-chat-panel mb-2" role="dialog" aria-label={`${BOT_NAME} assistant`}>
          <div className="cb-chat-head">
            <strong>{BOT_NAME}</strong>
            <div className="small">{BOT_TAGLINE}</div>
          </div>
          <div className="p-3" style={{ maxHeight: "62vh", overflowY: "auto" }}>
            <p className="small text-muted mb-2">
              I show short summaries from CareBridge guides. I cannot diagnose or call emergency services.
            </p>

            <div className="d-flex flex-wrap gap-2 mb-3" aria-label="Quick topics">
              {QUICK.map(([icon, label]) => (
                <button key={label} type="button" className="cb-chip" onClick={() => quick(label)}>
                  <span aria-hidden="true">{icon}</span> {label}
                </button>
              ))}
            </div>

            <form onSubmit={send} className="d-flex gap-2 mb-3">
              <label htmlFor="cb-q" className="visually-hidden">Type your question</label>
              <input id="cb-q" className="form-control" value={text} onChange={(e) => setText(e.target.value)}
                     placeholder="Type your question here" />
              <button className="btn btn-cb" disabled={loading}>Ask</button>
            </form>

            <div aria-live="polite">
              {loading && <p role="status">Looking through the guides…</p>}
              {error && <p className="text-danger" role="alert">{error}</p>}

              {reply?.emergency && (
                <div className="cb-emergency-box mb-3">
                  <strong>This may be an emergency. Call now:</strong>
                  <div className="d-flex gap-2 my-2">
                    <a className="btn btn-emergency" href="tel:999">Call 999</a>
                    <a className="btn btn-emergency" href="tel:112">Call 112</a>
                  </div>
                  <Link to="/emergency" onClick={() => setOpen(false)}>More emergency contacts</Link>
                </div>
              )}

              {reply?.catalog && Object.entries(reply.catalog).map(([group, items]) => (
                <div key={group} className="mb-3">
                  <h3 className="h6">{group}</h3>
                  <ul className="mb-0">
                    {items.map((i) => (
                      <li key={i.link}><Link to={i.link} onClick={() => setOpen(false)}>{i.title}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}

              {noResults && (
                <p>
                  I could not find that in our guides. Try different words, or{" "}
                  <button type="button" className="btn btn-link p-0 align-baseline" onClick={() => quick("Show all topics")}>
                    see all topics
                  </button>.
                </p>
              )}

              {reply?.results?.map((r) => {
                const spoken = `${r.title}. ${r.summary} ${r.steps.map((s, i) => `Step ${i + 1}. ${s}`).join(" ")}`;
                return (
                  <div key={r.link} className="cb-result mb-3">
                    <span className="badge text-bg-light border">{r.label}</span>
                    <h3 className="h6 mt-2">{r.title}</h3>
                    {r.summary && <p className="mb-2">{r.summary}</p>}
                    {r.steps.length > 0 && (
                      <ol className="mb-2">{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                    )}
                    <div className="d-flex flex-wrap gap-2 align-items-center">
                      <ListenButton text={spoken} />
                      <Link to={r.link} onClick={() => setOpen(false)} className="fw-bold">Open full page</Link>
                    </div>
                    {r.reviewed_by && <p className="small text-muted mt-2 mb-0">Reviewed by: {r.reviewed_by}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showBubble && !open && (
        <div className="cb-chat-bubble" role="status">
          <button type="button" className="cb-bubble-close" onClick={dismissBubble} aria-label="Close this message">×</button>
          Need help? Ask {BOT_NAME}!
        </div>
      )}

      <button className="cb-chat-launcher" onClick={toggle} aria-expanded={open}>
        <span aria-hidden="true">💬</span> {open ? "Close" : `Ask ${BOT_NAME}`}
      </button>
    </div>
  );
}
