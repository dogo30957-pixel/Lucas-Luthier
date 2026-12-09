import { useCallback, useEffect, useState } from "react";
import { supabase, friendly } from "../lib/supabase.js";

const GROUPS = { madeiras: "Madeiras", metais: "Metais (Pistos e Rotores)", cordas: "Cordas" };

export function ListsTab({ kind }) {
  const isSpec = kind === "specialties";
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState(null);
  const [f, setF] = useState({ grp: "madeiras", text: "", question: "", answer: "" });
  const flash = (text, error = false) => setMsg({ text, error });
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(kind).select("*").order("id");
    if (error) return flash(friendly(error), true);
    setRows(data);
  }, [kind]);
  useEffect(() => { setMsg(null); load(); }, [load]);

  async function add(e) {
    e.preventDefault();
    let payload;
    if (isSpec) {
      const text = f.text.trim();
      if (!GROUPS[f.grp] || !text || text.length > 200) return flash("Preencha o item (até 200 caracteres).", true);
      payload = { grp: f.grp, text };
    } else {
      const question = f.question.trim(), answer = f.answer.trim();
      if (!question || question.length > 250 || !answer || answer.length > 1500) return flash("Pergunta até 250 e resposta até 1500 caracteres.", true);
      payload = { question, answer };
    }
    const { error } = await supabase.from(kind).insert(payload);
    if (error) return flash(friendly(error), true);
    setF((v) => ({ ...v, text: "", question: "", answer: "" }));
    flash("Adicionado com sucesso!"); load();
  }

  async function remove(row) {
    if (!window.confirm("Deseja remover este item?")) return;
    const { error } = await supabase.from(kind).delete().eq("id", row.id);
    if (error) return flash(friendly(error), true);
    flash("Removido."); load();
  }

  return (
    <div>
      {msg && <div className={`form-msg${msg.error ? " error" : ""}`} role={msg.error ? "alert" : "status"}>{msg.text}</div>}
      <form onSubmit={add} noValidate>
        <div className="form-grid">
          {isSpec ? (
            <>
              <div className="form-group"><label htmlFor="l-grp">Família / Seção *</label>
                <select id="l-grp" value={f.grp} onChange={set("grp")}>{Object.entries(GROUPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div className="form-group"><label htmlFor="l-text">Instrumento ou Serviço *</label><input id="l-text" value={f.text} onChange={set("text")} maxLength={200} /></div>
            </>
          ) : (
            <>
              <div className="form-group full"><label htmlFor="l-q">Pergunta Frequente *</label><input id="l-q" value={f.question} onChange={set("question")} maxLength={250} /></div>
              <div className="form-group full"><label htmlFor="l-a">Resposta *</label><textarea id="l-a" rows={3} value={f.answer} onChange={set("answer")} maxLength={1500} /></div>
            </>
          )}
          <div className="form-group full"><button type="submit" className="btn btn-gold btn-full">+ Adicionar</button></div>
        </div>
      </form>
      <div className="admin-list">
        <h2>{isSpec ? "Itens exibidos nas seções" : "Perguntas cadastradas"}</h2>
        {rows.length === 0 && <p>Nenhum item cadastrado.</p>}
        {rows.map((r) => (
          <div className="admin-item" key={r.id}>
            <div>
              {isSpec ? (<><span className="admin-label">{GROUPS[r.grp]}</span><br /><strong>{r.text}</strong></>)
                : (<><strong>{r.question}</strong><br /><span className="admin-meta">{r.answer}</span></>)}
            </div>
            <button type="button" className="btn btn-danger" onClick={() => remove(r)} aria-label="Excluir">Excluir</button>
          </div>
        ))}
      </div>
    </div>
  );
}
