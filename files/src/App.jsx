import { useEffect, useMemo, useState } from 'react';
import violao from '../assets/images/violao-oficina.svg';
import guitarra from '../assets/images/guitarra-classica.svg';
import baixo from '../assets/images/baixo-vintage.svg';
import ukulele from '../assets/images/ukulele-artesanal.svg';
import productViolao from '../assets/images/product-violao.jpg';
import productGuitarra from '../assets/images/product-guitarra.jpg';
import productBaixo from '../assets/images/product-baixo.jpg';
import productUkulele from '../assets/images/product-ukulele.jpg';
import logo from '../assets/images/logo-lucas-luthier.png';
import serviceRepair from '../assets/images/service-repair.svg';
import serviceSetup from '../assets/images/service-setup.svg';
import serviceCleaning from '../assets/images/service-cleaning.svg';
import serviceTrade from '../assets/images/service-trade.svg';
import instrumentWoodwinds from '../assets/images/instrument-woodwinds.svg';
import instrumentBrass from '../assets/images/instrument-brass.svg';
import instrumentStrings from '../assets/images/instrument-strings.svg';

const fallbackProducts = [
  { id: 'violao-oficina', name: 'Violão de oficina', category: 'Violões', price: 'Sob consulta', description: 'Instrumento selecionado e preparado com atenção aos detalhes de tocabilidade.', image: violao },
  { id: 'guitarra-classica', name: 'Guitarra clássica', category: 'Guitarras', price: 'Sob consulta', description: 'Uma opção versátil para quem procura personalidade e conforto ao tocar.', image: guitarra },
  { id: 'baixo-vintage', name: 'Baixo vintage', category: 'Baixos', price: 'Sob consulta', description: 'Construção robusta e timbre marcante para acompanhar diferentes estilos.', image: baixo },
  { id: 'ukulele-artesanal', name: 'Ukulele artesanal', category: 'Outros', price: 'Sob consulta', description: 'Peça compacta, leve e expressiva para levar a música com você.', image: ukulele }
];

const bundledProductImages = new Map([
  ['assets/images/violao-oficina.svg', violao],
  ['assets/images/guitarra-classica.svg', guitarra],
  ['assets/images/baixo-vintage.svg', baixo],
  ['assets/images/ukulele-artesanal.svg', ukulele]
]);
const namedProductImages = new Map([
  ['violao-oficina', productViolao],
  ['guitarra-classica', productGuitarra],
  ['baixo-vintage', productBaixo],
  ['ukulele-artesanal', productUkulele]
]);
const productSlug = (product) => String(product?.id || product?.name || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-');
const resolveProductImage = (image, product) => {
  const namedImage = namedProductImages.get(productSlug(product));
  if (namedImage) return namedImage;
  if (!image) return violao;
  const imagePath = image.replace(/\\/g, '/').replace(/^\.?\//, '');
  return bundledProductImages.get(imagePath) || image;
};

const api = async (url, options) => { const response = await fetch(url, options); if (!response.ok) throw new Error('Não foi possível concluir a solicitação.'); return response.status === 204 ? null : response.json(); };

function ProductModal({ product, onClose }) { if (!product) return null; return <div className="modal-backdrop" onClick={onClose}><div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose} aria-label="Fechar">×</button><img src={resolveProductImage(product.image || product.image_path, product)} alt={product.name} /><div className="modal-content"><span className="eyebrow">{product.category}</span><h2>{product.name}</h2><p>{product.description}</p><strong>{product.is_sold ? 'Vendido' : product.price}</strong></div></div></div>; }

function RequestForm({ type, title }) { const [message, setMessage] = useState(''); const submit = async (event) => { event.preventDefault(); const body = Object.fromEntries(new FormData(event.currentTarget)); try { await api(`/api/commercial/${type}-requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); setMessage('Solicitação enviada. Entraremos em contato.'); event.currentTarget.reset(); } catch (error) { setMessage(error.message); } }; return <form className="request-form" onSubmit={submit}><h3>{title}</h3><label>Nome<input name="name" required /></label><label>Contato<input name="contact" required placeholder="WhatsApp ou e-mail" /></label><label>Instrumento<input name="instrument" required /></label>{type === 'maintenance' && <label>Data preferida<input name="preferred_date" type="date" /></label>}<label>Mensagem<textarea name="message" rows="3" /></label><button type="submit">Enviar solicitação</button><p className="form-feedback">{message}</p></form>; }

function CatalogPage({ products, selected, setSelected, query, setQuery, category, setCategory }) {
  const categories = useMemo(() => [...new Set(products.map((product) => product.category))], [products]);
  const filtered = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()) && (category === 'all' || product.category === category));
  return <section className="section page-panel catalog-section"><div className="container"><div className="section-heading"><div><p className="eyebrow">Seleção Lucas Luthier</p><h2>Instrumentos com história.</h2></div><p>Peças escolhidas, revisadas e prontas para acompanhar sua próxima fase musical.</p></div><div className="catalog-toolbar"><input type="search" placeholder="Buscar instrumento..." value={query} onChange={(event) => setQuery(event.target.value)} /><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">Todas as categorias</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div><div className="catalog-grid">{filtered.map((product) => <article className="product-card" key={product.id}><img src={resolveProductImage(product.image || product.image_path, product)} alt={product.name} loading="lazy" width="800" height="600" /><div><span className="eyebrow">{product.category}</span><h3>{product.name}</h3>{product.promo_label && <span className="promo-label">{product.promo_label}</span>}<p className="price">{product.is_sold ? 'Vendido' : product.price}</p><button className="text-button" onClick={() => setSelected(product)}>Ver detalhes <span>↗</span></button></div></article>)}</div></div></section>;
}

function ServicesPage() {
  const services = [
    ['Soldas e Desamassamento', 'Recuperação estrutural e remoção de amassados com precisão, preservando o alinhamento e a sonoridade do instrumento.', serviceRepair],
    ['Regulagem e Revisão', 'Ajustes finos, revisão completa e restauração para garantir resposta uniforme, vedação correta e tocabilidade.', serviceSetup],
    ['Limpeza e Lubrificação', 'Higienização interna e externa e lubrificação adequada para suavidade e durabilidade em pistos, rotores e chaves.', serviceCleaning],
    ['Compra, Venda e Troca', 'Negociação transparente de instrumentos, trocas facilitadas, acessórios e avaliação justa para você evoluir.', serviceTrade]
  ];

  return <>
    <section className="section page-panel muted">
      <div className="container">
        <div className="section-heading">
          <div><p className="eyebrow">Cuidado especializado</p><h2>Soluções completas em luthieria</h2></div>
          <p>Cuidado mecânico, acústico e estético para manter seu instrumento sempre pronto para tocar.</p>
        </div>
        <div className="cards service-grid">
          {services.map(([title, description, image], index) => <article className="card service-card" key={title}>
            <img className="service-image" src={image} alt="" loading="lazy" width="640" height="360" />
            <div className="service-card-content">
              <span className="card-number">{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </article>)}
        </div>
        <div className="service-cta">
          <a className="button b-wpp" href="https://wa.me/5538998710209?text=Ol%C3%A1%21%20Gostaria%20de%20solicitar%20um%20or%C3%A7amento%20de%20luthieria." target="_blank" rel="noopener noreferrer">Solicitar orçamento pelo WhatsApp</a>
        </div>
      </div>
    </section>
    <section className="trade-section">
      <div className="container">
        <div className="trade">
          <div><h2>Quer dar o seu instrumento na troca?</h2><p>Avaliamos seu instrumento usado na negociação de um novo ou revisado. Envie fotos e detalhes pelo WhatsApp para uma avaliação inicial.</p></div>
          <a className="button b-gold" href="https://wa.me/5538998710209?text=Ol%C3%A1%21%20Quero%20avaliar%20meu%20instrumento%20para%20troca." target="_blank" rel="noopener noreferrer">Avaliar meu instrumento</a>
        </div>
      </div>
    </section>
    <section className="section alt-section">
      <div className="container">
        <div className="section-heading">
          <div><p className="eyebrow">Atendimento técnico</p><h2>Especialistas em sopros e cordas</h2></div>
          <p>Atendimento especializado para diferentes famílias de instrumentos.</p>
        </div>
        <div className="instrument-grid">
          <article className="box"><img className="instrument-image" src={instrumentWoodwinds} alt="" loading="lazy" width="640" height="360" /><h3>Madeiras</h3><ul><li>Saxofones (Soprano, Alto, Tenor e Barítono)</li><li>Clarinetes</li><li>Flautas</li><li>Oboés e Fagotes</li></ul></article>
          <article className="box"><img className="instrument-image" src={instrumentBrass} alt="" loading="lazy" width="640" height="360" /><h3>Metais (Pistos e Rotores)</h3><ul><li>Trompetes e Trompas</li><li>Trombones, Bombardinos e Tubas</li><li>Instrumentos de rotores e pistos</li></ul></article>
          <article className="box"><img className="instrument-image" src={instrumentStrings} alt="" loading="lazy" width="640" height="360" /><h3>Cordas</h3><ul><li>Manutenção, ajustes e cuidados especializados em instrumentos de corda</li></ul></article>
        </div>
      </div>
    </section>
  </>;
}

function CommercialPage({ offers }) {
  const [openForm, setOpenForm] = useState(null);

  return <>
    <section className="section page-panel contact-section">
    <div className="container">
      <div className="section-heading">
        <div><p className="eyebrow">Vamos conversar</p><h2>Encontre o próximo passo para o seu instrumento.</h2></div>
        <p>Conte um pouco sobre o que você precisa. A gente responde com cuidado.</p>
      </div>
      <div className="commercial-grid">
        {offers.map((offer) => {
          const formType = offer.id === 'manutencao' ? 'maintenance' : 'evaluation';
          const buttonLabel = formType === 'maintenance' ? 'Agendar manutenção' : 'Avaliar instrumento';

          return <article className="card commercial-action-card" key={offer.id}>
            <div className="commercial-card-top">
              <span className="commercial-card-icon" aria-hidden="true">
                {formType === 'maintenance'
                  ? <svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h2M14 13h2M8 17h2" /></svg>
                  : <svg viewBox="0 0 24 24" fill="none"><path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5v5h5M9 13h6M9 17h6" /></svg>}
              </span>
              <span className="commercial-card-label">{offer.label}</span>
            </div>
            <h3>{offer.title}</h3>
            <p>{offer.description}</p>
            <button type="button" onClick={() => setOpenForm(formType)}>{buttonLabel}<span aria-hidden="true">→</span></button>
          </article>;
        })}
      </div>
      {openForm && <div className="commercial-form-backdrop" role="presentation" onClick={() => setOpenForm(null)}>
        <div className="commercial-form-panel" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
          <button className="commercial-form-close" type="button" onClick={() => setOpenForm(null)} aria-label="Fechar formulário">×</button>
          {openForm === 'evaluation'
            ? <RequestForm type="evaluation" title="Avaliar instrumento usado" />
            : <RequestForm type="maintenance" title="Agendar manutenção" />}
        </div>
      </div>}
    </div>
    </section>
    <section className="section social-section">
      <div className="container">
        <div className="social-card">
          <p className="eyebrow">Novidades e instrumentos</p>
          <h2>Acompanhe no Instagram</h2>
          <p>Veja os instrumentos disponíveis, os trabalhos de luthieria e as novidades da loja em @lucasluthiermoc. Para ofertas em primeira mão, entre também no grupo VIP do WhatsApp.</p>
          <div className="social-actions">
            <a className="button b-ig" href="https://www.instagram.com/lucasluthiermoc/" target="_blank" rel="noopener noreferrer">Seguir @lucasluthiermoc</a>
            <a className="button b-line" href="https://chat.whatsapp.com/LtKIo7dRwKU6pgrYl4Tp6S" target="_blank" rel="noopener noreferrer">Entrar no grupo VIP</a>
          </div>
        </div>
      </div>
    </section>
    <section className="section alt-section">
      <div className="container">
        <div className="section-heading">
          <div><p className="eyebrow">Venha nos visitar</p><h2>Onde estamos</h2></div>
          <p>Visite a Loja e Luthieria Lucas Luthier MOC em Montes Claros - MG.</p>
        </div>
        <div className="location-grid">
          <article className="card location-card">
            <h3>Endereço</h3>
            <p><strong>Loja e Luthieria LUCAS LUTHIER MOC</strong><br />Av. Geraldo Athayde, 1460 - Alto São João<br />Montes Claros - MG, CEP: 39401-221</p>
            <h3>Telefones</h3>
            <p>WhatsApp: (38) 99871-0209<br />Telefone fixo: (38) 2200-7120</p>
          </article>
          <article className="card location-actions">
            <a className="button b-gold" href="https://www.google.com/maps/search/?api=1&query=Av.+Geraldo+Athayde,+1460+-+Alto+S%C3%A3o+Jo%C3%A3o,+Montes+Claros+-+MG,+39401-221" target="_blank" rel="noopener noreferrer">Traçar rota no Google Maps</a>
            <a className="button b-wpp" href="https://wa.me/5538998710209?text=Ol%C3%A1%21%20Vim%20pela%20p%C3%A1gina%20da%20Lucas%20Luthier%20MOC." target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>
          </article>
        </div>
      </div>
    </section>
    <section className="section final-section">
      <div className="container">
        <h2>Precisa de manutenção, troca ou um novo instrumento?</h2>
        <p>Fale diretamente com a Lucas Luthier MOC pelo WhatsApp, entre no nosso grupo de vendas ou acompanhe nosso trabalho no Instagram.</p>
        <div className="social-actions">
          <a className="button b-wpp" href="https://wa.me/5538998710209?text=Ol%C3%A1%20Lucas%20Luthier%20MOC%21%20Gostaria%20de%20falar%20sobre%20um%20instrumento." target="_blank" rel="noopener noreferrer">WhatsApp: (38) 99871-0209</a>
          <a className="button b-ig" href="https://www.instagram.com/lucasluthiermoc/" target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
      </div>
    </section>
  </>;
}

function PublicSite() {
  const [products, setProducts] = useState(fallbackProducts);
  const [offers, setOffers] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(() => window.location.hash.slice(1) || 'inicio');

  useEffect(() => {
    api('/api/products').then((items) => items?.length && setProducts(items)).catch(() => {});
    api('/api/commercial/offers').then(setOffers).catch(() => {});
  }, []);

  useEffect(() => {
    const readHash = () => setPage(window.location.hash.slice(1) || 'inicio');
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setSelected(null); }, [page]);

  const navigate = (hash) => () => { window.location.hash = hash; };

  return <>
    <header className="site-header"><div className="container header-content"><a className="brand" href="#inicio" onClick={navigate('inicio')}><img src={logo} alt="Lucas Luthier" /></a><nav aria-label="Navegação principal"><a className={page === 'inicio' ? 'active' : ''} href="#inicio">Início</a><a className={page === 'catalogo' ? 'active' : ''} href="#catalogo">Catálogo</a><a className={page === 'servicos' ? 'active' : ''} href="#servicos">Serviços</a><a className={page === 'comercial' ? 'active' : ''} href="#comercial">Atendimento</a></nav><a className="header-cta" href="#comercial" onClick={navigate('comercial')}>Agende seu horário</a></div></header>
    <main>
      {page === 'inicio' && <>
        <section className="hero"><div className="hero-art" aria-hidden="true"><img src={violao} alt="" /></div><div className="container hero-content">
          <span className="eyebrow">Loja de Instrumentos &amp; Luthieria Especializada</span>
          <h1>O som perfeito do seu instrumento começa nas mãos de quem entende.</h1>
          <p className="hero-lead">Especialistas em sopros e cordas em Montes Claros. Realizamos compra, venda, troca, acessórios e manutenção completa com precisão técnica.</p>
          <div className="hero-actions">
            <a className="button b-wpp" href="https://wa.me/5538998710209?text=Ol%C3%A1%21%20Gostaria%20de%20agendar%20uma%20avalia%C3%A7%C3%A3o%20na%20Lucas%20Luthier%20MOC." target="_blank" rel="noopener noreferrer">Agendar avaliação</a>
            <a className="button b-ig" href="https://www.instagram.com/lucasluthiermoc/" target="_blank" rel="noopener noreferrer">Ver instrumentos no Instagram</a>
            <a className="button button-ghost" href="#servicos" onClick={navigate('servicos')}>Conheça os serviços</a>
          </div>
          <p className="hero-note">Atendimento dedicado a músicos, estudantes, bandas, igrejas e conservatórios.</p>
        </div></section>
        <section className="benefit-strip">
          <div className="container"><ul>
            <li><b aria-hidden="true">✓</b> Revisão e regulagem especializada</li>
            <li><b aria-hidden="true">✓</b> Compra, venda e troca</li>
            <li><b aria-hidden="true">✓</b> Sopros e cordas</li>
            <li><b aria-hidden="true">✓</b> Atendimento próximo e transparente</li>
          </ul></div>
        </section>
      </>}
      {page === 'catalogo' && <CatalogPage products={products} selected={selected} setSelected={setSelected} query={query} setQuery={setQuery} category={category} setCategory={setCategory} />}
      {page === 'servicos' && <ServicesPage />}
      {page === 'comercial' && <CommercialPage offers={offers} />}
    </main>
    <footer className="site-footer"><div className="container">
      <div className="footer-brand"><img src={logo} alt="Lucas Luthier" /><span>Av. Geraldo Athayde, 1460 - Alto São João, Montes Claros - MG</span></div>
      <span className="footer-psalm">Salmos 23</span>
      <span>© {new Date().getFullYear()} Loja e Luthieria Lucas Luthier MOC. Todos os direitos reservados.</span>
    </div></footer>
    <ProductModal product={selected} onClose={() => setSelected(null)} />
  </>;
}
function AdminPanel() { return <main className="admin-shell"><section className="admin-card"><p className="eyebrow">Lucas Luthier MOC</p><h1>Painel administrativo</h1><p>Acesse o painel pelo endereço <strong>/admin</strong>.</p></section></main>; }
export default function App() { return window.location.pathname.startsWith('/admin') ? <AdminPanel /> : <PublicSite />; }
