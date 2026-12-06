"use strict";

/*
 * Configuração compartilhada (index.html e admin.html).
 * Cole aqui a URL do projeto e a chave "anon public" (Project Settings > API).
 * NUNCA coloque a service_role key neste arquivo.
 */
const LL = (() => {
  const SUPABASE_URL = "https://SEU-PROJETO.supabase.co";
  const SUPABASE_ANON_KEY = "SUA_ANON_KEY_AQUI";
  const BUCKET = "product-images";
  const STORAGE_PREFIX = SUPABASE_URL + "/storage/v1/object/public/" + BUCKET + "/";

  const CATEGORIES = ["Sopros", "Cordas", "Acessórios"];
  const CONDITIONS = ["Revisado / Seminovo", "Novo", "Restaurado", "Reservado"];
  const GROUPS = ["madeiras", "metais", "cordas"];

  const isConfigured = () => !SUPABASE_URL.includes("SEU-PROJETO") && !SUPABASE_ANON_KEY.includes("SUA_ANON");

  function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  // IDs do banco são inteiros positivos
  function toId(value) {
    const n = Number(value);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }

  // Só aceita imagens https do bucket público do próprio projeto
  function safeImageUrl(url) {
    if (typeof url !== "string" || !url.startsWith(STORAGE_PREFIX)) return "";
    try {
      const u = new URL(url);
      return u.protocol === "https:" ? u.href : "";
    } catch (_) {
      return "";
    }
  }

  // Cria elementos sem innerHTML (texto sempre via textContent)
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "text") node.textContent = v;
      else if (k === "class") node.className = v;
      else node.setAttribute(k, v === true ? "" : String(v));
    }
    children.forEach((c) => c && node.appendChild(c));
    return node;
  }

  // Chamada REST com timeout. Erros HTTP viram Error com .status
  async function api(path, opts = {}) {
    const { method = "GET", body, token, headers = {}, raw = false } = opts;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(SUPABASE_URL + path, {
        method,
        signal: ctrl.signal,
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: "Bearer " + (token || SUPABASE_ANON_KEY),
          ...(body !== undefined && !raw ? { "Content-Type": "application/json" } : {}),
          ...headers
        },
        body: body === undefined ? undefined : raw ? body : JSON.stringify(body)
      });
      if (!res.ok) {
        const err = new Error("HTTP " + res.status);
        err.status = res.status;
        try { err.detail = await res.json(); } catch (_) { /* corpo não-JSON */ }
        throw err;
      }
      if (res.status === 204) return null;
      const type = res.headers.get("content-type") || "";
      return type.includes("json") ? await res.json() : null;
    } finally {
      clearTimeout(timer);
    }
  }

  function friendlyError(err) {
    if (!isConfigured()) return "Site ainda não configurado (config.js).";
    if (err && err.name === "AbortError") return "A conexão demorou demais. Tente novamente.";
    if (err && err.status === 400 && err.detail && err.detail.error_description) return "Dados inválidos.";
    if (err && (err.status === 401 || err.status === 403)) return "Sem permissão. Faça login novamente.";
    if (err && err.status === 429) return "Muitas tentativas. Aguarde um pouco.";
    if (err && err.status >= 500) return "Servidor indisponível no momento. Tente mais tarde.";
    return "Não foi possível concluir a operação. Verifique sua conexão e tente novamente.";
  }

  return { SUPABASE_URL, SUPABASE_ANON_KEY, BUCKET, STORAGE_PREFIX, CATEGORIES, CONDITIONS, GROUPS,
    isConfigured, escapeHTML, toId, safeImageUrl, el, api, friendlyError };
})();
