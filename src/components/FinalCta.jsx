import { CONTACT, wppLink } from "../config/contact.js";

export default function FinalCta() {
  return (
    <section id="contato" className="final-cta" aria-labelledby="contato-title">
      <div className="container">
        <h2 id="contato-title">Precisa de manutenção, troca ou um novo instrumento?</h2>
        <p>
          Fale diretamente com a Lucas Luthier MOC pelo WhatsApp, entre no nosso grupo de vendas ou acompanhe
          nosso trabalho no Instagram.
        </p>
        <div className="final-buttons">
          <a href={wppLink("Olá Lucas Luthier MOC! Gostaria de falar sobre um instrumento.")}
            target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            WhatsApp: {CONTACT.whatsappDisplay}
          </a>
          <a href={CONTACT.groupUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp-outline">
            Grupo de Vendas WhatsApp
          </a>
          <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn btn-instagram">
            Seguir {CONTACT.instagramHandle}
          </a>
        </div>
        <p className="phone-secondary">Telefone Fixo: <strong>{CONTACT.landline}</strong></p>
      </div>
    </section>
  );
}
