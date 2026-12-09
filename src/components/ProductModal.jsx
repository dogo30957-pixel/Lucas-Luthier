import { useEffect, useRef, useState } from "react";
import { wppLink } from "../config/contact.js";

export default function ProductModal({ product, onClose }) {
  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(null);
  const reserved = product.status === "reserved";

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}?produto=${product.id}#loja`;
    try {
      if (navigator.share) { await navigator.share({ title: product.name, url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* usuário cancelou ou navegador sem suporte */ }
  }

  const message = `Olá Lucas Luthier MOC! Vi o anúncio no site e tenho interesse no produto: *${product.name}* (R$ ${product.price}).`;

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button type="button" ref={closeRef} className="modal-close" aria-label="Fechar" onClick={onClose}>&times;</button>
        <div>
          <img className="gallery-main" src={product.images[idx]} alt={`${product.name} - foto ${idx + 1}`} referrerPolicy="no-referrer" />
          {product.images.length > 1 && (
            <div className="gallery-thumbs">
              {product.images.map((src, i) => (
                <button key={src} type="button" aria-label={`Ver foto ${i + 1}`} aria-current={i === idx} onClick={() => setIdx(i)}>
                  <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="modal-info">
          <div className="product-cat">{product.category} • {product.condition}</div>
          <h2 id="modal-title">{product.name}</h2>
          {product.promo && <div><span className="product-promo promo-static">{product.promo}</span></div>}
          <p className="product-desc">{product.desc || "Consulte detalhes pelo WhatsApp."}</p>
          <div className="product-price">R$ {product.price}</div>
          <div className="modal-actions">
            <a href={wppLink(message)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              {reserved ? "Consultar Fila / Similares" : "Comprar / Tenho Interesse"}
            </a>
            <button type="button" className="btn btn-outline" onClick={share}>{copied ? "Link copiado!" : "Compartilhar"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
