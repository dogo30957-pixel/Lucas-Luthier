export const PRICE_RE = /^(\d{1,3}(\.\d{3})+|\d+),\d{2}$/;

export const formatBRL = (n) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Aceita "4.800,00", "4800", "R$ 4.800,00", "4800.50". Retorna "4.800,00" ou null se inválido.
export function normalizePrice(input) {
  const s = String(input ?? "").replace(/R\$/gi, "").replace(/\s/g, "");
  if (!s) return null;
  let n;
  if (s.includes(",")) n = Number(s.replace(/\./g, "").replace(",", "."));
  else if (/^\d+(\.\d{1,2})?$/.test(s)) n = Number(s);
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) n = Number(s.replace(/\./g, ""));
  else return null;
  if (!Number.isFinite(n) || n < 0 || n > 99999999) return null;
  const out = formatBRL(n);
  return PRICE_RE.test(out) ? out : null;
}
