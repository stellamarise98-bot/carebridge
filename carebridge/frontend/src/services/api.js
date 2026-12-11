const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

async function get(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

// Sends JSON and turns the server's error messages into one readable sentence.
async function post(path, payload, fallback = "Something went wrong. Please try again.") {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the server. Check your internet and try again.");
  }
  if (res.status === 429) throw new Error("Too many attempts. Please wait a while and try again.");
  if (!res.ok) {
    let msg = fallback;
    try {
      const data = await res.json();
      let first = data.error || Object.values(data)[0];
      if (Array.isArray(first)) first = first[0];
      if (first && typeof first === "object") first = Object.values(first)[0];
      if (first) msg = String(first);
    } catch { /* keep the fallback */ }
    throw new Error(msg);
  }
  return res.json();
}

export const getGuides = (q = "") => get(`/guides/${q}`);
export const getFeaturedGuides = () => get("/guides/?featured=1");
export const getGuide = (slug) => get(`/guides/${slug}/`);
export const getEmergencyContacts = (q = "") => get(`/emergency-contacts/${q}`);

export const askAssistant = (message) => post("/chat/", { message }, "Assistant unavailable");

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

export const sendContact = (payload) => post("/contact/", payload, "Please check the form and try again.");

// ---- Orders and M-Pesa payments
export const createOrder = (payload) => post("/orders/", payload, "We could not place your order.");
export const startPayment = (orderRef, phone) =>
  post("/payments/start/", { order_ref: orderRef, phone }, "We could not start the M-Pesa payment.");
export const getOrder = (ref) => get(`/orders/${ref}/`);
