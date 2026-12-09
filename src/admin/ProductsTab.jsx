import { useCallback, useEffect, useState } from "react";
import { supabase, BUCKET, STORAGE_PREFIX, safeImageUrl, friendly } from "../lib/supabase.js";
import { normalizePrice } from "../lib/price.js";
import { processImage, ALLOWED_TYPES, MAX_BYTES } from "../lib/image.js";

const CATEGORIES = ["Sopros", "Cordas", "Acessórios"];
const CONDITIONS = ["Novo", "Revisado / Seminovo", "Restaurado"];
const STATUS = { available: "Disponível", reserved: "Reservado", sold: "Vendido" };
const EMPTY = { name: "", price: "", category: "Sopros", condition: "Revisado / Seminovo", status: "available", promo_label: "", featured: false, description: "" };

async function removeFiles(urls) {
  const paths = [...new Set(urls.filter((u) => typeof u === "string" && u.startsWith(STORAGE_PREFIX)).map((u) => u.slice(STORAGE_PREFIX.length)))];
  if (!paths.length) return;
  try { await supabase.storage.from(BUCKET).remove(paths); } catch { /* arquivo órfão não é crítico */ }
}

export default function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const flash = (text, error = false) => setMsg({ text, error });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) return flash(friendly(error), true);
    setProducts(data);
  }, []);
  useEffect(() => { load(); }, [load]);

  function reset() { setForm(EMPTY); setFiles([]); setEditingId(null); setFileKey((k) => k + 1); }

  function onFiles(e) {
    const list = Array.from(e.target.files || []);
    if (list.length > 4) { e.target.value = ""; return flash("Envie no máximo 4 fotos.", true); }
    const bad = list.find((f) => !ALLOWED_TYPES.includes(f.type) || f.size > MAX_BYTES);
    if (bad) { e.target.value = ""; return flash("Use JPEG, PNG ou WebP de até 3 MB cada.", true); }
    setFiles(list);
  }

  function edit(p) {
    setEditingId(p.id);
    setForm({ name: p.name, price: p.price, category: p.category, condition: p.condition, status: p.status,
      promo_label: p.promo_label || "", featured: !!p.featured, description: p.description || "" });
    setFiles([]); setFileKey((k) => k + 1); setMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(e) {
    e.preventDefault();
    const name = form.name.trim(), desc = form.description.trim(), promo = form.promo_label.trim();
    const price = normalizePrice(form.price);
    if (name.length < 2 || name.length > 120) return flash("Nome: de 2 a 120 caracteres.", true);
    if (!price) return flash("Valor inválido. Exemplos: 7.500,00 ou 7500.", true);
    if (!CATEGORIES.includes(form.category) || !CONDITIONS.includes(form.condition) || !STATUS[form.status]) return flash("Categoria, condição ou status inválido.", true);
    if (desc.length > 500 || promo.length > 30) return flash("Descrição até 500 e etiqueta até 30 caracteres.", true);
    if (!editingId && files.length === 0) return flash("Selecione ao menos uma foto.", true);

    setBusy(true); setMsg(null);
    const uploaded = [];
    try {
      for (const f of files) {
        const blob = await processImage(f);
        const path = `${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", upsert: false });
        if (error) throw error;
        uploaded.push(path);
      }
      const urls = uploaded.map((p) => STORAGE_PREFIX + p);
      const payload = { name, price, category: form.category, condition: form.condition, status: form.status,
        featured: form.featured, promo_label: promo, description: desc };
      let oldUrls = [];
      if (urls.length) { payload.image_url = urls[0]; payload.images = urls; }
      if (editingId) {
        const cur = products.find((p) => p.id === editingId);
        if (urls.length && cur) oldUrls = [cur.image_url, ...(cur.images || [])];
        const { error } = await supabase.from("products").update(payload).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw error;
      }
      await removeFiles(oldUrls);
      reset(); flash(editingId ? "Produto atualizado!" : "Produto adicionado à loja!"); await load();
    } catch (err) {
      await removeFiles(uploaded.map((p) => STORAGE_PREFIX + p)); // desfaz uploads se o salvamento falhou
      flash(err?.code || err?.status || err?.statusCode ? friendly(err) : err.message, true);
    } finally { setBusy(false); }
  }

  async function changeStatus(p, status) {
    if (!STATUS[status]) return;
    const { error } = await supabase.from("products").update({ status }).eq("id", p.id);
    if (error) return flash(friendly(error), true);
    flash(`"${p.name}" marcado como ${STATUS[status].toLowerCase()}.`); load();
  }

  async function remove(p) {
    if (!window.confirm(`Remover "${p.name}" da loja?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) return flash(friendly(error), true);
    await removeFiles([p.image_url, ...(p.images || [])]);
    if (editingId === p.id) reset();
    flash("Produto removido."); load();
  }

  return (
    <div>
      {msg && <div className={`form-msg${msg.error ? " error" : ""}`} role={msg.error ? "alert" : "status"}>{msg.text}</div>}
      <form onSubmit={submit} noValidate>
        <h2 style={{ fontSize: "1.4rem", margin: "12px 0" }}>{editingId ? "Editar produto" : "Novo produto"}</h2>
        <div className="form-grid">
          <div className="form-group"><label htmlFor="p-name">Nome do Produto *</label><input id="p-name" value={form.name} onChange={set("name")} maxLength={120} /></div>
          <div className="form-group"><label htmlFor="p-price">Valor (R$) *</label><input id="p-price" value={form.price} onChange={set("price")} inputMode="decimal" maxLength={14} placeholder="Ex: 7.500,00" /></div>
          <div className="form-group"><label htmlFor="p-cat">Categoria *</label>
            <select id="p-cat" value={form.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="form-group"><label htmlFor="p-cond">Condição *</label>
            <select id="p-cond" value={form.condition} onChange={set("condition")}>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="form-group"><label htmlFor="p-status">Status *</label>
            <select id="p-status" value={form.status} onChange={set("status")}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="form-group"><label htmlFor="p-promo">Etiqueta promocional (opcional)</label><input id="p-promo" value={form.promo_label} onChange={set("promo_label")} maxLength={30} placeholder="Ex: Oferta" /></div>
          <div className="form-group full checkbox-row"><input id="p-feat" type="checkbox" checked={form.featured} onChange={set("featured")} /><label htmlFor="p-feat">Produto em destaque (aparece primeiro)</label></div>
          <div className="form-group full"><label htmlFor="p-files">Fotos (até 4; JPEG, PNG ou WebP, 3 MB cada){editingId ? " — opcional: enviar novas substitui as atuais" : " *"}</label>
            <input key={fileKey} id="p-files" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={onFiles} /></div>
          <div className="form-group full"><label htmlFor="p-desc">Descrição (opcional)</label><textarea id="p-desc" rows={2} value={form.description} onChange={set("description")} maxLength={500} /></div>
          <div className="form-group full" style={{ flexDirection: "row", gap: 8 }}>
            <button type="submit" className="btn btn-gold btn-full" disabled={busy}>{busy ? "Salvando…" : editingId ? "Salvar alterações" : "+ Adicionar Produto na Loja"}</button>
            {editingId && <button type="button" className="btn btn-outline" onClick={reset}>Cancelar</button>}
          </div>
        </div>
      </form>

      <div className="admin-list">
        <h2>Produtos ({products.length})</h2>
        {products.length === 0 && <p>Nenhum produto cadastrado.</p>}
        {products.map((p) => {
          const img = safeImageUrl(p.image_url);
          return (
            <div className="admin-item" key={p.id}>
              <div className="admin-item-info">
                {img && <img src={img} alt={p.name} referrerPolicy="no-referrer" />}
                <div>
                  <strong>{p.name}</strong>{p.featured ? " ★" : ""}<br />
                  <span className="admin-meta">R$ {p.price} • {p.category} • {p.condition}</span>
                </div>
              </div>
              <div className="admin-item-actions">
                <label className="sr-only" htmlFor={`st-${p.id}`}>Status de {p.name}</label>
                <select id={`st-${p.id}`} value={p.status} onChange={(e) => changeStatus(p, e.target.value)}>
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => edit(p)}>Editar</button>
                <button type="button" className="btn btn-danger" onClick={() => remove(p)} aria-label={`Excluir ${p.name}`}>Excluir</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
