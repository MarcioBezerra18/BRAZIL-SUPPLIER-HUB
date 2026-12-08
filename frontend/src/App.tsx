import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, CheckCircle2, ChevronDown, Coffee, Globe2, Heart, Leaf, MapPin, Menu, Package, Search, Send, SlidersHorizontal, Sparkles, Sprout, Waves, X } from 'lucide-react';
import { api } from './api';
import { translations } from './i18n';
import type { Copy, Language } from './i18n';
import type { Category, Company, Product, Rfq } from './types';

type Page = 'home' | 'catalog' | 'suppliers' | 'opportunities';
type Modal = { kind: 'register' } | { kind: 'quote'; product?: Product } | { kind: 'product'; product: Product } | { kind: 'opportunity'; rfq: Rfq } | null;
const categoryKeys: Exclude<Category, 'all'>[] = ['food', 'ingredients', 'crafts', 'beauty'];
const categoryIcons = { food: Coffee, ingredients: Sprout, crafts: Waves, beauty: Sparkles };
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const readPage = (): Page => {
  const hash = window.location.hash.slice(1);
  return ['catalog', 'suppliers', 'opportunities'].includes(hash) ? hash as Page : 'home';
};

function Brand({ compact = false }: { compact?: boolean }) {
  return <a className={`brand ${compact ? 'compact' : ''}`} href="#home" aria-label="Brazil Supplier Hub — Início">
    <span className="brand-symbol"><img src="/brand-original.png" alt="" /></span>
    <span className="brand-type"><strong>BRAZIL <span>SUPPLIER HUB</span></strong><small>Brazilian Suppliers. Global Opportunities.</small></span>
  </a>;
}

function ProductCard({ product, copy: t, saved, onSave, onOpen }: { product: Product; copy: Copy; saved: boolean; onSave: () => void; onOpen: () => void }) {
  return <article className="product-card">
    <div className={`product-image image-${product.category}`}>
      <button className="image-button" onClick={onOpen} aria-label={`${t.detail}: ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" onError={e => { e.currentTarget.style.visibility = 'hidden'; }} /></button>
      <span className="image-label">{t[product.category]}</span>
      <button className={`save-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? t.unsave : t.save} aria-pressed={saved} onClick={onSave}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
    </div>
    <div className="product-info">
      <div className="product-location"><MapPin size={13} />{product.company.city}, {product.company.state}<span>{t.demo}</span></div>
      <h3><button onClick={onOpen}>{product.name}</button></h3>
      <p className="product-company">{product.company.name}</p>
      <div className="product-bottom"><span>{t.minimum}<strong>{product.minimumOrder.toLocaleString()} {product.unit}</strong></span><button onClick={onOpen} aria-label={`${t.detail}: ${product.name}`}><ArrowUpRight size={21} /></button></div>
    </div>
  </article>;
}

function ModalFrame({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => Array.from(ref.current?.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex="0"]') || []).filter(el => !(el as HTMLButtonElement).disabled);
    focusable()[0]?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current();
      if (event.key !== 'Tab') return;
      const elements = focusable();
      const first = elements[0]; const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', handleKey); previous?.focus(); };
  }, []);
  return <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={ref}>
      <button className="modal-close icon-button" aria-label="Close / Fechar" onClick={onClose}><X size={22} /></button>
      <span className="eyebrow">BRAZIL SUPPLIER HUB</span><h2 id="modal-title">{title}</h2>{subtitle && <p className="modal-subtitle">{subtitle}</p>}{children}
    </div>
  </div>;
}

function SubmissionForm({ kind, product, copy: t, onClose }: { kind: 'register' | 'quote'; product?: Product; copy: Copy; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState('');
  const isQuote = kind === 'quote';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) || '').trim();
    try {
      const result = isQuote ? await api.createRfq({ title: value('title'), description: value('description'), category: value('category'), destination: value('destination'), quantity: Number(value('quantity')), unit: value('unit'), deadline: value('deadline'), companyName: value('companyName'), contactEmail: value('contactEmail'), supplierId: product?.company.id, productId: product?.id })
        : await api.register({ name: value('companyName'), description: value('description'), city: value('city'), state: value('state').toUpperCase(), category: value('category'), contactEmail: value('contactEmail') });
      setReceipt(result.id);
    } catch (e) { setError(e instanceof Error ? e.message : t.error); } finally { setBusy(false); }
  }
  return <ModalFrame title={receipt ? (isQuote ? t.rfqSuccess : t.registerSuccess) : (isQuote ? t.rfqTitle : t.registerTitle)} subtitle={receipt ? undefined : (isQuote ? t.rfqSubtitle : t.registerSubtitle)} onClose={onClose}>
    {receipt ? <div className="success-state"><CheckCircle2 size={48} /><span className="status-pill">{t.pending}</span><p>{isQuote ? t.rfqSuccessText : t.registerSuccessText}</p><div className="receipt">{t.protocol}<code>{receipt}</code></div><button className="button primary" onClick={onClose}>{t.done}<Check size={17} /></button></div> :
      <form className="submission-form" onSubmit={submit}>
        <p className="form-note">{t.pilotForm}</p>
        {product && <div className="selected-product"><Package size={18} /><span><strong>{product.name}</strong><small>{product.company.name}</small></span></div>}
        <div className="form-grid">
          <label>{t.company}<input name="companyName" required maxLength={160} autoComplete="organization" /></label>
          <label>{t.email}<input name="contactEmail" type="email" required maxLength={200} autoComplete="email" /></label>
          {isQuote && <label className="full">{t.title}<input name="title" required maxLength={160} defaultValue={product?.name || ''} /></label>}
          <label className={isQuote ? 'full' : ''}>{t.category}<select name="category" defaultValue={product?.category || 'food'}>{categoryKeys.map(key => <option key={key} value={key}>{t[key]}</option>)}</select></label>
          {!isQuote && <><label>{t.city}<input name="city" required maxLength={100} autoComplete="address-level2" /></label><label>{t.state}<select name="state" required defaultValue=""><option value="" disabled>UF</option>{['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => <option key={uf}>{uf}</option>)}</select></label></>}
          {isQuote && <><label>{t.quantity}<input name="quantity" type="number" min="0.001" max="999999999" step="0.001" required defaultValue={product?.minimumOrder} /></label><label>{t.unit}<select name="unit" defaultValue={product?.unit || 'kg'}><option>kg</option><option>t</option><option>L</option><option>un</option></select></label><label>{t.country}<input name="destination" required maxLength={100} autoComplete="country-name" /></label><label>{t.deadline}<input name="deadline" type="date" min={new Date(Date.now() + 86400000).toLocaleDateString('en-CA')} required /></label></>}
          <label className="full">{t.description}<textarea name="description" required minLength={20} maxLength={3000} rows={4} placeholder={isQuote ? t.rfqHint : ''} /></label>
        </div>
        {!isQuote && <p className="form-note">{t.registerNote}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button type="button" className="button secondary" onClick={onClose}>{t.cancel}</button><button className="button primary" disabled={busy}>{busy ? t.sending : isQuote ? t.send : t.register}<ArrowRight size={17} /></button></div>
      </form>}
  </ModalFrame>;
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => { const saved = localStorage.getItem('bsh-language'); return saved === 'en' || saved === 'es' ? saved : 'pt'; });
  const t = translations[language];
  const [page, setPage] = useState<Page>(readPage);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [rfqs, setRfqs] = useState<Rfq[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('all');
  const [state, setState] = useState('all');
  const [supplierId, setSupplierId] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, setSaved] = useState<string[]>(() => { try { const value: unknown = JSON.parse(localStorage.getItem('bsh-saved') || '[]'); return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []; } catch { return []; } });
  async function load() {
    setLoading(true); setLoadError(false);
    try { const [p, c, r] = await Promise.all([api.products(), api.companies(), api.rfqs()]); setProducts(p); setCompanies(c); setRfqs(r); }
    catch { setLoadError(true); } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  useEffect(() => { document.documentElement.lang = language === 'pt' ? 'pt-BR' : language; localStorage.setItem('bsh-language', language); }, [language]);
  useEffect(() => { localStorage.setItem('bsh-saved', JSON.stringify(saved)); }, [saved]);
  useEffect(() => {
    const update = () => { setPage(readPage()); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', update); return () => window.removeEventListener('hashchange', update);
  }, []);
  const navigate = (next: Page) => { if (readPage() === next) { setPage(next); window.scrollTo({ top: 0, behavior: 'smooth' }); } else window.location.hash = next; setMenuOpen(false); };
  const explore = (nextCategory: Category = 'all', nextQuery = '') => { setCategory(nextCategory); setQuery(nextQuery); setState('all'); setSupplierId(''); setOnlySaved(false); navigate('catalog'); };
  const toggleSaved = (id: string) => setSaved(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const filtered = useMemo(() => products.filter(p => (category === 'all' || p.category === category) && (state === 'all' || p.company.state === state) && (!supplierId || p.company.id === supplierId) && (!onlySaved || saved.includes(p.id)) && normalize(`${p.name} ${p.description} ${p.company.name} ${p.company.city}`).includes(normalize(query))), [products, category, state, supplierId, onlySaved, saved, query]);
  const search = (event: FormEvent) => { event.preventDefault(); explore('all', query); };
  const howItWorks = () => { navigate('home'); window.setTimeout(() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }), 50); };
  const productGrid = (items: Product[]) => <div className="product-grid">{items.map(product => <ProductCard key={product.id} product={product} copy={t} saved={saved.includes(product.id)} onSave={() => toggleSaved(product.id)} onOpen={() => setModal({ kind: 'product', product })} />)}</div>;
  const feedback = loading ? <div className="loading-state" role="status"><span className="loader" />{t.loading}</div> : loadError ? <div className="empty-state" role="alert"><Package size={32} /><h3>{t.error}</h3><p>{t.apiHelp}</p><button className="button secondary" onClick={() => void load()}>{t.retry}</button></div> : null;

  return <>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById("main-content")?.focus(); document.getElementById("main-content")?.scrollIntoView(); }}>{language === 'pt' ? 'Ir para o conteúdo' : language === 'es' ? 'Ir al contenido' : 'Skip to content'}</a>
    <div className="topbar"><span><span className="status-dot" />{t.demoNotice}</span><span className="topbar-tag">Brazilian roots. Global reach.</span></div>
    <header className="site-header"><div className="header-inner">
      <Brand />
      <nav className={menuOpen ? 'main-nav mobile-open' : 'main-nav'} aria-label="Principal">{(['home', 'catalog', 'suppliers', 'opportunities'] as Page[]).map(item => <a key={item} className={page === item ? 'active' : ''} href={`#${item}`} onClick={() => setMenuOpen(false)}>{t[item]}</a>)}</nav>
      <div className="header-actions"><label className="language-select"><Globe2 size={16} /><select value={language} aria-label="Idioma / Language" onChange={e => setLanguage(e.target.value as Language)}><option value="pt">PT</option><option value="en">EN</option><option value="es">ES</option></select><ChevronDown size={12} /></label><button className="header-save icon-button" aria-label={`${t.saved} (${saved.length})`} onClick={() => { setOnlySaved(true); setCategory('all'); setQuery(''); setState('all'); setSupplierId(''); navigate('catalog'); }}><Heart size={19} />{saved.length > 0 && <span>{saved.length}</span>}</button><button className="button primary header-join" onClick={() => setModal({ kind: 'register' })}>{t.join}<ArrowUpRight size={15} /></button><button className="mobile-toggle icon-button" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
    </div></header>

    <main id="main-content" tabIndex={-1}>
      {page === 'home' && <>
        <section className="hero shell">
          <div className="hero-copy"><span className="eyebrow"><span className="tiny-line" />{t.eyebrow}</span><h1>{t.hero1}<br />{t.hero2}<br /><em>{t.hero3.replace(/\.$/, '')}</em><span className="title-dot">.</span></h1><p>{t.intro}</p><form className="hero-search" onSubmit={search}><Search size={21} /><input aria-label={t.searchPlaceholder} placeholder={t.searchPlaceholder} value={query} onChange={e => setQuery(e.target.value)} /><button className="button primary" type="submit">{t.search}<ArrowRight size={17} /></button></form><div className="popular"><span>{t.popular}</span>{[[t.coffee, 'café'], [t.cocoa, 'cacau'], [t.nuts, 'castanha']].map(([label, term]) => <button key={term} onClick={() => explore('all', term)}>{label}<ArrowUpRight size={12} /></button>)}</div></div>
          <div className="hero-visual"><img className="hero-photo" src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=85" alt={t.forest} fetchPriority="high" /><div className="hero-shade" /><div className="origin-stamp"><Globe2 size={18} /><span>ORIGIN<br /><strong>BRAZIL</strong></span></div><div className="hero-image-caption"><span className="image-eyebrow">NATUREZA · IDENTIDADE · POSSIBILIDADES</span><h2>{t.origin}</h2><p>{t.originText}</p></div><div className="connection-card"><div className="connection-icon"><Globe2 size={25} /><span /></div><span><strong>{t.connection}</strong><small>{t.connectionText}</small></span><ArrowUpRight size={19} /></div><div className="image-index"><span>01</span><span className="index-line" /><span>BR</span></div></div>
        </section>

        <section className="categories-section shell"><div className="section-heading"><div><span className="eyebrow">{t.categoriesLabel}</span><h2>{t.categoriesTitle}</h2></div><button className="text-link" onClick={() => explore()}>{t.allCategories}<ArrowRight size={17} /></button></div><div className="category-grid">{categoryKeys.map(key => { const Icon = categoryIcons[key]; return <button className={`category-card ${key}`} key={key} onClick={() => explore(key)}><span className="category-icon"><Icon size={25} strokeWidth={1.5} /></span><span><strong>{t[key]}</strong><small>{t[`${key}Text`]}</small></span><ArrowUpRight size={17} /></button>; })}</div></section>

        <section className="featured-section"><div className="shell"><div className="section-heading"><div><span className="eyebrow">{t.curated}</span><h2>{t.featured}</h2><p>{t.featuredText}</p></div><button className="text-link" onClick={() => explore()}>{t.viewAll}<ArrowRight size={17} /></button></div>{feedback || productGrid(products.slice(0, 3))}</div></section>

        <section className="shell quote-section"><div className="quote-banner"><div className="orbital" aria-hidden="true"><Globe2 strokeWidth={.6} /></div><div><span className="eyebrow">{t.bridgeEyebrow}</span><h2>{t.bridgeTitle}</h2><p>{t.bridgeText}</p></div><button className="button yellow" onClick={() => setModal({ kind: 'quote' })}>{t.quote}<ArrowUpRight size={18} /></button></div></section>

        <section className="how-section shell" id="how-it-works"><div className="how-intro"><span className="eyebrow">{t.stepEyebrow}</span><h2>{t.stepTitle}</h2><button className="circle-link" onClick={() => explore()} aria-label={t.catalog}><ArrowDown size={22} /></button></div><div className="steps">{[1, 2, 3].map(n => <div className="step" key={n}><span>0{n}</span><div><h3>{t[`step${n}` as 'step1']}</h3><p>{t[`step${n}text` as 'step1text']}</p></div></div>)}</div></section>
        <section className="supplier-strip"><div className="shell"><div><Leaf size={24} /><span><strong>{t.supplierCta}</strong><small>{t.supplierCtaText}</small></span></div><button className="button secondary" onClick={() => setModal({ kind: 'register' })}>{t.join}<ArrowRight size={17} /></button></div></section>
      </>}

      {page === 'catalog' && <section className="shell listing-page"><div className="breadcrumb"><a href="#home">{t.home}</a><span>/</span>{t.catalog}</div><span className="eyebrow">BRAZILIAN SUPPLIERS. GLOBAL OPPORTUNITIES.</span><h1>{t.catalogTitle}</h1><p className="page-intro">{t.catalogIntro}</p><div className="catalog-toolbar"><div className="search-field"><Search size={19} /><input aria-label={t.searchPlaceholder} placeholder={t.searchPlaceholder} value={query} onChange={e => setQuery(e.target.value)} />{query && <button className="icon-button" onClick={() => setQuery('')} aria-label={t.clear}><X size={16} /></button>}</div><select aria-label={t.category} value={category} onChange={e => setCategory(e.target.value as Category)}><option value="all">{t.all}</option>{categoryKeys.map(key => <option key={key} value={key}>{t[key]}</option>)}</select><select aria-label={t.location} value={state} onChange={e => setState(e.target.value)}><option value="all">{t.location}</option>{Array.from(new Set(products.map(p => p.company.state))).sort().map(uf => <option key={uf}>{uf}</option>)}</select></div><div className="results-bar"><span><SlidersHorizontal size={15} />{filtered.length} {t.results}</span><label className="checkbox-label"><input type="checkbox" checked={onlySaved} onChange={e => setOnlySaved(e.target.checked)} />{t.onlySaved}</label></div>{supplierId && <button className="filter-chip" onClick={() => setSupplierId('')}>{companies.find(c => c.id === supplierId)?.name}<X size={14} /></button>}{language !== 'pt' && <p className="translation-note">{t.demoContent}</p>}{feedback || (filtered.length ? productGrid(filtered) : <div className="empty-state"><Search size={34} /><h3>{t.noResults}</h3><p>{t.noResultsText}</p><button className="button secondary" onClick={() => explore()}>{t.clear}</button></div>)}</section>}

      {page === 'suppliers' && <section className="shell listing-page"><div className="breadcrumb"><a href="#home">{t.home}</a><span>/</span>{t.suppliers}</div><span className="eyebrow">{t.curated}</span><h1>{t.suppliersTitle}</h1><p className="page-intro">{t.suppliersIntro}</p>{feedback || <div className="supplier-grid">{companies.map(company => <article className="supplier-card" key={company.id}><div className={`supplier-monogram ${company.category}`}>{company.name.split(' ').slice(0, 2).map(word => word[0]).join('')}</div><span className="demo-tag">{t.demo}</span><span className="eyebrow">{t[company.category]}</span><h2>{company.name}</h2><span className="muted location-line"><MapPin size={14} />{company.city}, {company.state}</span><p>{company.description}</p><button className="text-link" onClick={() => { explore(); setSupplierId(company.id); }}>{t.viewProducts}<ArrowUpRight size={17} /></button></article>)}</div>}</section>}

      {page === 'opportunities' && <section className="shell listing-page"><div className="breadcrumb"><a href="#home">{t.home}</a><span>/</span>{t.opportunities}</div><div className="opportunities-heading"><div><span className="eyebrow">{t.contact}</span><h1>{t.rfqsTitle}</h1><p className="page-intro">{t.rfqsIntro}</p></div><button className="button primary" onClick={() => setModal({ kind: 'quote' })}>{t.quote}<ArrowUpRight size={17} /></button></div>{feedback || <div className="opportunity-grid">{rfqs.map(rfq => <article className="rfq-card" key={rfq.id}><div className="rfq-top"><span className="category-pill">{t[rfq.category]}</span><span className="demo-tag">{t.demo}</span></div><h2>{rfq.title}</h2><dl><div><dt>{t.quantity}</dt><dd>{rfq.quantity.toLocaleString()} {rfq.unit}</dd></div><div><dt>{t.destination}</dt><dd>{rfq.destination}</dd></div><div><dt>{t.deadline}</dt><dd>{new Date(`${rfq.deadline}T12:00:00`).toLocaleDateString(language)}</dd></div></dl><button className="text-link" onClick={() => setModal({ kind: 'opportunity', rfq })}>{t.requestDetail}<ArrowUpRight size={17} /></button></article>)}</div>}</section>}
    </main>

    <footer><div className="shell footer-main"><div><Brand compact /><p>{t.footerText}</p></div><div className="footer-links"><span>{t.explore}</span><a href="#catalog">{t.catalog}</a><a href="#suppliers">{t.suppliers}</a><a href="#opportunities">{t.opportunities}</a></div><div className="footer-links"><span>Brazil Supplier Hub</span><button onClick={howItWorks}>{t.how}</button><button onClick={() => setModal({ kind: 'register' })}>{t.join}</button><button onClick={() => setModal({ kind: 'quote' })}>{t.quote}</button></div><div className="footer-note"><Globe2 size={24} /><p>{t.footerNote}</p></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} Brazil Supplier Hub</span><span>{t.footerDemo}</span><span className="made-in"><span />Made of Brazil.</span></div></footer>

    {modal?.kind === 'register' && <SubmissionForm kind="register" copy={t} onClose={() => setModal(null)} />}
    {modal?.kind === 'quote' && <SubmissionForm kind="quote" product={modal.product} copy={t} onClose={() => setModal(null)} />}
    {modal?.kind === 'product' && <ModalFrame title={modal.product.name} subtitle={`${modal.product.company.name} · ${modal.product.company.city}, ${modal.product.company.state}`} onClose={() => setModal(null)}><img className="detail-image" src={modal.product.image} alt={modal.product.name} /><p className="caption">{t.illustrative}</p><span className="category-pill">{t[modal.product.category]}</span><h3>{t.productAbout}</h3><p>{modal.product.description}</p><div className="detail-minimum"><Package size={20} />{t.minimum}<strong>{modal.product.minimumOrder.toLocaleString()} {modal.product.unit}</strong></div><h3>{t.companyAbout}</h3><p>{modal.product.company.description}</p><p className="form-note">{t.productUnavailable}</p><button className="button primary wide" onClick={() => setModal({ kind: 'quote', product: modal.product })}>{t.quote}<Send size={17} /></button></ModalFrame>}
    {modal?.kind === 'opportunity' && <ModalFrame title={modal.rfq.title} subtitle={t.demoNotice} onClose={() => setModal(null)}><span className="category-pill">{t[modal.rfq.category]}</span><dl className="opportunity-detail"><div><dt>{t.quantity}</dt><dd>{modal.rfq.quantity.toLocaleString()} {modal.rfq.unit}</dd></div><div><dt>{t.destination}</dt><dd>{modal.rfq.destination}</dd></div><div><dt>{t.deadline}</dt><dd>{new Date(`${modal.rfq.deadline}T12:00:00`).toLocaleDateString(language)}</dd></div></dl><p className="form-note">{t.demoNotice}</p><button className="button primary" onClick={() => setModal({ kind: 'quote' })}>{t.quote}<ArrowRight size={17} /></button></ModalFrame>}
  </>;
}
