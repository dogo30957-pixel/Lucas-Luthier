import { useEffect, useState } from "react";
import { supabase, isConfigured } from "../lib/supabase.js";
import Login from "./Login.jsx";
import ProductsTab from "./ProductsTab.jsx";
import { ListsTab } from "./ListsTab.jsx";
import SettingsTab from "./SettingsTab.jsx";

const TABS = [
  { id: "products", label: "Produtos" },
  { id: "specialties", label: "Especialidades" },
  { id: "faq", label: "FAQ" },
  { id: "settings", label: "Contatos e Ofertas" },
];

export default function Admin() {
  const [session, setSession] = useState(undefined); // undefined = carregando
  const [tab, setTab] = useState("products");

  useEffect(() => {
    document.title = "Painel do Lojista | Lucas Luthier MOC";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    if (!isConfigured) { setSession(null); return () => meta.remove(); }
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { sub.subscription.unsubscribe(); meta.remove(); };
  }, []);

  if (session === undefined) return <div className="admin-page"><p className="admin-loading">Carregando…</p></div>;
  if (!session) return <Login />;

  return (
    <div className="admin-page">
      <main className="admin-panel">
        <div className="admin-header">
          <h1>Painel do Lojista Lucas Luthier MOC</h1>
          <button type="button" className="btn btn-gold" onClick={() => supabase.auth.signOut()}>Sair</button>
        </div>
        <div className="admin-tabs" role="tablist" aria-label="Seções do painel">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
              className={`admin-tab-btn${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
        {tab === "products" && <ProductsTab />}
        {tab === "specialties" && <ListsTab kind="specialties" />}
        {tab === "faq" && <ListsTab kind="faqs" />}
        {tab === "settings" && <SettingsTab />}
      </main>
    </div>
  );
}
