const tokenKey = 'lucas-luthier-admin-token';
const loginView = document.querySelector('#login-view');
const panelView = document.querySelector('#panel-view');
const loginForm = document.querySelector('#login-form');
const loginMessage = document.querySelector('#login-message');
const panelMessage = document.querySelector('#panel-message');
const productsTable = document.querySelector('#products-table');
const productForm = document.querySelector('#product-form');

let products = [];

function token() { return sessionStorage.getItem(tokenKey); }
function headers() { return { 'Content-Type': 'application/json', 'x-admin-token': token() }; }
function setMessage(element, message) { element.textContent = message; }

function showPanel() { loginView.classList.add('is-hidden'); panelView.classList.remove('is-hidden'); loadProducts(); }

async function loadProducts() {
  const response = await fetch('/api/admin/products', { headers: headers() });
  if (!response.ok) { setMessage(panelMessage, 'Não foi possível carregar os produtos.'); return; }
  products = await response.json();
  productsTable.innerHTML = products.map((product) => `
    <tr><td>${product.name}</td><td>${product.category}</td><td>${product.is_active === false ? 'Oculto' : 'Disponível'}</td>
    <td class="table-actions"><button type="button" data-edit="${product.id}">Editar</button><button class="delete" type="button" data-delete="${product.id}">Excluir</button></td></tr>
  `).join('');
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const value = document.querySelector('#admin-token').value;
  const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: value }) });
  if (!response.ok) { setMessage(loginMessage, 'Token inválido ou não configurado.'); return; }
  sessionStorage.setItem(tokenKey, value); showPanel();
});

productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const body = { name: document.querySelector('#product-name').value, category: document.querySelector('#product-category').value, price: document.querySelector('#product-price').value, description: document.querySelector('#product-description').value, image_path: document.querySelector('#product-image').value, is_active: document.querySelector('#product-active').checked, is_featured: document.querySelector('#product-featured').checked, is_sold: document.querySelector('#product-sold').checked, promo_label: document.querySelector('#product-promo').value };
  const productId = document.querySelector('#product-id').value;
  const response = await fetch(productId ? `/api/admin/products/${productId}` : '/api/admin/products', { method: productId ? 'PUT' : 'POST', headers: headers(), body: JSON.stringify(body) });
  if (!response.ok) { setMessage(panelMessage, 'Não foi possível salvar o produto.'); return; }
  setMessage(panelMessage, 'Produto salvo.'); productForm.reset(); document.querySelector('#product-id').value = ''; document.querySelector('#product-active').checked = true; loadProducts();
});

productsTable.addEventListener('click', async (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) {
    const product = products.find((item) => item.id === editId);
    if (!product) return;
    document.querySelector('#product-id').value = product.id; document.querySelector('#product-name').value = product.name; document.querySelector('#product-category').value = product.category; document.querySelector('#product-price').value = product.price || ''; document.querySelector('#product-description').value = product.description || ''; document.querySelector('#product-image').value = product.image_path || product.image || ''; document.querySelector('#product-active').checked = product.is_active !== false; document.querySelector('#product-featured').checked = product.is_featured === true; document.querySelector('#product-sold').checked = product.is_sold === true; document.querySelector('#product-promo').value = product.promo_label || '';
    setMessage(panelMessage, 'Edite os dados e salve o produto.');
  }
  if (deleteId && confirm('Ocultar este produto do catálogo?')) {
    await fetch(`/api/admin/products/${deleteId}`, { method: 'DELETE', headers: headers() }); loadProducts();
  }
});

document.querySelector('#clear-form').addEventListener('click', () => { productForm.reset(); document.querySelector('#product-id').value = ''; document.querySelector('#product-active').checked = true; });
document.querySelector('#logout-button').addEventListener('click', () => { sessionStorage.removeItem(tokenKey); window.location.reload(); });
if (token()) showPanel();
