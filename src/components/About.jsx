const regions = ["Montes Claros", "Goiás", "Brasília", "Paraguai", "Argentina"];

export default function About() {
  return (
    <section id="sobre">
      <div className="container">
        <div className="about-box">
          <div>
            <h2>Experiência e compromisso com cada detalhe</h2>
            <p>
              A <strong>Lucas Luthier MOC</strong> reúne prática e vivência técnica construída em diferentes
              regiões, aliando rigor mecânico e acústico a um atendimento próximo e transparente.
            </p>
          </div>
          <div className="locations-card">
            <h3>Experiência em:</h3>
            <div className="tags">
              {regions.map((r) => <span className="tag" key={r}>{r}</span>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
