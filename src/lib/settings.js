import { applySettings } from "../config/contact.js";
const API = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
export async function loadSettings(timeoutMs = 4000) {
  try { const r = await Promise.race([fetch(`${API}/catalog`).then((x) => x.json()), new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs))]); if (r?.settings) applySettings(Object.entries(r.settings).map(([key, value]) => ({ key, value }))); } catch { /* usa os valores padrão */ }
}
