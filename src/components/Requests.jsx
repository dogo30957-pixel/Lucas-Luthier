import { useState } from "react";
import { wppLink } from "../config/contact.js";

const clean = (v, max) => String(v || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
const openWpp = (msg) => window.open(wppLink(msg), "_blank", "noopener,noreferrer");

function EvaluationForm() {
  const [err, setErr] = useState("");
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = clean(f.get("name"), 80), model = clean(f.get("model"), 100), notes = clean(f.get("notes"), 500);
    const state = ["Excelente", "Bom", "Regular", "Precisa de reparo"].includes(f.get("state")) ? f.get("state") : "";
    if (!name || !model || !state) return setErr("Preencha nome, instrumento/modelo e estado de conservação.");
    setErr("");
    openWpp(`Olá Lucas Luthier MOC! Quero uma avaliação do meu instrumento.\nNome: ${name}\nInstrumento/modelo: ${model}\nEstado: ${state}\nDetalhes: ${notes || "-"}\n(Vou enviar as fotos aqui na conversa.)`);
  }
  return (
    <div className="card request-card">
      <h3>Avaliar instrumento usado</h3>
      <p>Informe os dados e continue no WhatsApp, onde você envia as fotos do instrumento.</p>
      <form onSubmit={submit} noValidate>
        <div><label htmlFor="ev-name">Seu nome *</label><input id="ev-name" name="name" maxLength={80} /></div>
        <div><label htmlFor="ev-model">Instrumento e modelo *</label><input id="ev-model" name="model" maxLength={100} placeholder="Ex: Saxofone alto Yamaha YAS-280" /></div>
        <div>
          <label htmlFor="ev-state">Estado de conservação *</label>
          <select id="ev-state" name="state" defaultValue="">
            <option value="" disabled>Selecione</option>
            <option>Excelente</option><option>Bom</option><option>Regular</option><option>Precisa de reparo</option>
          </select>
        </div>
        <div><label htmlFor="ev-notes">Detalhes (opcional)</label><textarea id="ev-notes" name="notes" rows={3} maxLength={500} /></div>
        {err && <div className="form-msg error" role="alert">{err}</div>}
        <button type="submit" className="btn btn-whatsapp">Enviar pelo WhatsApp</button>
      </form>
    </div>
  );
}

function MaintenanceForm() {
  const [err, setErr] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = clean(f.get("name"), 80), instrument = clean(f.get("instrument"), 100), notes = clean(f.get("notes"), 500);
    const service = ["Regulagem e Revisão", "Soldas e Desamassamento", "Limpeza e Lubrificação", "Outro"].includes(f.get("service")) ? f.get("service") : "";
    const period = ["Manhã", "Tarde"].includes(f.get("period")) ? f.get("period") : "Sem preferência";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(f.get("date")) && f.get("date") >= today ? f.get("date").split("-").reverse().join("/") : "";
    if (!name || !instrument || !service) return setErr("Preencha nome, instrumento e tipo de serviço.");
    setErr("");
    openWpp(`Olá Lucas Luthier MOC! Quero agendar uma manutenção.\nNome: ${name}\nInstrumento: ${instrument}\nServiço: ${service}\nData desejada: ${date || "a combinar"} (${period})\nObservações: ${notes || "-"}`);
  }
  return (
    <div className="card request-card">
      <h3>Agendar manutenção</h3>
      <p>Escolha o serviço e a data desejada; a confirmação do horário é feita pelo WhatsApp.</p>
      <form onSubmit={submit} noValidate>
        <div><label htmlFor="mt-name">Seu nome *</label><input id="mt-name" name="name" maxLength={80} /></div>
        <div><label htmlFor="mt-inst">Instrumento *</label><input id="mt-inst" name="instrument" maxLength={100} /></div>
        <div>
          <label htmlFor="mt-service">Serviço *</label>
          <select id="mt-service" name="service" defaultValue="">
            <option value="" disabled>Selecione</option>
            <option>Regulagem e Revisão</option><option>Soldas e Desamassamento</option><option>Limpeza e Lubrificação</option><option>Outro</option>
          </select>
        </div>
        <div><label htmlFor="mt-date">Data desejada</label><input id="mt-date" name="date" type="date" min={today} /></div>
        <div>
          <label htmlFor="mt-period">Período</label>
          <select id="mt-period" name="period" defaultValue="Sem preferência">
            <option>Sem preferência</option><option>Manhã</option><option>Tarde</option>
          </select>
        </div>
        <div><label htmlFor="mt-notes">Observações (opcional)</label><textarea id="mt-notes" name="notes" rows={3} maxLength={500} /></div>
        {err && <div className="form-msg error" role="alert">{err}</div>}
        <button type="submit" className="btn btn-whatsapp">Enviar pelo WhatsApp</button>
      </form>
    </div>
  );
}

export default function Requests() {
  return (
    <section id="avaliacao" className="requests-section" aria-labelledby="req-title">
      <div className="container">
        <div className="section-header">
          <h2 id="req-title">Avaliação e Agendamento</h2>
          <p>Peça a avaliação de um instrumento usado ou agende uma revisão em poucos passos.</p>
        </div>
        <div className="request-grid"><EvaluationForm /><MaintenanceForm /></div>
      </div>
    </section>
  );
}
