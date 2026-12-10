import "dotenv/config";
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
const port = Number(process.env.PORT || 3001);
const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017", { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000 });
const dbName = process.env.MONGODB_DB || "lucas_luthier";
const jwtSecret = process.env.JWT_SECRET || "change-me";
let db;
const allowedOrigins = new Set(["http://localhost:5173", process.env.FRONTEND_URL].filter(Boolean));
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.has(origin)) return callback(null, true);
  return callback(new Error("Origem não autorizada"));
} }));
app.use(express.json({ limit: "12mb" }));
const clean = ({ _id, ...rest }) => ({ ...rest, id: _id?.toString?.() });
const oid = (value) => ObjectId.isValid(value) ? new ObjectId(value) : null;
function auth(req, res, next) { try { req.user = jwt.verify(String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""), jwtSecret); next(); } catch { res.status(401).json({ error: "Não autenticado" }); } }

app.post("/api/auth/login", async (req, res) => {
  const email = String(req.body?.email || "").toLowerCase();
  const password = String(req.body?.password || "");
  const valid = email === String(process.env.ADMIN_EMAIL || "").toLowerCase() && await bcrypt.compare(password, await bcrypt.hash(String(process.env.ADMIN_PASSWORD || ""), 10));
  if (!valid) return res.status(401).json({ error: "E-mail ou senha incorretos." });
  res.json({ token: jwt.sign({ email }, jwtSecret, { expiresIn: "8h" }), user: { email } });
});
app.get("/api/catalog", async (_req, res) => {
  const [products, specialties, faqs, settings] = await Promise.all([
    db.collection("products").find({ status: { $ne: "sold" } }).sort({ featured: -1, createdAt: -1 }).toArray(),
    db.collection("specialties").find().sort({ createdAt: 1 }).toArray(), db.collection("faqs").find().sort({ createdAt: 1 }).toArray(), db.collection("site_settings").find().toArray(),
  ]);
  res.json({ products: products.map(clean), specialties: specialties.map(clean), faqs: faqs.map(clean), settings: Object.fromEntries(settings.map((x) => [x.key, x.value])) });
});
app.get("/api/products", auth, async (_req, res) => res.json((await db.collection("products").find().sort({ createdAt: -1 }).limit(500).toArray()).map(clean)));
app.post("/api/products", auth, async (req, res) => { const now = new Date(); const r = await db.collection("products").insertOne({ ...req.body, createdAt: now, updatedAt: now }); res.status(201).json({ id: r.insertedId.toString() }); });
app.put("/api/products/:id", auth, async (req, res) => { const id = oid(req.params.id); if (!id) return res.status(400).json({ error: "ID inválido" }); await db.collection("products").updateOne({ _id: id }, { $set: { ...req.body, updatedAt: new Date() } }); res.json({ ok: true }); });
app.delete("/api/products/:id", auth, async (req, res) => { const id = oid(req.params.id); if (!id) return res.status(400).json({ error: "ID inválido" }); await db.collection("products").deleteOne({ _id: id }); res.json({ ok: true }); });
for (const kind of ["specialties", "faqs"]) {
  app.get(`/api/${kind}`, auth, async (_req, res) => res.json((await db.collection(kind).find().sort({ createdAt: 1 }).toArray()).map(clean)));
  app.post(`/api/${kind}`, auth, async (req, res) => { const r = await db.collection(kind).insertOne({ ...req.body, createdAt: new Date() }); res.status(201).json({ id: r.insertedId.toString() }); });
  app.delete(`/api/${kind}/:id`, auth, async (req, res) => { const id = oid(req.params.id); if (!id) return res.status(400).json({ error: "ID inválido" }); await db.collection(kind).deleteOne({ _id: id }); res.json({ ok: true }); });
}
app.get("/api/settings", auth, async (_req, res) => res.json(Object.fromEntries((await db.collection("site_settings").find().toArray()).map((x) => [x.key, x.value]))));
app.put("/api/settings", auth, async (req, res) => { await Promise.all(Object.entries(req.body || {}).map(([key, value]) => db.collection("site_settings").updateOne({ key }, { $set: { key, value: String(value) } }, { upsert: true }))); res.json({ ok: true }); });
app.listen(port, () => console.log(`API em http://localhost:${port}`));
client.connect().then(() => { db = client.db(dbName); console.log(`MongoDB conectado: ${dbName}`); }).catch((err) => console.error("MongoDB indisponível:", err.message));
