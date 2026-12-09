import { useEffect, useState } from "react";
import { supabase, friendly } from "../lib/supabase.js";
import { SETTING_RULES } from "../config/contact.js";

const FIELDS = [
  { key: "whatsapp_number", label: "WhatsApp (somente números com DDI, ex.: 5538998710209)", max: 13 },
  { key: "whatsapp_display", label: "WhatsApp (como aparece no site)", max: 30 },
  { key: "landline", label: "Telefone fixo", max: 30 },
  { key: "instagram_url", label: "Link do Instagram (https://www.instagram.com/usuario/)", max: 120 },
  { key: "group_url", label: "Link do grupo de vendas (https://chat.whatsapp.com/...)", max: 120 },
];

export default function SettingsTab() {
  const [v, setV] = useState({});
  const [msg, setMsg] = useState(null);
  const flash = (text, error = false) => setMsg({ text, error });

  useEffect(() => {
    supabase.from("site_settings").select("key,value").then(({ data, error }) => {
      if (error) return flash(friendly(error), true);
      setV(Object.fromEntries(data.map((r) => [r.key, r.value])));
    });
  }, []);

  async function save(e) {
    e.preventDefault();
    const rows = FIELDS.map((f) => ({ key: f.key, value: String(v[f.key] ?? "").trim() }));
    rows.push({ key: "offer_banner_text", value: String(v.offer_banner_text ?? "").trim().slice(0, 160) });
    rows.push({ key: "offer_banner_active", value: v.offer_banner_active === "true" ? "true" : "false" });
    for (const r of rows) {
      const rule = SETTING_RULES[r.key];
      if (rule && !rule.test(r.value)) return flash("Verifique o formato dos campos de WhatsApp, Instagram e grupo.", true);
      if (!r.value && ["whatsapp_display", "landline"].includes(r.key)) return flash("Telefones não podem ficar vazios.", true);
    }
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) return flash(friendly(error), true);
    flash("Salvo! O site público já usa os novos dados.");
  }

  return (
    <form onSubmit={save} noValidate>
      {msg && <div className={`form-msg${msg.error ? " error" : ""}`} role={msg.error ? "alert" : "status"}>{msg.text}</div>}
      <div className="form-grid" style={{ marginTop: 12 }}>
        {FIELDS.map((f) => (
          <div className="form-group full" key={f.key}>
            <label htmlFor={f.key}>{f.label}</label>
            <input id={f.key} value={v[f.key] ?? ""} maxLength={f.max} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
          </div>
        ))}
        <div className="form-group full"><label htmlFor="offer_banner_text">Faixa de oferta na loja (até 160 caracteres)</label>
          <input id="offer_banner_text" value={v.offer_banner_text ?? ""} maxLength={160} onChange={(e) => setV({ ...v, offer_banner_text: e.target.value })} /></div>
        <div className="form-group full checkbox-row"><input id="offer_banner_active" type="checkbox" checked={v.offer_banner_active === "true"}
          onChange={(e) => setV({ ...v, offer_banner_active: e.target.checked ? "true" : "false" })} /><label htmlFor="offer_banner_active">Exibir a faixa de oferta no site</label></div>
        <div className="form-group full"><button type="submit" className="btn btn-gold btn-full">Salvar</button></div>
      </div>
    </form>
  );
}
