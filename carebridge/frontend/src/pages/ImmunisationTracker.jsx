import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getImmunisationSchedule } from "../services/api.js";
import { useFetch } from "../hooks.js";

const KEY = "cb-immunisation";
const EMPTY = { childName: "", dob: "", given: {}, custom: [] };

const addDays = (iso, days) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d;
};
const fmt = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

function statusFor(item, state) {
  if (state.given[item.id]) return "Given";
  if (!state.dob) return "Enter date of birth";
  const days = Math.round((addDays(state.dob, item.due_weeks * 7) - startOfToday()) / 86400000);
  if (days < 0) return "Overdue";
  if (days <= 14) return "Due soon";
  return "Upcoming";
}

const BADGE = {
  "Given": "text-bg-success",
  "Overdue": "text-bg-danger",
  "Due soon": "text-bg-warning",
  "Upcoming": "text-bg-secondary",
  "Enter date of birth": "text-bg-light border",
};

export default function ImmunisationTracker() {
  const { data, loading, error } = useFetch(getImmunisationSchedule);
  const schedule = data?.results ?? data;
  const [state, setState] = useState(EMPTY);
  const [newName, setNewName] = useState("");
  const [newDate, setNewDate] = useState("");

  // Saved only in this browser. Nothing about the child is sent to the server.
  useEffect(() => {
    try { setState({ ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }); } catch { setState(EMPTY); }
  }, []);
  function update(next) {
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  }

  const setGiven = (id, value) => update({ ...state, given: { ...state.given, [id]: value } });
  const addCustom = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    update({ ...state, custom: [...state.custom, { id: Date.now(), name: newName.trim(), date: newDate }] });
    setNewName(""); setNewDate("");
  };
  const removeCustom = (id) => update({ ...state, custom: state.custom.filter((c) => c.id !== id) });
  const clearAll = () => {
    if (window.confirm("Delete the child's details and all dates from this device?")) {
      update(EMPTY);
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    }
  };

  return (
    <div className="container mt-5">
      <Link to="/parent-baby" className="no-print">← Back to Parent &amp; Baby</Link>
      <h1 className="mt-3">Immunisation tracker</h1>
      <p className="no-print" style={{ maxWidth: "65ch" }}>
        Enter your child's date of birth and the date each vaccine is given. The due dates follow the schedule
        added by CareBridge staff. Always follow your child's health card and your clinic's advice.
      </p>
      <p className="small text-muted no-print">
        Privacy: this information is saved only in this browser on this device. It is not sent to CareBridge.
      </p>

      <div className="row g-3 my-3">
        <div className="col-md-5">
          <label htmlFor="cn" className="form-label">Child's name or nickname (optional)</label>
          <input id="cn" className="form-control" value={state.childName}
                 onChange={(e) => update({ ...state, childName: e.target.value })} />
        </div>
        <div className="col-md-4">
          <label htmlFor="dob" className="form-label">Date of birth</label>
          <input id="dob" type="date" className="form-control" value={state.dob}
                 max={new Date().toISOString().slice(0, 10)}
                 onChange={(e) => update({ ...state, dob: e.target.value })} />
        </div>
      </div>

      {loading && <p role="status">Loading the schedule…</p>}
      {error && <p className="text-danger" role="alert">Could not load the schedule. Check that the backend is running.</p>}
      {schedule?.length === 0 && (
        <p>The vaccine schedule has not been added yet. You can still record vaccines below.</p>
      )}

      {schedule?.length > 0 && (
        <div className="table-responsive">
          <table className="table cb-table align-middle">
            <caption>Vaccine schedule{state.childName && ` for ${state.childName}`}</caption>
            <thead>
              <tr>
                <th scope="col">Vaccine</th>
                <th scope="col">Due at</th>
                <th scope="col">Due date</th>
                <th scope="col">Date given</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((v) => {
                const status = statusFor(v, state);
                return (
                  <tr key={v.id}>
                    <th scope="row">{v.name}{v.notes && <div className="small text-muted fw-normal">{v.notes}</div>}</th>
                    <td>{v.due_weeks === 0 ? "Birth" : `${v.due_weeks} weeks`}</td>
                    <td>{state.dob ? fmt(addDays(state.dob, v.due_weeks * 7)) : "-"}</td>
                    <td>
                      <label htmlFor={`g${v.id}`} className="visually-hidden">Date {v.name} was given</label>
                      <input id={`g${v.id}`} type="date" className="form-control form-control-sm"
                             value={state.given[v.id] || ""} onChange={(e) => setGiven(v.id, e.target.value)} />
                    </td>
                    <td><span className={`badge ${BADGE[status]}`}>{status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="h4 mt-4">Other vaccines you want to record</h2>
      {state.custom.length > 0 && (
        <ul className="list-group mb-3">
          {state.custom.map((c) => (
            <li key={c.id} className="list-group-item d-flex justify-content-between align-items-center">
              <span>{c.name}{c.date && ` (given ${fmt(new Date(`${c.date}T00:00:00`))})`}</span>
              <button className="btn btn-outline-secondary btn-sm no-print" onClick={() => removeCustom(c.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={addCustom} className="row g-2 align-items-end no-print">
        <div className="col-md-5">
          <label htmlFor="cname" className="form-label">Vaccine name</label>
          <input id="cname" className="form-control" value={newName} onChange={(e) => setNewName(e.target.value)} />
        </div>
        <div className="col-md-4">
          <label htmlFor="cdate" className="form-label">Date given</label>
          <input id="cdate" type="date" className="form-control" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
        </div>
        <div className="col-md-3"><button className="btn btn-cb w-100">Add</button></div>
      </form>

      <div className="d-flex flex-wrap gap-2 mt-4 no-print">
        <button className="btn btn-cb" onClick={() => window.print()}>Print</button>
        <button className="btn btn-outline-secondary" onClick={clearAll}>Delete all my data</button>
      </div>
      <p className="small text-muted mt-3">
        This tool is a reminder, not medical advice. If a vaccine is overdue or you are unsure, ask your clinic or nurse.
      </p>
    </div>
  );
}
