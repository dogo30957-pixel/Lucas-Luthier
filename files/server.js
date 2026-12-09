require('dotenv').config();

const express = require('express');
const fsSync = require('node:fs');
const fs = require('node:fs/promises');
const path = require('node:path');
const { connectMongo, models } = require('./db');

const app = express();
const port = Number(process.env.PORT || 3000);
const publicDirectory = __dirname;
const frontendDirectory = fsSync.existsSync(path.join(__dirname, 'dist')) ? path.join(__dirname, 'dist') : publicDirectory;
const localProductsPath = path.join(__dirname, 'data', 'products.json');
const localOffersPath = path.join(__dirname, 'data', 'offers.json');

app.use(express.json());
app.use(express.static(frontendDirectory));
app.get('/robots.txt', (_request, response) => response.sendFile(path.join(publicDirectory, 'robots.txt')));
app.get('/sitemap.xml', (_request, response) => response.sendFile(path.join(publicDirectory, 'sitemap.xml')));

async function getLocalProducts() { return JSON.parse(await fs.readFile(localProductsPath, 'utf8')); }
async function getLocalOffers() { return JSON.parse(await fs.readFile(localOffersPath, 'utf8')); }
async function saveRequest(type, requestData) {
  const requestPath = path.join(__dirname, 'data', `${type}-requests.json`);
  let requests = [];
  try { requests = JSON.parse(await fs.readFile(requestPath, 'utf8')); } catch (_error) { /* primeira solicitação */ }
  requests.push({ ...requestData, id: `local-${Date.now()}`, created_at: new Date().toISOString() });
  await fs.writeFile(requestPath, JSON.stringify(requests, null, 2));
}
function normalizeProduct(product) {
  const item = { ...product, id: product._id?.toString() || product.id };
  delete item._id; delete item.__v; delete item.createdAt; delete item.updatedAt;
  item.image = item.image || item.image_path || './assets/images/violao-oficina.svg';
  return item;
}
async function mongoProducts(filter = {}) {
  await connectMongo();
  return (await models.Product.find(filter).sort({ createdAt: -1 }).lean()).map(normalizeProduct);
}
function requireAdmin(request, response, next) {
  if (!process.env.ADMIN_TOKEN) return response.status(503).json({ error: 'ADMIN_TOKEN não configurado no servidor.' });
  if (request.get('x-admin-token') !== process.env.ADMIN_TOKEN) return response.status(401).json({ error: 'Não autorizado.' });
  return next();
}

app.get('/api/health', (_request, response) => response.json({ ok: true, database: process.env.MONGODB_URI ? 'mongodb-atlas-configured' : 'local-fallback' }));
app.get('/api/config', (_request, response) => response.json({ whatsappNumber: process.env.WHATSAPP_NUMBER || '' }));

app.get('/api/products', async (_request, response) => {
  try { return response.json(process.env.MONGODB_URI ? await mongoProducts({ is_active: true }) : await getLocalProducts()); }
  catch (error) { console.error('MongoDB indisponível, usando fallback local:', error.message); return response.json(await getLocalProducts()); }
});

app.get('/api/commercial/offers', async (_request, response) => {
  try {
    if (process.env.MONGODB_URI) { await connectMongo(); return response.json((await models.Offer.find({ is_active: true }).sort({ createdAt: -1 }).lean()).map((offer) => ({ ...offer, id: offer._id.toString() }))); }
    return response.json(await getLocalOffers());
  } catch (error) { console.error('Ofertas MongoDB indisponíveis:', error.message); return response.json(await getLocalOffers()); }
});

async function createRequest(Model, type, data) {
  if (process.env.MONGODB_URI) { await connectMongo(); await Model.create(data); } else await saveRequest(type, data);
}
app.post('/api/commercial/evaluation-requests', async (request, response) => {
  const { name, contact, instrument, message = '' } = request.body || {};
  if (!name || !contact || !instrument) return response.status(400).json({ error: 'Nome, contato e instrumento são obrigatórios.' });
  try { await createRequest(models.EvaluationRequest, 'evaluation', { name, contact, instrument, message }); return response.status(201).json({ ok: true }); }
  catch (error) { return response.status(500).json({ error: error.message }); }
});
app.post('/api/commercial/maintenance-requests', async (request, response) => {
  const { name, contact, instrument, preferred_date: preferredDate, message = '' } = request.body || {};
  if (!name || !contact || !instrument) return response.status(400).json({ error: 'Nome, contato e instrumento são obrigatórios.' });
  try { await createRequest(models.MaintenanceRequest, 'maintenance', { name, contact, instrument, preferred_date: preferredDate || '', message }); return response.status(201).json({ ok: true }); }
  catch (error) { return response.status(500).json({ error: error.message }); }
});

app.post('/api/admin/login', (request, response) => {
  if (!process.env.ADMIN_TOKEN) return response.status(503).json({ error: 'Configure ADMIN_TOKEN no arquivo .env.' });
  if (request.body?.token !== process.env.ADMIN_TOKEN) return response.status(401).json({ error: 'Token inválido.' });
  return response.json({ ok: true });
});
app.get('/api/admin/products', requireAdmin, async (_request, response) => {
  try { return response.json(process.env.MONGODB_URI ? await mongoProducts() : await getLocalProducts()); }
  catch (error) { return response.status(500).json({ error: error.message }); }
});
app.post('/api/admin/products', requireAdmin, async (request, response) => {
  const data = request.body || {};
  if (!data.name || !data.category) return response.status(400).json({ error: 'Nome e categoria são obrigatórios.' });
  try {
    if (process.env.MONGODB_URI) { await connectMongo(); return response.status(201).json(normalizeProduct(await models.Product.create(data))); }
    const products = await getLocalProducts(); const product = { id: `local-${Date.now()}`, ...data, price: data.price || 'Sob consulta', image: data.image_path || './assets/images/violao-oficina.svg' };
    await fs.writeFile(localProductsPath, JSON.stringify([...products, product], null, 2)); return response.status(201).json(product);
  } catch (error) { return response.status(500).json({ error: error.message }); }
});
app.put('/api/admin/products/:id', requireAdmin, async (request, response) => {
  try {
    if (process.env.MONGODB_URI) { await connectMongo(); const product = await models.Product.findByIdAndUpdate(request.params.id, request.body, { new: true, runValidators: true }).lean(); return response.json(normalizeProduct(product)); }
    const products = await getLocalProducts(); const updated = products.map((item) => item.id === request.params.id ? { ...item, ...request.body } : item); await fs.writeFile(localProductsPath, JSON.stringify(updated, null, 2)); return response.json(updated.find((item) => item.id === request.params.id));
  } catch (error) { return response.status(500).json({ error: error.message }); }
});
app.delete('/api/admin/products/:id', requireAdmin, async (request, response) => {
  try {
    if (process.env.MONGODB_URI) { await connectMongo(); await models.Product.findByIdAndUpdate(request.params.id, { is_active: false }); }
    else { const products = await getLocalProducts(); await fs.writeFile(localProductsPath, JSON.stringify(products.filter((item) => item.id !== request.params.id), null, 2)); }
    return response.status(204).end();
  } catch (error) { return response.status(500).json({ error: error.message }); }
});

app.use((_request, response) => response.sendFile(path.join(frontendDirectory, 'index.html')));
function startServer() { return app.listen(port, () => console.log(`Lucas Luthier MOC disponível em http://localhost:${port}`)); }
if (require.main === module) startServer();
module.exports = { app, startServer };
