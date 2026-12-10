const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

async function get(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export const getGuides = (q = "") => get(`/guides/${q}`);
export const getFeaturedGuides = () => get("/guides/?featured=1");
export const getGuide = (slug) => get(`/guides/${slug}/`);
export const getEmergencyContacts = (q = "") => get(`/emergency-contacts/${q}`);

export async function askAssistant(message) {
  const res = await fetch(`${API}/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error("Assistant unavailable");
  return res.json();
}

export const getScenarios = (q = "") => get(`/preparedness/${q}`);
export const getScenario = (slug) => get(`/preparedness/${slug}/`);

export const getShopCategories = () => get("/shop/categories/");
export const getProducts = (q = "") => get(`/shop/products/${q}`);
export const getProduct = (slug) => get(`/shop/products/${slug}/`);

export const getArticles = (section, search = "") =>
  get(`/articles/?section=${encodeURIComponent(section)}&search=${encodeURIComponent(search)}`);
export const getArticle = (slug) => get(`/articles/${slug}/`);
export const getImmunisationSchedule = () => get("/immunisation-schedule/");

export const getSigns = (q = "") => get(`/signconnect/signs/${q}`);
export const getTutorials = () => get("/signconnect/tutorials/");

export async function sendContact(payload) {
  const res = await fetch(`${API}/contact/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (res.status === 429) throw new Error("You have sent several messages recently. Please try again later.");
  if (!res.ok) {
    let msg = "Please check the form and try again.";
    try {
      const data = await res.json();
      const first = Object.values(data)[0];
      if (first) msg = Array.isArray(first) ? first[0] : String(first);
    } catch { /* keep default message */ }
    throw new Error(msg);
  }
  return res.json();
}
