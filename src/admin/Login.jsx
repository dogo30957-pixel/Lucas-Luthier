import { useState } from "react";
import { supabase, isConfigured } from "../lib/supabase.js";

export default function Login() {
  const [error, setError] = useState(isConfigured ? "" : "Configure o arquivo .env.");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (!isConfigured) return;
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "").trim();
    const password = String(f.get("password") || "");
    if (!email || !password) return setError("Informe e-mail e senha.");
    setBusy(true); setError("");
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) setError(err.message || "E-mail ou senha incorretos.");
      else window.location.reload();
    } catch { setError("Não foi possível conectar à API. Verifique o servidor e o MongoDB."); }
    finally { setBusy(false); }
  }
  return <div className="admin-page"><main className="admin-panel login-box">
    <div className="admin-header"><h1>Área do Lojista</h1></div>
    <form onSubmit={submit} noValidate>
      <div className="form-group"><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
      <div className="form-group"><label htmlFor="password">Senha</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      <button type="submit" className="btn btn-gold btn-full" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
      {error && <div className="form-msg error" role="alert">{error}</div>}
    </form>
  </main></div>;
}
