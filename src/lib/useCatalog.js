import { useEffect, useState } from "react";
import { products as demoProducts } from "../data/products.js";
import { specialties as demoSpecs } from "../data/specialties.js";
import { faqs as demoFaqs } from "../data/faqs.js";

const API = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
const CATS = ["Sopros", "Cordas", "Acessórios"];
const CONDS = ["Novo", "Revisado / Seminovo", "Restaurado"];
const normalizeProduct = (r) => {
  const images = [...new Set([r.image_url, ...(r.images || [])].filter((u) => typeof u === "string" && (u.startsWith("data:image/") || u.startsWith("http"))))];
  if (!r.id || !images.length || !CATS.includes(r.category) || !CONDS.includes(r.condition) || !["available", "reserved"].includes(r.status)) return null;
  return { id: r.id, name: r.name, price: r.price, category: r.category, condition: r.condition, desc: r.description || "", status: r.status, featured: !!r.featured, promo: r.promo_label || "", images };
};
const demo = () => ({ loading: false, productsError: false, products: demoProducts.map((p) => ({ ...p, status: "available", featured: false, promo: "", images: [p.image] })), specialties: demoSpecs, faqs: demoFaqs });
export function useCatalog() {
  const [state, setState] = useState(demo);
  useEffect(() => { let alive = true; fetch(`${API}/catalog`).then((r) => r.json()).then((data) => { if (!alive) return; const specialties = { madeiras: [], metais: [], cordas: [] }; (data.specialties || []).forEach((r) => specialties[r.grp]?.push(r.text)); setState({ loading: false, productsError: false, products: (data.products || []).map(normalizeProduct).filter(Boolean), specialties, faqs: data.faqs || [] }); }).catch(() => alive && setState({ ...demo(), productsError: true })); return () => { alive = false; }; }, []);
  return state;
}
