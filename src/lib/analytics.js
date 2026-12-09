// Google Analytics 4: só carrega se VITE_GA_ID (G-XXXXXXXXXX) estiver definido.
export function initAnalytics() {
  const id = import.meta.env.VITE_GA_ID;
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", id);
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(s);
}
