import { wppLink } from "../config/contact.js";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-content">
        <span className="badge">Loja de Instrumentos &amp; Luthieria Especializada</span>
        <h1>O som perfeito do seu instrumento começa nas mãos de quem entende.</h1>
        <p>
          Especialistas em sopros e cordas em Montes Claros. Realizamos compra, venda, troca, acessórios e
          manutenção completa com precisão técnica.
        </p>
        <div className="hero-actions">
          <a href="#loja" className="btn btn-gold">Ver Instrumentos na Loja</a>
          <a href={wppLink("Olá! Gostaria de agendar uma avaliação na Lucas Luthier MOC.")}
            target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            Agendar Avaliação
          </a>
        </div>
        <p className="trust-note">
          Atendimento dedicado a músicos, estudantes, bandas, igrejas e conservatórios.
        </p>
      </div>
    </section>
  );
}
