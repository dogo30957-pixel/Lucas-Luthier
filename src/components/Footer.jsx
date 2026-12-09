import { CONTACT } from "../config/contact.js";

export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo brand-font footer-logo">Lucas Luthier <span>MOC</span></div>
            <p className="footer-addr">{CONTACT.addressShort}</p>
          </div>
          <div className="footer-contact">
            <p><strong>WhatsApp:</strong> {CONTACT.whatsappDisplay}</p>
            <p><strong>Fixo:</strong> {CONTACT.landline}</p>
            <p>
              <strong>Grupo de Vendas:</strong>{" "}
              <a href={CONTACT.groupUrl} target="_blank" rel="noopener noreferrer">Entrar no grupo do WhatsApp</a>
            </p>
            <p>
              <strong>Instagram:</strong>{" "}
              <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer">{CONTACT.instagramHandle}</a>
            </p>
          </div>
          <div className="psalm">Salmos 23</div>
        </div>
        <div className="copyright">
          <span>&copy; {new Date().getFullYear()} Loja e Luthieria Lucas Luthier MOC. Todos os direitos reservados.</span>
        </div>
      </div>
    </footer>
  );
}
