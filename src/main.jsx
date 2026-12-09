import { StrictMode, Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { loadSettings } from "./lib/settings.js";
import { initAnalytics } from "./lib/analytics.js";
import "./styles/style.css";
import "./styles/extra.css";

const Admin = lazy(() => import("./admin/Admin.jsx")); // código do painel não vai no bundle público
const isAdmin = window.location.pathname.replace(/\/+$/, "") === "/admin";

function Root() {
  const [ready, setReady] = useState(isAdmin);
  useEffect(() => {
    if (isAdmin) return;
    initAnalytics();
    loadSettings().finally(() => setReady(true));
  }, []);
  if (isAdmin) {
    return (
      <Suspense fallback={<p className="admin-loading">Carregando…</p>}>
        <Admin />
      </Suspense>
    );
  }
  return ready ? <App /> : null;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
