import { CONTACT } from "../config/contact.js";

export default function Location() {
  return (
    <section id="localizacao" className="location-section" aria-labelledby="loc-title">
      <div className="container">
        <div className="section-header">
          <h2 id="loc-title">Onde Estamos</h2>
          <p>Visite a Loja e Luthieria Lucas Luthier MOC em Montes Claros - MG.</p>
        </div>
        <div className="location-grid">
          <div className="location-info">
            <div>
              <div className="location-item">
                <h3>Endereço</h3>
                <p>
                  <strong>Loja e Luthieria LUCAS LUTHIER MOC</strong><br />
                  Av. Geraldo Athayde, 1460 - Alto São João<br />
                  Montes Claros - MG, CEP: 39401-221
                </p>
              </div>
              <div className="location-item">
                <h3>Telefones &amp; Redes</h3>
                <p>
                  WhatsApp: {CONTACT.whatsappDisplay}<br />
                  Telefone Fixo: {CONTACT.landline}<br />
                  Instagram:{" "}
                  <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer">
                    {CONTACT.instagramHandle}
                  </a>
                </p>
              </div>
            </div>
            <div className="location-buttons">
              <a href={CONTACT.mapsRoute} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                Traçar Rota no Google Maps
              </a>
              <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn btn-instagram">
                Ver Trabalhos no Instagram
              </a>
            </div>
          </div>
          <div className="map-wrapper">
            <iframe
              src={CONTACT.mapsEmbed}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              title="Mapa Loja e Luthieria Lucas Luthier MOC"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
