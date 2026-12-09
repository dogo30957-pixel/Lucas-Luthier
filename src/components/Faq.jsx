import { useState } from "react";

function FaqItem({ item }) {
  const [open, setOpen] = useState(false);
  const answerId = `faq-answer-${item.id}`;
  return (
    <div className={`faq-item${open ? " open" : ""}`}>
      <button type="button" className="faq-question" aria-expanded={open}
        aria-controls={answerId} onClick={() => setOpen((v) => !v)}>
        <span>{item.question}</span>
        <span className="icon" aria-hidden="true">+</span>
      </button>
      <div className="faq-answer" id={answerId} role="region">{item.answer}</div>
    </div>
  );
}

export default function Faq({ faqs }) {
  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-title">
      <div className="container">
        <div className="section-header">
          <h2 id="faq-title">Perguntas Frequentes (FAQ)</h2>
          <p>Tire suas principais dúvidas sobre manutenção, trocas, compras e atendimento.</p>
        </div>
        <div className="faq-list">
          {faqs.length === 0 ? (
            <div className="empty-store">Nenhuma pergunta cadastrada no momento.</div>
          ) : (
            faqs.map((f) => <FaqItem key={f.id} item={f} />)
          )}
        </div>
      </div>
    </section>
  );
}
