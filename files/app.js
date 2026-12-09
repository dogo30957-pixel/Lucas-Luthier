"use strict";

(() => {
  const { el, api, toId, safeImageUrl, friendlyError, CATEGORIES, CONDITIONS, GROUPS } = LL;
  const WPP = "https://wa.me/5538998710209?text=";
  let products = [];
  let currentFilter = "Todos";

  document.getElementById("year").textContent = new Date().getFullYear();

  const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); };

  function showMessage(container, text, className) {
    clear(container);
    container.appendChild(el("div", { class: className || "empty-store", style: null, role: "status", text }));
  }

  // ---------- Produtos ----------
  function renderStore() {
    const box = document.getElementById("products-container");
    const list = currentFilter === "Todos" ? products : products.filter((p) => p.category === currentFilter);
    if (list.length === 0) {
      showMessage(box, "Nenhum produto encontrado nesta categoria.");
      box.firstChild.classList.add("empty-store");
      box.firstChild.setAttribute("data-full", "1");
      return;
    }
    clear(box);
    list.forEach((p) => {
      const id = toId(p.id);
      const img = safeImageUrl(p.image_url);
      if (!id || !img || !CATEGORIES.includes(p.category) || !CONDITIONS.includes(p.condition)) return; // ignora registro inválido
      const reserved = p.condition === "Reservado";
      const msg = encodeURIComponent(
        "Olá Lucas Luthier MOC! Vi o anúncio no site e tenho interesse no produto: *" + p.name + "* (R$ " + p.price + ")."
      );
      const card = el("div", { class: "product-card", "data-id": id },
        el("div", { class: "product-img-box" },
          el("span", { class: "product-tag", text: p.condition }),
          el("span", { class: "product-status" + (reserved ? " reserved" : ""), text: reserved ? "Reservado" : "Disponível" }),
          el("img", { src: img, alt: p.name, loading: "lazy", referrerpolicy: "no-referrer" })
        ),
        el("div", { class: "product-body" },
          el("div", {},
            el("div", { class: "product-cat", text: p.category }),
            el("h3", { class: "product-title", text: p.name }),
            el("p", { class: "product-desc", text: p.description || "" })
          ),
          el("div", {},
            el("div", { class: "product-price", text: "R$ " + p.price }),
            el("a", {
              href: WPP + msg, target: "_blank", rel: "noopener noreferrer", class: "btn btn-whatsapp",
              text: reserved ? "Consultar Fila / Similares" : "Comprar / Tenho Interesse"
            })
          )
        )
      );
      box.appendChild(card);
    });
    if (!box.firstChild) showMessage(box, "Nenhum produto encontrado nesta categoria.");
  }

  async function loadProducts() {
    const box = document.getElementById("products-container");
    try {
      const data = await api("/rest/v1/products?select=id,name,price,category,condition,description,image_url&order=created_at.desc&limit=200");
      products = Array.isArray(data) ? data : [];
      renderStore();
    } catch (err) {
      showMessage(box, friendlyError(err) + " Chame a gente pelo WhatsApp para ver os instrumentos disponíveis.");
    }
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderStore();
    });
  });

  // ---------- Especialidades ----------
  async function loadSpecialties() {
    try {
      const data = await api("/rest/v1/specialties?select=id,grp,text&order=id.asc&limit=200");
      const rows = Array.isArray(data) ? data : [];
      GROUPS.forEach((g) => {
        const ul = document.getElementById("spec-list-" + g);
        const items = rows.filter((r) => r.grp === g);
        clear(ul);
        if (items.length === 0) ul.appendChild(el("li", { text: "Consulte disponibilidade de atendimento" }));
        items.forEach((r) => ul.appendChild(el("li", { text: r.text })));
      });
    } catch (err) {
      GROUPS.forEach((g) => {
        const ul = document.getElementById("spec-list-" + g);
        clear(ul);
        ul.appendChild(el("li", { text: "Consulte disponibilidade de atendimento" }));
      });
    }
  }

  // ---------- FAQ ----------
  async function loadFaqs() {
    const box = document.getElementById("faq-container");
    try {
      const data = await api("/rest/v1/faqs?select=id,question,answer&order=id.asc&limit=100");
      const rows = Array.isArray(data) ? data : [];
      clear(box);
      if (rows.length === 0) return showMessage(box, "Nenhuma pergunta cadastrada no momento.");
      rows.forEach((r, i) => {
        const answerId = "faq-answer-" + (toId(r.id) || i);
        const btn = el("button", { type: "button", class: "faq-question", "aria-expanded": "false", "aria-controls": answerId },
          el("span", { text: r.question }), el("span", { class: "icon", "aria-hidden": "true", text: "+" }));
        const answer = el("div", { class: "faq-answer", id: answerId, role: "region", text: r.answer });
        const item = el("div", { class: "faq-item" }, btn, answer);
        btn.addEventListener("click", () => {
          const open = item.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(open));
        });
        box.appendChild(item);
      });
    } catch (err) {
      showMessage(box, friendlyError(err));
    }
  }

  loadProducts();
  loadSpecialties();
  loadFaqs();
})();
