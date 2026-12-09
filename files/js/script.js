const currentYear = document.querySelector('#current-year');

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

const fallbackProducts = [
  {
    id: 'violao-oficina',
    name: 'Violão de oficina',
    category: 'Violões',
    price: 'Sob consulta',
    description: 'Instrumento selecionado e preparado com atenção aos detalhes de tocabilidade.',
    image: './assets/images/violao-oficina.svg'
  },
  {
    id: 'guitarra-classica',
    name: 'Guitarra clássica',
    category: 'Guitarras',
    price: 'Sob consulta',
    description: 'Uma opção versátil para quem procura personalidade e conforto ao tocar.',
    image: './assets/images/guitarra-classica.svg'
  },
  {
    id: 'baixo-vintage',
    name: 'Baixo vintage',
    category: 'Baixos',
    price: 'Sob consulta',
    description: 'Construção robusta e timbre marcante para acompanhar diferentes estilos.',
    image: './assets/images/baixo-vintage.svg'
  },
  {
    id: 'ukulele-artesanal',
    name: 'Ukulele artesanal',
    category: 'Outros',
    price: 'Sob consulta',
    description: 'Peça compacta, leve e expressiva para levar a música com você.',
    image: './assets/images/ukulele-artesanal.svg'
  }
];

let products = [...fallbackProducts];
let whatsappNumber = '';

const productGrid = document.querySelector('#product-grid');
const searchInput = document.querySelector('#product-search');
const categoryFilter = document.querySelector('#category-filter');
const emptyResults = document.querySelector('#empty-results');
const productDialog = document.querySelector('#product-dialog');
const dialogContent = document.querySelector('#dialog-content');
const dialogClose = document.querySelector('#dialog-close');
const commercialOffers = document.querySelector('#commercial-offers');

const categories = [...new Set(products.map((product) => product.category))];
categories.forEach((category) => {
  const option = document.createElement('option');
  option.value = category;
  option.textContent = category;
  categoryFilter.append(option);
});

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const filteredProducts = products.filter((product) => {
    const matchesQuery = `${product.name} ${product.category}`.toLowerCase().includes(query);
    const matchesCategory = category === 'all' || product.category === category;
    return matchesQuery && matchesCategory;
  });

  productGrid.innerHTML = filteredProducts.map((product, index) => `
    <article class="product-card" style="animation-delay: ${index * 45}ms">
      <img class="product-card__image" src="${product.image}" alt="${product.name}" width="800" height="600" loading="lazy" decoding="async" />
      <div class="product-card__body">
        <p class="product-card__category">${product.category}</p>
        <h3>${product.name}</h3>
        <p class="product-card__price">${product.is_sold ? 'Vendido' : product.price}</p>
        ${product.promo_label ? `<span class="promo-label">${product.promo_label}</span>` : ''}
        <div class="product-card__actions">
          <button class="text-button" type="button" data-product-id="${product.id}">Ver detalhes</button>
          ${product.is_sold || !whatsappNumber ? '' : `<a class="text-button" target="_blank" rel="noreferrer" href="https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Olá! Tenho interesse em ${product.name}.`)}">WhatsApp</a>`}
        </div>
      </div>
    </article>
  `).join('');

  emptyResults.classList.toggle('is-hidden', filteredProducts.length > 0);
}

async function loadCommercialOffers() {
  try {
    const response = await fetch('/api/commercial/offers');
    const offers = await response.json();
    commercialOffers.innerHTML = offers.map((offer) => `<article class="commercial-card"><p class="product-card__category">${offer.label || 'Atendimento'}</p><h3>${offer.title}</h3><p>${offer.description}</p></article>`).join('');
  } catch (_error) {
    commercialOffers.innerHTML = '<p>Atendimentos comerciais disponíveis por contato.</p>';
  }
}

async function loadPublicConfig() {
  try {
    const response = await fetch('/api/config');
    const config = await response.json();
    whatsappNumber = config.whatsappNumber || '';
    renderProducts();
  } catch (_error) { /* configuração opcional */ }
}

document.querySelectorAll('.request-form').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const type = form.dataset.requestType;
    const feedback = form.querySelector('.form-feedback');
    const response = await fetch(`/api/commercial/${type}-requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    feedback.textContent = response.ok ? 'Solicitação enviada. Entraremos em contato.' : 'Não foi possível enviar agora. Tente novamente.';
    if (response.ok) form.reset();
  });
});

async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('API indisponível');
    const apiProducts = await response.json();
    if (Array.isArray(apiProducts) && apiProducts.length > 0) products = apiProducts;
  } catch (_error) {
    products = [...fallbackProducts];
  }
  renderProducts();
}

function openProduct(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  dialogContent.innerHTML = `
    <div class="dialog-product">
      <img class="dialog-product__image" src="${product.image}" alt="${product.name}" width="800" height="600" decoding="async" />
      <div class="dialog-product__body">
        <p class="product-card__category">${product.category}</p>
        <h2 id="dialog-title">${product.name}</h2>
        <p>${product.description}</p>
        <strong>${product.price}</strong>
        <br />
        <button class="share-button" type="button" data-share-id="${product.id}">Compartilhar</button>
      </div>
    </div>
  `;
  productDialog.showModal();
}

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-product-id]');
  if (button) openProduct(button.dataset.productId);
});

productDialog.addEventListener('click', (event) => {
  if (event.target === productDialog || event.target.closest('#dialog-close')) productDialog.close();
  const shareButton = event.target.closest('[data-share-id]');
  if (!shareButton) return;

  const product = products.find((item) => item.id === shareButton.dataset.shareId);
  const shareData = { title: product.name, text: `Confira ${product.name} na Lucas Luthier MOC.` };
  if (navigator.share) navigator.share(shareData);
  else navigator.clipboard?.writeText(window.location.href).then(() => { shareButton.textContent = 'Link copiado'; });
});

dialogClose.addEventListener('click', () => productDialog.close());
searchInput.addEventListener('input', renderProducts);
categoryFilter.addEventListener('change', renderProducts);
loadProducts();
loadCommercialOffers();
loadPublicConfig();
