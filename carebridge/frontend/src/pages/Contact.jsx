import { useState } from "react";
import { sendContact } from "../services/api.js";

const EMPTY = { name: "", email: "", subject: "", message: "", website: "" };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");   // idle | sending | sent | error
  const [error, setError] = useState("");

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setStatus("sending"); setError("");
    try {
      await sendContact(form);
      setStatus("sent"); setForm(EMPTY);
    } catch (err) {
      setStatus("error"); setError(err.message);
    }
  }

  return (
    <div className="container mt-5" style={{ maxWidth: 720 }}>
      <h1>Contact us</h1>
      <div className="cb-emergency-box my-4">
        <strong>Is this an emergency?</strong> Do not use this form. Call your local emergency number or go to the
        nearest hospital. We cannot respond to emergencies.
      </div>
      <p>Questions, feedback or ideas? Send us a message. Please do not include medical details or other private information.</p>

      {status === "sent" && <p className="alert alert-success" role="status">Thank you. Your message has been sent.</p>}
      {status === "error" && <p className="alert alert-danger" role="alert">{error}</p>}

      <form onSubmit={submit} noValidate>
        <div className="mb-3">
          <label htmlFor="name" className="form-label">Your name</label>
          <input id="name" className="form-control" required maxLength={100} value={form.name} onChange={set("name")} />
        </div>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">Email address</label>
          <input id="email" type="email" className="form-control" required value={form.email} onChange={set("email")} />
        </div>
        <div className="mb-3">
          <label htmlFor="subject" className="form-label">Subject (optional)</label>
          <input id="subject" className="form-control" maxLength={150} value={form.subject} onChange={set("subject")} />
        </div>
        <div className="mb-3">
          <label htmlFor="message" className="form-label">Message</label>
          <textarea id="message" className="form-control" rows="6" required maxLength={2000}
                    value={form.message} onChange={set("message")} />
        </div>
        {/* Hidden trap for spam bots. Real visitors never see or fill this. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
          <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} /></label>
        </div>
        <button className="btn btn-cb" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}
