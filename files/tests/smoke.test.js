const test = require('node:test');
const assert = require('node:assert/strict');
const { app } = require('../server');

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => server.close());

test('health endpoint reports local fallback or MongoDB Atlas', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.ok(['local-fallback', 'mongodb-atlas-configured'].includes(body.database));
});

test('products endpoint returns a catalog array', async () => {
  const response = await fetch(`${baseUrl}/api/products`);
  assert.equal(response.status, 200);
  const products = await response.json();
  assert.ok(Array.isArray(products));
  assert.ok(products.length > 0);
  assert.ok(products[0].name);
});

test('admin endpoints reject requests without authorization', async () => {
  const response = await fetch(`${baseUrl}/api/admin/products`);
  assert.ok([401, 503].includes(response.status));
});

test('React production entry is served', async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /id="root"/);
});
