const API = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
const tokenKey = "lucas_admin_token";
const token = () => localStorage.getItem(tokenKey) || "";
const headers = (json = false) => ({ ...(json ? { "Content-Type": "application/json" } : {}), ...(token() ? { Authorization: `Bearer ${token()}` } : {}) });
async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const r = await fetch(`${API}${path}`, { ...options, signal: controller.signal, headers: { ...headers(Boolean(options.body)), ...(options.headers || {}) } });
    const data = await r.json().catch(() => ({}));
    return r.ok ? { data, error: null } : { data: null, error: { message: data.error || "Não foi possível concluir.", status: r.status } };
  } catch (err) { return { data: null, error: { message: err.name === "AbortError" ? "A API demorou demais para responder." : "Não foi possível conectar à API.", status: 0 } }; }
  finally { clearTimeout(timeout); }
}
class Query {
  constructor(table) { this.table = table; this.method = "GET"; this.body = null; this.id = null; }
  select() { this.method = "GET"; return this; } order() { return this; } limit() { return this; }
  insert(body) { this.method = "POST"; this.body = body; return this; }
  update(body) { this.method = "PUT"; this.body = body; return this; }
  delete() { this.method = "DELETE"; return this; }
  eq(_field, value) { this.id = value; return this; }
  upsert(rows) { this.method = "PUT"; this.body = rows.reduce((a, x) => ({ ...a, [x.key]: x.value }), {}); this.table = "settings"; return this; }
  then(resolve, reject) { const table = this.table === "site_settings" ? "settings" : this.table; const path = `/${table}${this.id ? `/${this.id}` : ""}`; return request(path, { method: this.method, body: this.body ? JSON.stringify(this.body) : undefined }).then((r) => { if (table === "settings" && this.method === "GET" && r.data && !Array.isArray(r.data)) r.data = Object.entries(r.data).map(([key, value]) => ({ key, value })); return resolve(r); }, reject); }
}
export const isConfigured = true;
export const supabase = {
  from: (table) => new Query(table),
  auth: {
    getSession: async () => ({ data: { session: token() ? { access_token: token() } : null } }),
    signInWithPassword: async ({ email, password }) => { const r = await request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }); if (!r.error) localStorage.setItem(tokenKey, r.data.token); return { error: r.error }; },
    signOut: async () => { localStorage.removeItem(tokenKey); window.location.reload(); },
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
  },
  storage: { from: () => ({ upload: async (_path, blob) => { const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); }); return { data: { path: data }, error: null }; }, remove: async () => ({ error: null }) }) },
};
export const BUCKET = "product-images";
export const STORAGE_PREFIX = "";
export const safeImageUrl = (u) => typeof u === "string" && (u.startsWith("data:image/") || u.startsWith("http")) ? u : "";
export function friendly(err) { return err?.message || "Não foi possível concluir. Verifique a API e o MongoDB."; }
