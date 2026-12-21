'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { catalog, productHref, rupees, type StoreProduct } from '../features/store/catalog';

const quickLinks = [
  { label: 'Browse by category', href: '/categories' },
  { label: 'Shop All', href: '/shop' },
  { label: 'New Arrivals', href: '/shop?collection=new-arrivals' },
  { label: 'My Wishlist', href: '/wishlist' },
  { label: 'My Orders', href: '/account/orders' },
  { label: 'About Us', href: '/about' },
];

export function StoreSearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim().replace(/\s+/gu, ' ');
  const suggestions = useMemo(() => {
    const unique = new Set<string>();
    for (const product of products) {
      unique.add(product.name);
      for (const category of product.categories) unique.add(category.name);
    }
    return [...unique].filter(value => value.toLocaleLowerCase().includes(term.toLocaleLowerCase())).slice(0, 5);
  }, [products, term]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => input.current?.focus());
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = previous; };
  }, [open, onClose]);
  useEffect(() => {
    if (!open || term.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true); setFailed(false);
      void catalog.shop(new URLSearchParams({ search: term, page: '1', pageSize: '6' }), controller.signal)
        .then(result => { if (!controller.signal.aborted) setProducts(result.items.slice(0, 6)); })
        .catch(() => { if (!controller.signal.aborted) { setFailed(true); setProducts([]); } })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [open, term]);
  const navigate = (value = term) => {
    const normalized = value.trim().replace(/\s+/gu, ' ');
    if (!normalized) return;
    onClose();
    router.push(`/shop?search=${encodeURIComponent(normalized)}&page=1`);
  };
  if (!open || typeof document === 'undefined') return null;
  return createPortal(<div className="store-search-layer" role="presentation">
    <button className="store-search-backdrop md:bg-black/25 md:backdrop-blur-[2px]" type="button" aria-label="Close search" onClick={onClose} />
    <section className="store-search-panel md:border-b md:border-white/15 md:bg-[#141414]/40 md:shadow-[0_16px_48px_rgba(0,0,0,0.28)] md:backdrop-blur-2xl md:backdrop-saturate-150 md:supports-[backdrop-filter]:bg-[#141414]/42" role="dialog" aria-modal="true" aria-label="Search products">
      <div className="store-search-content">
        <form className="store-search-input-row md:border md:border-[#FFFFFF]/20 md:bg-white/10 md:backdrop-blur-md md:focus-within:border-[#D5BCA1]" role="search" onSubmit={event => { event.preventDefault(); navigate(); }}>
          <Search size={20} aria-hidden="true" />
          <label className="sr-only" htmlFor="store-live-search">Search for products</label>
          <input ref={input} id="store-live-search" type="text" value={query} onChange={event => { setQuery(event.target.value); setProducts([]); setLoading(event.target.value.trim().length >= 2); }} placeholder="Search for..." maxLength={80} autoComplete="off" />
          <button type="button" aria-label="Close search" onClick={onClose}><X size={20} /></button>
        </form>
        <div className="store-search-results">
          <div className="store-search-aside">
            {term.length >= 2 && <div><h2>Keyword suggestions</h2>{suggestions.length ? <div className="store-search-keywords">{suggestions.map(value => <button type="button" key={value} onClick={() => navigate(value)}><Search size={15} />{value}</button>)}</div> : !loading && !failed && <p className="store-search-muted">No matching keywords</p>}</div>}
            <div><h2 className="store-search-quicklinks-heading md:mb-3 md:text-xs md:font-semibold md:uppercase md:tracking-[0.18em] md:text-[#D5BCA1]">Quick links</h2><div className="store-search-quicklinks">{quickLinks.map(link => <Link className="md:py-2 md:font-medium md:leading-snug md:text-[17px] md:text-[#F4EFE6] md:hover:text-[#D5BCA1] lg:text-[18px]" key={link.href} href={link.href} onClick={onClose}><ArrowRight className="md:h-4 md:w-4" size={15}/>{link.label}</Link>)}</div></div>
          </div>
          {term.length >= 2 && <div className="store-search-products"><h2>Suggested products</h2>
            {loading ? <p className="store-search-muted" role="status">Searching…</p> : failed ? <p className="store-search-muted">Suggestions are unavailable. Try the full search.</p> : products.length ? <div className="store-search-product-grid">{products.map(product => <Link key={product.id} href={productHref(product)} onClick={onClose} className="store-search-product"><span className="store-search-thumb">{(product.primaryImage?.url ?? product.image?.url) && <img src={product.primaryImage?.url ?? product.image?.url} alt="" />}</span><span className="store-search-product-copy"><strong>{product.name}</strong><small>{product.categories[0]?.name ?? 'Home & Lifestyle'}</small><b>{product.minPricePaise !== null ? rupees(product.minPricePaise) : 'View piece'}</b></span></Link>)}</div> : <p className="store-search-muted">No products found for “{term}”.</p>}
            <button className="store-search-all btn-primary-gradient" type="button" onClick={() => navigate()}>See all products <ArrowRight size={17}/></button>
          </div>}
        </div>
      </div>
    </section>
  </div>, document.body);
}
