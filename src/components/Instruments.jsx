const groups = [
  { key: "madeiras", title: "Madeiras" },
  { key: "metais", title: "Metais (Pistos e Rotores)" },
  { key: "cordas", title: "Cordas" },
];

export default function Instruments({ specialties }) {
  return (
    <section id="instrumentos" className="instruments-section" aria-labelledby="instrumentos-title">
      <div className="container">
        <div className="section-header">
          <h2 id="instrumentos-title">Especialistas em Sopros e Cordas</h2>
          <p>Atendimento técnico especializado para diferentes famílias de instrumentos.</p>
        </div>
        <div className="instruments-grid">
          {groups.map((g) => {
            const items = specialties[g.key] ?? [];
            return (
              <div className="instrument-box" key={g.key}>
                <h3>{g.title}</h3>
                <ul>
                  {items.length === 0 ? <li>Consulte disponibilidade de atendimento</li> : items.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
