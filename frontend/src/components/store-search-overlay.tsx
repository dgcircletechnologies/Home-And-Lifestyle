'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Check,
  Loader2,
  Package,
  Search,
  ShoppingCart,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../features/cart/cart-provider';
import { catalog, productHref, rupees, type StoreProduct } from '../features/store/catalog';

const defaultKeywords = ['Ceramic Vase', 'Table Lamp', 'Lounge Chair', 'Dinner Set', 'Floor Cushion'];

export function StoreSearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const cart = useCart();
  const [query, setQuery] = useState('');
  const [featuredProducts, setFeaturedProducts] = useState<StoreProduct[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const term = query.trim().replace(/\s+/gu, ' ');

  const suggestions = useMemo(() => {
    if (term.length < 2) return defaultKeywords;
    const unique = new Set<string>();
    for (const product of products) {
      unique.add(product.name);
      for (const category of product.categories) unique.add(category.name);
    }
    const matched = [...unique]
      .filter(value => value.toLocaleLowerCase().includes(term.toLocaleLowerCase()))
      .slice(0, 5);
    return matched.length ? matched : defaultKeywords.slice(0, 5);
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
    if (!open || featuredProducts.length > 0) return;
    let active = true;
    void catalog.home()
      .then(data => {
        if (!active) return;
        const picks = (data.featured?.length ? data.featured : data.latest ?? []).slice(0, 2);
        setFeaturedProducts(picks);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [open, featuredProducts.length]);

  useEffect(() => {
    if (!open || term.length < 2) return;
    const controller = new AbortController();
    const reqId = ++requestIdRef.current;
    const timer = window.setTimeout(() => {
      setLoading(true); setFailed(false);
      void catalog.shop(new URLSearchParams({ search: term, page: '1', pageSize: '4' }), controller.signal)
        .then(result => {
          if (!controller.signal.aborted && reqId === requestIdRef.current) {
            setProducts(result.items.slice(0, 4));
          }
        })
        .catch(() => {
          if (!controller.signal.aborted && reqId === requestIdRef.current) {
            setFailed(true);
            setProducts([]);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted && reqId === requestIdRef.current) {
            setLoading(false);
          }
        });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [open, term]);

  const navigate = (value = term) => {
    const normalized = value.trim().replace(/\s+/gu, ' ');
    onClose();
    router.push(normalized ? `/shop?search=${encodeURIComponent(normalized)}&page=1` : '/shop');
  };

  const handleAddToCart = async (product: StoreProduct) => {
    if (addingId === product.id) return;
    setAddingId(product.id);
    try {
      let variant = product.variants?.find(v => v.available && v.stockQuantity > 0) ?? product.variants?.[0];
      if (!variant) {
        const detail = await catalog.product(product.slug);
        variant = detail.variants?.find(v => v.available && v.stockQuantity > 0) ?? detail.variants?.[0];
      }
      if (!variant) {
        onClose();
        router.push(productHref(product));
        return;
      }
      await cart.add(variant.id, 1);
      setAddedId(product.id);
      window.setTimeout(() => setAddedId(curr => (curr === product.id ? null : curr)), 1600);
    } catch {
      onClose();
      router.push(productHref(product));
    } finally {
      setAddingId(curr => (curr === product.id ? null : curr));
    }
  };

  if (!open || typeof document === 'undefined') return null;

  const displayedProducts = (term.length >= 2 ? products : featuredProducts).slice(0, 2);
  const seeAllHref = term.length >= 2 ? `/shop?search=${encodeURIComponent(term)}&page=1` : '/shop';

  return createPortal(
    <div className="store-search-layer fixed inset-0 z-[80] md:z-50 flex items-start justify-center pointer-events-none" role="presentation">
      <button
        className="store-search-backdrop fixed inset-0 w-full h-full border-0 bg-[#25221F]/22 backdrop-blur-[6px] pointer-events-auto cursor-default"
        type="button"
        aria-label="Close search"
        onClick={onClose}
      />
      <div className="relative z-10 w-full h-full md:h-auto md:w-[92vw] md:max-w-[960px] md:mt-20 md:mx-auto pointer-events-auto">
        <button
          type="button"
          aria-label="Close search"
          onClick={onClose}
          className="store-search-close absolute z-20 top-[22px] right-4 md:-top-13 md:right-0 min-[1120px]:!top-1 min-[1120px]:right-auto min-[1120px]:left-[calc(100%+12px)] w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#FAF6F1] md:bg-[#FAF6F1]/95 md:backdrop-blur-md border border-[#E5D6C4] md:hover:border-[#D5BCA1] text-[#25221F] shadow-md md:shadow-[0_8px_24px_rgba(37,34,31,0.16)] hover:bg-[#EFE5D8] md:hover:bg-white md:hover:scale-105 md:active:scale-95 inline-flex items-center justify-center transition-colors md:!transition-all md:!duration-200 group cursor-pointer"
        >
          <X className="w-5 h-5 md:stroke-[1.75] md:group-hover:rotate-90 md:transition-transform md:duration-200" aria-hidden="true" />
        </button>
      <section
        className="store-search-panel relative flex flex-col w-full h-full md:h-[min(576px,80dvh)] md:rounded-[28px] bg-[#FAF6F1] md:border md:border-[#E5D6C4] md:shadow-[0_24px_64px_rgba(37,34,31,0.18)] px-4 py-4 md:p-6 max-h-[100dvh] md:max-h-[85vh] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
      >
        <form
          className="shrink-0 h-[52px] md:h-14 mr-12 md:mr-0 rounded-full bg-[#FFFCF7] border-[1.5px] border-[#8B5E3C] px-5 flex items-center gap-3 focus-within:ring-2 focus-within:ring-[#8B5E3C]/20"
          role="search"
          onSubmit={event => { event.preventDefault(); navigate(); }}
        >
          <Search className="w-5 h-5 shrink-0 text-[#25221F]" aria-hidden="true" />
          <label className="sr-only" htmlFor="store-live-search">Search for products</label>
          <input
            ref={input}
            id="store-live-search"
            type="text"
            className="flex-1 min-w-0 bg-transparent !border-0 !outline-none !ring-0 !shadow-none focus:!border-0 focus:!outline-none focus:!ring-0 focus-visible:!outline-none focus-visible:!ring-0 text-[16px] md:text-[17px] text-[#25221F] placeholder:text-[#887D70]"
            value={query}
            onChange={event => {
              const next = event.target.value;
              setQuery(next);
              if (next.trim().length >= 2) {
                setLoading(true);
              } else {
                setProducts([]);
                setLoading(false);
              }
            }}
            placeholder="Search vases, lamps, chairs, tableware..."
            maxLength={80}
            autoComplete="off"
          />
          {query.length > 0 && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                setProducts([]);
                setLoading(false);
                setFailed(false);
                input.current?.focus();
              }}
              className="store-search-clear shrink-0 rounded-full p-1.5 bg-transparent border-0 text-[#25221F] hover:bg-[#E5D6C4]/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </form>

        <div className="mt-5 flex-1 min-h-0 overflow-y-auto grid grid-cols-1 md:grid-cols-[30%_1fr] gap-6 md:gap-8 pr-0.5">
          <div className="contents md:flex md:flex-col">
            <div className="order-1">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[#25221F] mb-2.5">
                <Zap className="w-4 h-4 fill-[#734D30] text-[#734D30] shrink-0" aria-hidden="true" />
                <span>Keyword Suggestions</span>
              </h2>
              <div className={`flex flex-col gap-1 transition-opacity duration-150 ${term.length >= 2 && loading ? 'opacity-65' : 'opacity-100'}`}>
                {suggestions.map((value, idx) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => {
                      setQuery(value);
                      input.current?.focus();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[14.5px] text-[#25221F] border-0 transition-colors cursor-pointer ${
                      idx === 0 ? 'bg-[#EFE5D8] font-medium' : 'bg-transparent hover:bg-[#EFE5D8]'
                    }`}
                  >
                    <Search className="w-4 h-4 shrink-0 text-[#25221F]/70" aria-hidden="true" />
                    <span className="truncate">{value}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          <div className="order-2 md:order-none flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-3.5 gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[#25221F]">
                  <Package className="w-4 h-4 text-[#734D30] shrink-0" aria-hidden="true" />
                  <span>Suggested Products</span>
                </h2>
                {term.length >= 2 && loading && (
                  <span role="status" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#8B5E3C]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8B5E3C]" aria-hidden="true" />
                    <span>Searching...</span>
                  </span>
                )}
              </div>
              <Link
                href={seeAllHref}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-[14px] font-medium text-[#734D30] hover:text-[#25221F] transition-colors no-underline whitespace-nowrap"
              >
                <span>See All</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {term.length >= 2 && loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" aria-busy="true" aria-label="Loading search suggestions">
                {[0, 1].map(idx => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white border border-[#E5D6C4]/85 p-3 shadow-[0_2px_10px_rgba(37,34,31,0.04)] flex flex-col min-w-0"
                  >
                    <div className="aspect-[4/3] w-full rounded-xl bg-[#EFE5D8] animate-pulse mb-3" />
                    <div className="h-4 w-3/4 rounded-md bg-[#EFE5D8] animate-pulse mb-2" />
                    <div className="h-3 w-1/2 rounded-md bg-[#F4EFE6] animate-pulse mb-3" />
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <div className="h-5 w-16 rounded-md bg-[#EFE5D8] animate-pulse" />
                      <div className="h-9 w-28 rounded-full bg-[#EFE5D8] animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : term.length >= 2 && failed ? (
              <div className="flex flex-1 min-h-[220px] flex-col items-center justify-center rounded-2xl border border-[#E5D6C4]/70 bg-[#F4EFE6]/60 px-6 py-8 text-center">
                <p className="text-[14.5px] font-medium text-[#25221F]">Suggestions are unavailable right now.</p>
                <p className="mt-1 text-[13px] text-[#887D70]">Try pressing Enter or clicking See All.</p>
              </div>
            ) : displayedProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {displayedProducts.map(product => {
                  const imgUrl = product.primaryImage?.url ?? product.image?.url;
                  const isAdded = addedId === product.id;
                  const isAdding = addingId === product.id;
                  return (
                    <article
                      key={product.id}
                      className="rounded-2xl bg-white border border-[#E5D6C4]/85 p-3 shadow-[0_2px_10px_rgba(37,34,31,0.04)] hover:border-[#8B5E3C]/45 hover:shadow-[0_10px_24px_rgba(139,94,60,0.12)] transition-all flex flex-col min-w-0"
                    >
                      <Link
                        href={productHref(product)}
                        onClick={onClose}
                        className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#EFE5D8] mb-3 block"
                      >
                        {imgUrl ? (
                          <img src={imgUrl} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[#887D70]">Home &amp; Lifestyle</div>
                        )}
                      </Link>
                      <Link
                        href={productHref(product)}
                        onClick={onClose}
                        className="text-[15px] font-semibold text-[#25221F] truncate block no-underline hover:text-[#8B5E3C] transition-colors"
                      >
                        {product.name}
                      </Link>
                      <p className="text-[12.5px] text-[#887D70] mb-2.5 truncate">
                        {product.categories[0]?.name ?? 'Home & Lifestyle'}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2">
                        <span className="text-[16px] font-bold text-[#25221F] font-sans tabular-nums whitespace-nowrap">
                          {product.minPricePaise !== null ? rupees(product.minPricePaise) : 'View piece'}
                        </span>
                        <button
                          type="button"
                          disabled={isAdding || !product.available}
                          onClick={() => void handleAddToCart(product)}
                          className="btn-primary-gradient disabled:opacity-55 text-white text-[12.5px] font-medium px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap border-0 cursor-pointer"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{isAdding ? 'Adding…' : 'Add to Cart'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-1 min-h-[220px] flex-col items-center justify-center rounded-2xl border border-[#E5D6C4]/70 bg-[#F4EFE6]/60 px-6 py-8 text-center">
                <Search className="w-6 h-6 text-[#8B5E3C] mb-2" aria-hidden="true" />
                <p className="text-[15px] font-medium text-[#25221F]">No pieces found for “{term}”</p>
                <p className="mt-1 text-[13px] text-[#887D70]">Try another keyword or browse all pieces below.</p>
              </div>
            )}
          </div>
        </div>

        <Link
          href="/shop"
          onClick={onClose}
          className="mt-4 shrink-0 rounded-2xl bg-gradient-to-r from-[#8B5E3C] via-[#A97B55] to-[#D5BCA1] px-5 py-4 flex items-center justify-between gap-4 shadow-[0_6px_18px_rgba(139,94,60,0.18)] hover:brightness-[1.03] transition-all no-underline"
        >
          <Tag className="w-7 h-7 text-white shrink-0 -rotate-12" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-white font-semibold text-[16px] leading-snug m-0">Find Your Perfect Decor</p>
            <p className="text-[#FAF6F1]/90 text-[12.5px] leading-snug m-0">Discover pieces that make your space feel like home</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-white text-[#25221F] flex items-center justify-center shrink-0 shadow-sm">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </Link>
      </section>
      </div>
    </div>,
    document.body
  );
}
