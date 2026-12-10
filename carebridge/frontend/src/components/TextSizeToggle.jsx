import { useEffect, useState } from "react";

const KEY = "cb-text-size";
const SIZES = [["A", 100], ["A+", 115], ["A++", 130]];

export default function TextSizeToggle() {
  const [size, setSize] = useState(100);

  useEffect(() => {
    let saved = 100;
    try { saved = Number(localStorage.getItem(KEY)) || 100; } catch { /* storage blocked */ }
    setSize(saved);
    document.documentElement.style.fontSize = `${saved}%`;
  }, []);

  function choose(value) {
    setSize(value);
    document.documentElement.style.fontSize = `${value}%`;
    try { localStorage.setItem(KEY, String(value)); } catch { /* ignore */ }
  }

  return (
    <div className="d-flex align-items-center gap-2" role="group" aria-label="Text size">
      <span className="small">Text size:</span>
      {SIZES.map(([label, value]) => (
        <button key={label} type="button" onClick={() => choose(value)} aria-pressed={size === value}
                className={`btn btn-sm ${size === value ? "btn-cb" : "btn-outline-secondary"}`}
                aria-label={`Text size ${label}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
