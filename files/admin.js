"use strict";

(() => {
  const { el, api, toId, safeImageUrl, friendlyError, STORAGE_PREFIX, BUCKET, CATEGORIES, CONDITIONS, GROUPS } = LL;
  const $ = (id) => document.getElementById(id);
  const SESSION_KEY = "ll_admin_session";
  const MAX_BYTES = 3 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const GROUP_LABELS = { madeiras: "Madeiras", metais: "Metais (Pistos e Rotores)", cordas: "Cordas" };
  const PRICE_RE = /^(\d{1,3}(\.\d{3})+|\d+),\d{2}$/;

  let products = [], specialties = [], faqs = [];

  // ---------- Utilidades ----------
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };

  function flash(node, text, isError) {
    node.textContent = text;
    node.classList.toggle("error", !!isError);
    node.hidden = !text;
  }
  const notify = (text, isError) => flash($("panel-msg"), text, isError);

  // ---------- Sessão (Supabase Auth via REST) ----------
  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (_) { return null; }
  }
  function setSession(s) {
    try {
      if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify({ access_token: s.access_token, refresh_token: s.refresh_token }));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (_) { /* storage indisponível */ }
  }

  async function refreshSession(s) {
    const data = await api("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: s.refresh_token } });
    if (!data || !data.access_token) throw Object.assign(new Error("refresh"), { status: 401 });
    setSession(data);
    return data;
  }

  // Chamada autenticada; renova o token uma vez se expirar
  async function authed(path, opts = {}) {
    let s = getSession();
    if (!s) throw Object.assign(new Error("no session"), { status: 401 });
    try {
      return await api(path, { ...opts, token: s.access_token });
    } catch (err) {
      if (err.status === 401 && s.refresh_token) {
        s = await refreshSession(s);
        return api(path, { ...opts, token: s.access_token });
      }
      throw err;
    }
  }

  function showPanel(logged) {
    $("login-view").hidden = logged;
    $("panel-view").hidden = !logged;
  }

  function handleAuthError(err) {
    if (err && (err.status === 401 || err.status === 403)) {
      setSession(null);
      showPanel(false);
      flash($("login-msg"), "Sessão expirada. Entre novamente.", true);
      return true;
    }
    return false;
  }

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("login-email").value.trim();
    const password = $("login-password").value;
    const btn = $("login-btn");
    if (!email || !password) return flash($("login-msg"), "Informe e-mail e senha.", true);
    btn.disabled = true;
    flash($("login-msg"), "");
    try {
      const data = await api("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
      if (!data || !data.access_token) throw new Error("login");
      setSession(data);
      $("login-password").value = "";
      showPanel(true);
      loadAll();
    } catch (err) {
      const msg = err.status === 429 ? "Muitas tentativas. Aguarde alguns minutos." :
        err.status === 400 ? "E-mail ou senha incorretos." : friendlyError(err);
      flash($("login-msg"), msg, true);
      setTimeout(() => { btn.disabled = false; }, 1500); // atraso extra de UX; o limite real é do Supabase Auth
      return;
    }
    btn.disabled = false;
  });

  $("logout-btn").addEventListener("click", async () => {
    const s = getSession();
    setSession(null);
    showPanel(false);
    if (s) { try { await api("/auth/v1/logout", { method: "POST", token: s.access_token }); } catch (_) { /* melhor esforço */ } }
  });

  // ---------- Abas ----------
  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      document.querySelectorAll(".admin-tab-content").forEach((c) => c.classList.toggle("active", c.id === btn.dataset.tab));
    });
  });

  // ---------- Carregamento ----------
  async function loadAll() {
    notify("");
    try {
      [products, specialties, faqs] = await Promise.all([
        api("/rest/v1/products?select=*&order=created_at.desc&limit=200"),
        api("/rest/v1/specialties?select=*&order=id.asc&limit=200"),
        api("/rest/v1/faqs?select=*&order=id.asc&limit=100")
      ]);
      renderProducts(); renderSpecialties(); renderFaqs();
    } catch (err) {
      notify(friendlyError(err), true);
    }
  }

  // ---------- Imagem: valida, redimensiona e reencoda ----------
  function processImage(file) {
    return new Promise((resolve, reject) => {
      if (!ALLOWED_TYPES.includes(file.type)) return reject(new Error("Formato inválido. Use JPEG, PNG ou WebP."));
      if (file.size > MAX_BYTES) return reject(new Error("Imagem maior que 3 MB."));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, 800 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao processar a imagem."))), "image/jpeg", 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Arquivo de imagem inválido ou corrompido.")); };
      img.src = url;
    });
  }

  const randomName = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)) + ".jpg";

  // ---------- Produtos ----------
  function renderProducts() {
    const list = $("admin-products-list");
    clear(list);
    if (products.length === 0) return list.appendChild(el("p", { text: "Nenhum produto cadastrado." }));
    products.forEach((p) => {
      const id = toId(p.id);
      if (!id) return;
      const img = safeImageUrl(p.image_url);
      list.appendChild(el("div", { class: "admin-item" },
        el("div", { class: "admin-item-info" },
          img ? el("img", { src: img, alt: p.name, referrerpolicy: "no-referrer" }) : null,
          el("div", {},
            el("strong", { text: p.name }), el("br"),
            el("span", { class: "admin-meta", text: "R$ " + p.price + " • " + p.category + " • " + p.condition }))),
        el("button", { type: "button", class: "btn btn-danger", "data-action": "del-product", "data-id": id, "aria-label": "Excluir " + p.name, text: "Excluir" })
      ));
    });
  }

  $("product-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("prod-name").value.trim();
    const price = $("prod-price").value.trim();
    const category = $("prod-category").value;
    const condition = $("prod-condition").value;
    const description = $("prod-desc").value.trim();
    const file = $("prod-image").files && $("prod-image").files[0];
    const btn = $("product-btn");

    if (!name || name.length > 120) return notify("Informe o nome do produto (até 120 caracteres).", true);
    if (!PRICE_RE.test(price)) return notify("Valor inválido. Use o formato 7.500,00", true);
    if (!CATEGORIES.includes(category) || !CONDITIONS.includes(condition)) return notify("Categoria ou condição inválida.", true);
    if (description.length > 500) return notify("Descrição muito longa (máximo 500 caracteres).", true);
    if (!file) return notify("Selecione uma foto do produto.", true);

    btn.disabled = true;
    notify("Enviando...");
    let uploadedPath = null;
    try {
      const blob = await processImage(file);
      uploadedPath = randomName();
      await authed("/storage/v1/object/" + BUCKET + "/" + uploadedPath, {
        method: "POST", body: blob, raw: true, headers: { "Content-Type": "image/jpeg", "x-upsert": "false" }
      });
      await authed("/rest/v1/products", {
        method: "POST", headers: { Prefer: "return=minimal" },
        body: { name, price, category, condition, description, image_url: STORAGE_PREFIX + uploadedPath }
      });
      $("product-form").reset();
      notify("Produto adicionado com sucesso na loja!");
      await loadAll();
    } catch (err) {
      if (uploadedPath) { try { await authed("/storage/v1/object/" + BUCKET + "/" + uploadedPath, { method: "DELETE" }); } catch (_) { /* limpeza best-effort */ } }
      if (!handleAuthError(err)) notify(err.status ? friendlyError(err) : err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  $("admin-products-list").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action='del-product']");
    if (!btn) return;
    const id = toId(btn.dataset.id);
    if (!id || !confirm("Deseja realmente remover este produto da loja?")) return;
    const product = products.find((p) => toId(p.id) === id);
    try {
      await authed("/rest/v1/products?id=eq." + id, { method: "DELETE" });
      const url = product && safeImageUrl(product.image_url);
      if (url) { try { await authed("/storage/v1/object/" + BUCKET + "/" + url.slice(STORAGE_PREFIX.length), { method: "DELETE" }); } catch (_) { /* órfã, não crítico */ } }
      notify("Produto removido.");
      await loadAll();
    } catch (err) {
      if (!handleAuthError(err)) notify(friendlyError(err), true);
    }
  });

  // ---------- Especialidades ----------
  function renderSpecialties() {
    const list = $("admin-specialties-list");
    clear(list);
    if (specialties.length === 0) return list.appendChild(el("p", { text: "Nenhum item cadastrado." }));
    specialties.forEach((s) => {
      const id = toId(s.id);
      if (!id || !GROUPS.includes(s.grp)) return;
      list.appendChild(el("div", { class: "admin-item" },
        el("div", {}, el("span", { class: "admin-label", text: GROUP_LABELS[s.grp] }), el("br"), el("strong", { text: s.text })),
        el("button", { type: "button", class: "btn btn-danger", "data-action": "del-specialty", "data-id": id, "aria-label": "Excluir " + s.text, text: "Excluir" })
      ));
    });
  }

  $("specialty-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const grp = $("spec-group").value;
    const text = $("spec-name").value.trim();
    if (!GROUPS.includes(grp) || !text || text.length > 200) return notify("Preencha o item (até 200 caracteres).", true);
    try {
      await authed("/rest/v1/specialties", { method: "POST", headers: { Prefer: "return=minimal" }, body: { grp, text } });
      $("specialty-form").reset();
      notify("Item adicionado nas especialidades!");
      await loadAll();
    } catch (err) {
      if (!handleAuthError(err)) notify(friendlyError(err), true);
    }
  });

  $("admin-specialties-list").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action='del-specialty']");
    if (!btn) return;
    const id = toId(btn.dataset.id);
    if (!id || !confirm("Deseja remover este item da lista?")) return;
    try {
      await authed("/rest/v1/specialties?id=eq." + id, { method: "DELETE" });
      notify("Item removido.");
      await loadAll();
    } catch (err) {
      if (!handleAuthError(err)) notify(friendlyError(err), true);
    }
  });

  // ---------- FAQ ----------
  function renderFaqs() {
    const list = $("admin-faq-list");
    clear(list);
    if (faqs.length === 0) return list.appendChild(el("p", { text: "Nenhuma pergunta cadastrada." }));
    faqs.forEach((f) => {
      const id = toId(f.id);
      if (!id) return;
      list.appendChild(el("div", { class: "admin-item" },
        el("div", {}, el("strong", { text: f.question }), el("br"), el("span", { class: "admin-meta", text: f.answer })),
        el("button", { type: "button", class: "btn btn-danger", "data-action": "del-faq", "data-id": id, "aria-label": "Excluir pergunta " + f.question, text: "Excluir" })
      ));
    });
  }

  $("faq-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const question = $("faq-question-input").value.trim();
    const answer = $("faq-answer-input").value.trim();
    if (!question || question.length > 250 || !answer || answer.length > 1500) return notify("Preencha pergunta (até 250) e resposta (até 1500 caracteres).", true);
    try {
      await authed("/rest/v1/faqs", { method: "POST", headers: { Prefer: "return=minimal" }, body: { question, answer } });
      $("faq-form").reset();
      notify("Pergunta adicionada na FAQ com sucesso!");
      await loadAll();
    } catch (err) {
      if (!handleAuthError(err)) notify(friendlyError(err), true);
    }
  });

  $("admin-faq-list").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action='del-faq']");
    if (!btn) return;
    const id = toId(btn.dataset.id);
    if (!id || !confirm("Deseja remover esta pergunta da FAQ?")) return;
    try {
      await authed("/rest/v1/faqs?id=eq." + id, { method: "DELETE" });
      notify("Pergunta removida.");
      await loadAll();
    } catch (err) {
      if (!handleAuthError(err)) notify(friendlyError(err), true);
    }
  });

  // ---------- Início ----------
  if (!LL.isConfigured()) {
    flash($("login-msg"), "Configure SUPABASE_URL e SUPABASE_ANON_KEY em config.js.", true);
  } else if (getSession()) {
    showPanel(true);
    loadAll().then(() => {});
  }
})();
