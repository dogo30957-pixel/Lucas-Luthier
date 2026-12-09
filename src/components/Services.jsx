import { wppLink } from "../config/contact.js";

const services = [
  { title: "Soldas e Desamassamento", text: "Recuperação estrutural e remoção de amassados com precisão, preservando o alinhamento e a sonoridade do instrumento." },
  { title: "Regulagem e Revisão", text: "Ajustes finos, revisão completa e restauração para garantir resposta uniforme, vedação correta e tocabilidade." },
  { title: "Limpeza e Lubrificação", text: "Higienização interna e externa e lubrificação adequada para suavidade e durabilidade em pistos, rotores e chaves." },
  { title: "Compra, Venda e Troca", text: "Negociação transparente de instrumentos, trocas facilitadas, acessórios e avaliação justa para você evoluir." },
];

export default function Services() {
  return (
    <section id="servicos" aria-labelledby="servicos-title">
      <div className="container">
        <div className="section-header">
          <h2 id="servicos-title">Soluções completas em Luthieria</h2>
          <p>Cuidado mecânico, acústico e estético para manter seu instrumento sempre pronto para tocar.</p>
        </div>
        <div className="cards-grid">
          {services.map((s) => (
            <div className="card" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <div className="center-cta">
          <a href={wppLink("Olá! Gostaria de solicitar um orçamento de luthieria.")}
            target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            Solicitar Orçamento pelo WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
