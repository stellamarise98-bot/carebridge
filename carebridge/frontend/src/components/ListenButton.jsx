import { useEffect, useState } from "react";

// Reads text aloud using the browser's built-in voice. No account or key needed.
// Which voices exist depends on the person's phone or computer.
export default function ListenButton({ text, label = "Listen" }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); }, [supported]);

  if (!supported || !text) return null;

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-KE";
    u.rate = 0.9;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  }

  return (
    <button type="button" className="btn btn-outline-secondary btn-sm no-print" onClick={toggle} aria-pressed={speaking}>
      <span aria-hidden="true">{speaking ? "⏹" : "🔊"}</span> {speaking ? "Stop" : label}
    </button>
  );
}
