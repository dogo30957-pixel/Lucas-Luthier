import { useCallback, useEffect, useMemo, useState } from "react";
import { CONTACT, OFFER } from "../config/contact.js";
import ProductCard from "./ProductCard.jsx";
import ProductModal from "./ProductModal.jsx";

const CATEGORIES = ["Todos", "Sopros", "Cordas", "Acessórios"];

export default function Store({ products, loading, error }) {
  const [filter, setFilter] = useState("Todos");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  // Abre direto o produto de um link compartilhado (?produto=ID)
  useEffect(() => {
    if (!products.length) return;
    const id = Number(new URLSearchParams(window.location.search).get("produto"));
    if (Number.isSafeInteger(id) && products.some((p) => p.id === id)) setSelectedId(id);
  }, [products]);

  const open = useCallback((id) => {
    setSelectedId(id);
    window.history.replaceState(null, "", `?produto=${id}#loja`);
  }, []);
  const close = useCallback(() => {
    setSelectedId(null);
    window.history.replaceState(null, "", window.location.pathname + "#loja");
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) => (filter === "Todos" || p.category === filter) && (!q || `${p.name} ${p.desc}`.toLowerCase().includes(q))
    );
  }, [products, filter, query]);

  const selected = products.find((p) => p.id === selectedId);

  return (
    <section id="loja" className="store-section" aria-labelledby="loja-title">
      <div className="container">
        <div className="section-header">
          <h2 id="loja-title">Loja Lucas Luthier MOC</h2>
          <p>Instrumentos revisados com garantia de luthieria e acessórios selecionados.</p>
        </div>

        {OFFER.active && <div className="offer-banner" role="note">{OFFER.text}</div>}

        <div className="store-banners">
          <div className="trade-banner">
            <p><strong>Quer dar o seu instrumento na troca?</strong> Avaliamos seu instrumento usado na negociação de um novo ou revisado.</p>
          </div>
          <div className="group-banner">
            <div><strong>Grupo VIP de Ofertas:</strong> Receba novidades e oportunidades em primeira mão no WhatsApp.</div>
            <a href={CONTACT.groupUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">Entrar no Grupo</a>
          </div>
        </div>

        <div className="search-row">
          <label htmlFor="search" className="sr-only">Buscar instrumento</label>
          <input id="search" type="search" placeholder="Buscar instrumento ou acessório…" maxLength={60}
            value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        <div className="filter-bar" role="group" aria-label="Filtrar produtos por categoria">
          {CATEGORIES.map((cat) => (
            <button key={cat} type="button" aria-pressed={filter === cat}
              className={`filter-btn${filter === cat ? " active" : ""}`} onClick={() => setFilter(cat)}>{cat}</button>
          ))}
        </div>

        <div className="products-grid" aria-live="polite">
          {loading ? (
            <div className="empty-store">Carregando instrumentos…</div>
          ) : error ? (
            <div className="empty-store">Não foi possível carregar a vitrine agora. Chame a gente pelo WhatsApp para ver os instrumentos disponíveis.</div>
          ) : visible.length === 0 ? (
            <div className="empty-store">Nenhum produto encontrado.</div>
          ) : (
            visible.map((p) => <ProductCard key={p.id} product={p} onOpen={open} />)
          )}
        </div>
      </div>
      {selected && <ProductModal product={selected} onClose={close} />}
    </section>
  );
}
