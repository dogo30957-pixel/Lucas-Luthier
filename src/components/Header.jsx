import { useState } from "react";
import { CONTACT, wppLink } from "../config/contact.js";

const links = [
  { href: "#loja", label: "Loja", highlight: true },
  { href: "#servicos", label: "Serviços" },
  { href: "#avaliacao", label: "Avaliação e Agendamento" },
  { href: "#instrumentos", label: "Instrumentos" },
  { href: "#faq", label: "Dúvidas (FAQ)" },
  { href: "#localizacao", label: "Localização" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header>
      <div className="container nav-wrapper">
        <a href="#" className="logo brand-font" aria-label="Lucas Luthier MOC - início">
          Lucas Luthier <span>MOC</span>
        </a>
        <nav aria-label="Navegação principal">
          <ul className={`nav-links${open ? " open" : ""}`} id="menu">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className={l.highlight ? "highlight-link" : undefined} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-actions">
          <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer"
            className="btn btn-instagram header-cta" aria-label="Instagram da Lucas Luthier MOC (abre em nova aba)">Instagram</a>
          <a href={wppLink("Olá! Vim pelo site da Lucas Luthier MOC e gostaria de atendimento.")}
            target="_blank" rel="noopener noreferrer"
            className="btn btn-whatsapp header-cta" aria-label="WhatsApp da Lucas Luthier MOC (abre em nova aba)">WhatsApp</a>
        </div>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((v) => !v)}>
          {open ? "Fechar" : "Menu"}
        </button>
      </div>
    </header>
  );
}
