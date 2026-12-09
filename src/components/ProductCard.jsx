import { wppLink } from "../config/contact.js";

export default function ProductCard({ product, onOpen }) {
  const { name, price, category, condition, desc, images, status, featured, promo } = product;
  const reserved = status === "reserved";
  const message = `Olá Lucas Luthier MOC! Vi o anúncio no site e tenho interesse no produto: *${name}* (R$ ${price}).`;

  return (
    <div className="product-card">
      <div className="product-img-box">
        <span className="product-tag">{condition}</span>
        <span className={`product-status${reserved ? " reserved" : ""}`}>{reserved ? "Reservado" : "Disponível"}</span>
        {promo && <span className="product-promo">{promo}</span>}
        {featured && !promo && <span className="product-featured">Destaque</span>}
        <img src={images[0]} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      </div>
      <div className="product-body">
        <div>
          <div className="product-cat">{category}</div>
          <h3 className="product-title">{name}</h3>
          <p className="product-desc">{desc}</p>
        </div>
        <div>
          <div className="product-price">R$ {price}</div>
          <a href={wppLink(message)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            {reserved ? "Consultar Fila / Similares" : "Comprar / Tenho Interesse"}
          </a>
          <button type="button" className="btn btn-outline" onClick={() => onOpen(product.id)}>Ver detalhes</button>
        </div>
      </div>
    </div>
  );
}
