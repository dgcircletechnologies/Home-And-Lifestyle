'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';

import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ProductGridSkeleton } from '../../components/Skeletons';
import { useReportPageLoading } from '../../components/page-load-context';
import { ArrowDownUp, ArrowUpDown, Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { DrawerAmbientAccents } from '../../components/storefront-ambient-backdrop';
import { catalog, type ShopPage } from './catalog';
import { ProductCard } from './storefront-ui';

const groups = ['category', 'material', 'colour', 'room', 'style', 'size', 'finish', 'collection', 'tag'] as const;
type Group = typeof groups[number];
const names: Record<Group, string> = {
  category: 'Category and subcategory', material: 'Material', colour: 'Colour', room: 'Room', style: 'Style',
  size: 'Size', finish: 'Finish', collection: 'Collection', tag: 'Tag',
};
const sorts = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: Low to high' },
  { value: 'price-desc', label: 'Price: High to low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
] as const;
const keys = [...groups, 'stock', 'sale', 'min', 'max'] as const;
type Draft = Record<(typeof keys)[number], string>;
const read = (query: URLSearchParams) => Object.fromEntries(keys.map(key => [key, query.get(key) ?? ''])) as Draft;
const count = (draft: Draft) => groups.reduce((sum, key) => sum + (draft[key] ? draft[key].split(',').filter(Boolean).length : 0), 0)
  + Number(Boolean(draft.stock)) + Number(Boolean(draft.sale)) + Number(Boolean(draft.min || draft.max));
const pageNumbers = (page: number, total: number) => Array.from(new Set([1, total, page - 1, page, page + 1].filter(n => n >= 1 && n <= total))).sort((a, b) => a - b);
const formatSlugTitle = (slug: string) => slug.trim().replace(/[-_]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());

function FilterCheckbox({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <label>
      <span
        className={`shop-filter-checkbox relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
          checked ? 'border-[#8B5E3C] bg-[#8B5E3C]' : 'border-[#887D70] bg-transparent'
        }`}
      >
        <input
          type="checkbox"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          checked={checked}
          onChange={event => onChange(event.target.checked)}
        />
        {checked && <Check className="pointer-events-none h-3.5 w-3.5 text-white" strokeWidth={2.6} aria-hidden="true" />}
      </span>
      <span>{label}</span>
    </label>
  );
}

export function ShopAllPage({ categorySlug, collectionSlug }: { categorySlug?: string; collectionSlug?: string } = {}) {
  const router = useRouter(), pathname = usePathname(), params = useSearchParams(), query = params.toString();
  const [categoryDetail, setCategoryDetail] = useState<Awaited<ReturnType<typeof catalog.category>> | null>(null);
  const [collectionDetail, setCollectionDetail] = useState<Awaited<ReturnType<typeof catalog.collection>> | null>(null);
  const [children, setChildren] = useState<{ value: string; label: string }[]>([]);
  const [categoryReady, setCategoryReady] = useState(!categorySlug), [categoryError, setCategoryError] = useState(false);
  const current = new URLSearchParams(query), rawApplied = read(current);
  const applied = categorySlug ? { ...rawApplied, category: rawApplied.category.split(',').filter(value => children.some(child => child.value === value)).join(',') } : rawApplied;
  const sort = current.get('sort') ?? 'newest';
  const [responseData, setData] = useState<ShopPage | null>(null);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const data = loadedQuery === query ? responseData : null;
  const [error, setError] = useState(false), [loading, setLoading] = useState(true), [retry, setRetry] = useState(0);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [drawer, setDrawer] = useState<'closed' | 'open' | 'closing'>('closed');
  const [draft, setDraft] = useState<Draft>(applied), [priceError, setPriceError] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['price']));
  const [sortOpen, setSortOpen] = useState(false);
  const filterTrigger = useRef<HTMLButtonElement>(null), filterPanel = useRef<HTMLDivElement>(null);
  const drawerReturnFocus = useRef<HTMLElement | null>(null), pendingGroup = useRef<string | null>(null);
  const sortTrigger = useRef<HTMLButtonElement>(null), sortBox = useRef<HTMLDivElement>(null), mobileSortSheetRef = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null), scrollOnLoad = useRef(false), request = useRef(0), closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!categorySlug) return;
    let live = true;
    Promise.all([catalog.category(categorySlug), catalog.categories()]).then(([detail, directory]) => {
      if (!live) return;
      const parent = directory.find(item => item.slug === categorySlug);
      setCategoryDetail(detail);
      setChildren(parent ? directory.filter(item => item.parentId === parent.id).map(item => ({ value: item.slug, label: item.name })) : []);
      setCategoryError(false);
      setCategoryReady(true);
    }).catch(() => { if (live) { setCategoryError(true); setCategoryReady(true); } });
    return () => { live = false; };
  }, [categorySlug, retry]);
  useEffect(() => {
    if (!collectionSlug || collectionSlug === 'new-arrivals') return;
    let live = true;
    catalog.collection(collectionSlug).then(value => { if (live) setCollectionDetail(value); }).catch(() => {});
    return () => { live = false; };
  }, [collectionSlug]);

  const navigate = (update: (next: URLSearchParams) => void) => {
    setLoading(true);
    const next = new URLSearchParams(query);
    update(next);
    router.push(`${pathname}${next.toString() ? `?${next}` : ''}`, { scroll: false });
  };
  const closeDrawer = () => {
    if (drawer === 'closed' || drawer === 'closing') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDrawer('closed'); return; }
    setDrawer('closing');
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setDrawer('closed'), 280);
  };
  const openDrawer = (group?: Group | 'price' | 'availability') => {
    drawerReturnFocus.current = document.activeElement as HTMLElement | null;
    pendingGroup.current = group ?? null;
    setDraft(applied);
    setPriceError('');
    setExpanded(new Set(['price', ...(group ? [group] : [])]));
    setSortOpen(false);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setDrawer('open');
  };
  const toggleGroup = (group: string) => setExpanded(previous => {
    const next = new Set(previous);
    if (next.has(group)) next.delete(group); else next.add(group);
    return next;
  });

  useEffect(() => {
    if (!categoryReady || categoryError) return;
    const controller = new AbortController(), id = ++request.current;
    const input = new URLSearchParams(query);
    if (categorySlug) input.set('category', applied.category || categorySlug);
    if (collectionSlug) input.set('collection', collectionSlug);
    if (!input.has('page')) input.set('page', '1');
    catalog.shop(input, controller.signal).then(value => {
      if (id !== request.current) return;
      setData(value); setLoadedQuery(query); setError(false); setLoading(false);
      const requested = Number(input.get('page'));
      if (value.page !== requested) {
        const next = new URLSearchParams(query); next.set('page', String(value.page));
        router.replace(`${pathname}?${next}`, { scroll: false });
      }
      if (scrollOnLoad.current) {
        scrollOnLoad.current = false;
        heading.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    }).catch(() => { if (id === request.current && !controller.signal.aborted) { setLoadedQuery(query); setError(true); setLoading(false); } });
    return () => controller.abort();
  }, [query, retry, router, pathname, categorySlug, collectionSlug, categoryReady, categoryError, applied.category]);

  useEffect(() => {
    if (drawer === 'closed') return;
    const originalOverflow = document.body.style.overflow, restoreTo = drawerReturnFocus.current ?? filterTrigger.current;
    document.body.style.overflow = 'hidden';
    const groupButton = pendingGroup.current ? filterPanel.current?.querySelector<HTMLElement>(`[data-filter-group="${pendingGroup.current}"]`) : null;
    (groupButton ?? filterPanel.current?.querySelector<HTMLElement>('button'))?.focus();
    groupButton?.scrollIntoView({ block: 'nearest' });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { closeDrawer(); return; }
      if (event.key !== 'Tab') return;
      const elements = filterPanel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)');
      if (!elements?.length) return;
      const first = elements[0], last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = originalOverflow; document.removeEventListener('keydown', onKey); restoreTo?.focus(); };
  // Focus and scroll lock persist through the closing transition.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawer === 'closed']);
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  useEffect(() => {
    if (!sortOpen) return;
    sortBox.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!sortBox.current?.contains(target) && !mobileSortSheetRef.current?.contains(target)) setSortOpen(false);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setSortOpen(false); sortTrigger.current?.focus(); } };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', onKey); };
  }, [sortOpen]);
  const chipsScrollRef = useRef<HTMLDivElement>(null);
  const [chipsOverflowRight, setChipsOverflowRight] = useState(false);
  const updateChipsFade = useCallback(() => {
    const el = chipsScrollRef.current;
    if (!el) { setChipsOverflowRight(false); return; }
    setChipsOverflowRight(el.scrollWidth > el.clientWidth + 1 && el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  const sortKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const options = [...(sortBox.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    const index = options.indexOf(document.activeElement as HTMLElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
      : event.key === 'ArrowDown' ? (index + 1) % options.length : (index - 1 + options.length) % options.length;
    options[next]?.focus();
  };
  const apply = () => {
    const min = draft.min === '' ? null : Number(draft.min), max = draft.max === '' ? null : Number(draft.max);
    if ((min !== null && (!Number.isFinite(min) || min < 0)) || (max !== null && (!Number.isFinite(max) || max < 0)) || (min !== null && max !== null && min > max)) {
      setPriceError('Enter non-negative prices with minimum no greater than maximum.'); return;
    }
    navigate(next => { for (const key of keys) { next.delete(key); if (draft[key]) next.set(key, draft[key]); } next.delete('page'); });
    closeDrawer();
  };
  const clear = () => navigate(next => { keys.forEach(key => next.delete(key)); next.delete('page'); });
  const removeFilter = (key: Group | 'price' | 'stock' | 'sale', value?: string) => navigate(next => {
    if (key === 'price') { next.delete('min'); next.delete('max'); }
    else if (value !== undefined) {
      const remaining = (next.get(key) ?? '').split(',').filter(item => item && item !== value);
      if (remaining.length) next.set(key, remaining.join(',')); else next.delete(key);
    } else next.delete(key);
    next.delete('page');
  });
  const filterSummaries: { key: Group | 'price' | 'stock' | 'sale'; value?: string; label: string }[] = groups.filter(group => !(collectionSlug && group === 'collection')).flatMap(group => {
    const selected = applied[group].split(',').filter(Boolean);
    return selected.map(value => ({ key: group, value, label: `${group === 'category' ? 'Category' : names[group]}: ${data?.filters[group]?.find(option => option.value === value)?.label ?? formatSlugTitle(value)}` }));
  });
  if (applied.min || applied.max) filterSummaries.push({ key: 'price', label: `Price: ${applied.min ? `₹${Number(applied.min).toLocaleString('en-IN')}` : 'Any'} – ${applied.max ? `₹${Number(applied.max).toLocaleString('en-IN')}` : 'Any'}` });
  if (applied.stock) filterSummaries.push({ key: 'stock', label: 'In Stock' });
  if (applied.sale) filterSummaries.push({ key: 'sale', label: 'On Sale' });
  const active = count(applied), total = data?.total ?? 0, displayPage = data?.page ?? 1, pageSize = data?.pageSize ?? 20;
  useEffect(() => {
    const raf = window.requestAnimationFrame(updateChipsFade);
    window.addEventListener('resize', updateChipsFade);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateChipsFade);
    };
  }, [active, collectionSlug, filterSummaries.length, updateChipsFade]);
  const submittedSearch = current.get('search')?.trim() ?? '';
  const pageTitle = categorySlug ? categoryDetail?.name ?? 'Category' : collectionSlug ? collectionDetail?.name ?? formatSlugTitle(collectionSlug) : submittedSearch ? `Results for “${submittedSearch}”` : applied.collection === 'new-arrivals' ? 'New Arrivals' : 'Shop All';
  const loadingResults = loading || loadedQuery !== query;
  useReportPageLoading(!hasLoadedOnce && loadingResults);

  useEffect(() => {
    if (!loading && (loadedQuery !== null || error)) {
      setHasLoadedOnce(true);
    }
  }, [error, loadedQuery, loading]);
  const highestPrice = Math.ceil((data?.highestPricePaise ?? 0) / 100);
  const priceLimit = Math.max(1, highestPrice);
  const minimumPrice = Math.min(priceLimit, Math.max(0, Number(draft.min) || 0));
  const maximumPrice = Math.max(minimumPrice, Math.min(priceLimit, draft.max === '' ? priceLimit : Number(draft.max) || 0));
  const setPrice = (key: 'min' | 'max', value: string) => setDraft(previous => {
    if (value === '') return { ...previous, [key]: '' };
    const amount = Math.min(priceLimit, Math.max(0, Math.floor(Number(value) || 0)));
    return key === 'min' ? { ...previous, min: String(amount), max: previous.max && Number(previous.max) < amount ? String(amount) : previous.max }
      : { ...previous, max: String(amount), min: previous.min && Number(previous.min) > amount ? String(amount) : previous.min };
  });
  useEffect(() => {
    document.title = `${pageTitle} | Home & Lifestyle`;
  }, [pageTitle]);
  const filterChevron = (size = 18) => <span className="shop-filter-icon-slot inline-flex items-center justify-center w-8 h-8 shrink-0 !p-0 !m-0"><ChevronDown size={size}/></span>;
  const optionGroup = (group: Group) => {
    if (collectionSlug && group === 'collection') return null;
    const options = categorySlug && group === 'category' ? children : data?.filters[group] ?? [];
    const chosen = (draft[group] ?? '').split(',').filter(Boolean), visible = [...options];
    if (!(categorySlug && group === 'category')) for (const value of chosen) if (!visible.some(option => option.value === value)) visible.push({ value, label: value });
    if (!visible.length) return null;
    return <section className="shop-filter-group" key={group}>
      <h3><button type="button" data-filter-group={group} aria-expanded={expanded.has(group)} aria-controls={`shop-options-${group}`} onClick={() => toggleGroup(group)}>{names[group]}{filterChevron(17)}</button></h3>
      {expanded.has(group) && <div id={`shop-options-${group}`} className="shop-filter-options filter-scrollbar">{visible.map(option => (
        <FilterCheckbox
          key={option.value}
          checked={chosen.includes(option.value)}
          label={option.label}
          onChange={() => setDraft(previous => {
            const values = new Set((previous[group] ?? '').split(',').filter(Boolean));
            if (values.has(option.value)) values.delete(option.value); else values.add(option.value);
            return { ...previous, [group]: [...values].join(',') };
          })}
        />
      ))}</div>}
    </section>;
  };
  return <div className="store-browse store-shop pb-20 md:pb-0">
    <div className="store-browse-intro"><StoreBreadcrumb current={pageTitle} parent={categoryDetail?.parent ? { label: categoryDetail.parent.name, href: `/categories/${categoryDetail.parent.slug}` } : undefined}/><h1 ref={heading} tabIndex={-1} className="store-editorial-title"><StoreItalicLastWord text={pageTitle}/></h1>{(categoryDetail?.description || collectionDetail?.description) && <p>{categoryDetail?.description ?? collectionDetail?.description}</p>}</div>
    <div className="shop-toolbar-shell relative z-30">
      <div className="shop-toolbar hidden md:flex">
        <div className="shop-toolbar-left">
          <button ref={filterTrigger} type="button" onClick={() => openDrawer()}><SlidersHorizontal size={18}/><span>Filters</span>{active > 0 && <span className="shop-filter-count tabular-nums">({active})</span>}</button>
        </div>
        <div ref={sortBox} className="shop-sort" onKeyDown={sortKey}>
          <button ref={sortTrigger} type="button" aria-label={`Sort by, ${sorts.find(option => option.value === sort)?.label ?? 'Newest first'} selected`} aria-expanded={sortOpen} aria-haspopup="listbox" onClick={() => setSortOpen(value => !value)}><ArrowDownUp size={17}/><span>Sort by</span><ChevronDown className="shop-sort-chevron" size={15}/></button>
          {sortOpen && <div role="listbox" aria-label="Sort products" className="shop-sort-menu z-40 hidden md:block">{sorts.map(option => <button key={option.value} type="button" role="option" aria-selected={sort === option.value} onClick={() => { navigate(next => { next.set('sort', option.value); next.delete('page'); }); setSortOpen(false); }}><span>{option.label}</span>{sort === option.value && <Check size={17}/>}</button>)}</div>}
        </div>
      </div>
      <div className="shop-count-row flex w-full items-center justify-between gap-2">
        <p className="store-result-count text-xs text-[#887D70] whitespace-nowrap tabular-nums" role="status" aria-live="polite">{loadingResults && data ? 'Updating results… ' : ''}{data ? total ? `Showing ${(displayPage - 1) * pageSize + 1}–${Math.min(displayPage * pageSize, total)} of ${total} products` : 'Showing 0 products' : 'Finding pieces…'}</p>
        {active > 0 && (
          <button
            type="button"
            className="shop-mobile-clear md:hidden !min-h-0 !border-0 !bg-transparent !p-0 text-xs font-medium !text-[#4C341E] underline underline-offset-4 whitespace-nowrap shrink-0"
            onClick={clear}
          >
            Clear all
          </button>
        )}
      </div>
    </div>
    {(active > 0 || collectionSlug) && (
      <div className="shop-chips-row mt-2.5 mb-4 flex items-center justify-between gap-3 md:mt-3 md:mb-6" aria-label="Applied filters">
        <div className="relative min-w-0 flex-1">
          <div
            ref={chipsScrollRef}
            onScroll={updateChipsFade}
            className="shop-chips flex flex-nowrap items-center gap-2 overflow-x-auto py-1 -mx-4 px-4 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {collectionSlug && <span className="shop-scope-chip shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs sm:text-sm font-semibold text-store-charcoal">Collection: {pageTitle}</span>}
            {filterSummaries.map(filter => (
              <button
                key={`${filter.key}:${filter.value ?? ''}`}
                type="button"
                onClick={() => removeFilter(filter.key, filter.value)}
                aria-label={`Remove ${filter.label} filter`}
                className="shop-filter-chip group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DCCBB6] bg-[#F0E7DA] px-3 py-1.5 text-xs font-medium text-[#25221F] whitespace-nowrap transition-colors hover:bg-[#E9DDCC]"
              >
                <span className="whitespace-nowrap">{filter.label}</span>
                <X size={13} className="h-3.5 w-3.5 shrink-0 text-[#5A3B24] transition-colors group-hover:text-[#25221F]" aria-hidden="true" />
              </button>
            ))}
          </div>
          {chipsOverflowRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#F4EFE6] to-transparent"
            />
          )}
        </div>
        {active > 0 && (
          <button
            type="button"
            className="shop-clear hidden md:inline-flex shrink-0 whitespace-nowrap text-[13.5px] font-medium text-[#734D30] underline underline-offset-4 transition-colors hover:text-[#25221F]"
            onClick={clear}
          >
            Clear all
          </button>
        )}
      </div>
    )}
    {categoryError || (error && loadedQuery === query) ? <div className="store-empty" role="alert"><h2 className="store-section-emphasis"><StoreItalicLastWord text={`Couldn’t load ${categorySlug ? 'this category' : 'the catalogue'}`}/></h2><button onClick={() => { setCategoryError(false); setRetry(n => n + 1); }}>Try again</button><button onClick={() => router.push('/shop')}>Reset view</button></div>
      : loadingResults && !data ? <ProductGridSkeleton count={8} />
      : data?.items.length ? <><div className="store-product-grid relative z-0" aria-busy={loadingResults}>{data.items.map(product => <ProductCard key={product.id} product={product} shop/>)}</div>{data.totalPages > 1 && <nav className="shop-pagination" aria-label="Product pages"><button disabled={displayPage === 1} onClick={() => { scrollOnLoad.current = true; navigate(next => next.set('page', String(displayPage - 1))); }}>Previous</button>{pageNumbers(displayPage, data.totalPages).map((number, index, list) => <span key={number}>{index > 0 && number - list[index - 1] > 1 && <span aria-hidden="true">…</span>}<button aria-current={number === displayPage ? 'page' : undefined} aria-label={`Page ${number}`} onClick={() => { scrollOnLoad.current = true; navigate(next => next.set('page', String(number))); }}>{number}</button></span>)}<button disabled={displayPage === data.totalPages} onClick={() => { scrollOnLoad.current = true; navigate(next => next.set('page', String(displayPage + 1))); }}>Next</button></nav>}</>
        : <div className="store-empty"><h2 className="store-section-emphasis"><StoreItalicLastWord text={submittedSearch ? `No products found for “${submittedSearch}”` : active ? 'No products match these filters' : 'No products yet'}/></h2><p>{submittedSearch ? 'Try another product name, category, tag, or SKU.' : active ? 'Try clearing a filter to see more pieces.' : 'The public catalogue is empty right now.'}</p>{active && <button type="button" className="btn-primary-gradient" onClick={clear}>Clear filters</button>}{submittedSearch && <button type="button" className="btn-primary-gradient" onClick={() => router.push('/shop')}>Browse all products</button>}</div>}
    {drawer !== 'closed' && <div className={`shop-filter-layer ${drawer === 'open' ? 'is-open' : 'is-closing'}`} onTransitionEnd={event => { if (drawer === 'closing' && event.target === event.currentTarget) setDrawer('closed'); }}>
      <button className="shop-filter-backdrop" aria-label="Dismiss filter panel" onClick={closeDrawer}/>
      <div ref={filterPanel} role="dialog" aria-modal="true" aria-labelledby="shop-filter-title" className="shop-filter-drawer overflow-hidden">
        <DrawerAmbientAccents/>
        <header className="relative z-10"><h2 id="shop-filter-title" className="italic">Filters</h2><button type="button" className="inline-flex items-center justify-center w-8 h-8 shrink-0 !p-0 !m-0" aria-label="Close filters" onClick={closeDrawer}><X size={21}/></button></header>
        <div className="shop-filter-scroll filter-scrollbar relative z-10">
          <section className="shop-filter-group"><h3><button type="button" data-filter-group="price" aria-expanded={expanded.has('price')} aria-controls="shop-options-price" onClick={() => toggleGroup('price')}>Price{filterChevron()}</button></h3>{expanded.has('price') && <div id="shop-options-price" className="shop-filter-options filter-scrollbar"><p className="shop-price-helper">The highest price is ₹{highestPrice.toLocaleString('en-IN')}</p><div className="shop-price"><label aria-label="Minimum price"><span>₹</span><input className="shop-price-input bg-transparent border-0 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 shadow-none w-full min-w-0 p-0" type="number" min="0" max={priceLimit} step="1" inputMode="numeric" value={draft.min} onChange={event => setPrice('min', event.target.value)} placeholder="0"/></label><span aria-hidden="true">–</span><label aria-label="Maximum price"><span>₹</span><input className="shop-price-input bg-transparent border-0 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 shadow-none w-full min-w-0 p-0" type="number" min="0" max={priceLimit} step="1" inputMode="numeric" value={draft.max} onChange={event => setPrice('max', event.target.value)} placeholder={String(highestPrice)}/></label></div><div className="shop-price-slider" style={{'--range-start': `${minimumPrice / priceLimit * 100}%`, '--range-end': `${maximumPrice / priceLimit * 100}%`} as React.CSSProperties}><div className="shop-price-track"/><input aria-label="Minimum price slider" type="range" min="0" max={priceLimit} value={minimumPrice} onChange={event => setPrice('min', event.target.value)}/><input aria-label="Maximum price slider" type="range" min="0" max={priceLimit} value={maximumPrice} onChange={event => setPrice('max', event.target.value)}/></div>{priceError && <p role="alert" className="shop-price-error">{priceError}</p>}</div>}</section>
          {optionGroup('category')}{groups.filter(group => group !== 'category').map(optionGroup)}
          <section className="shop-filter-group"><h3><button type="button" data-filter-group="availability" aria-expanded={expanded.has('availability')} aria-controls="shop-options-availability" onClick={() => toggleGroup('availability')}>Availability{filterChevron()}</button></h3>{expanded.has('availability') && <div id="shop-options-availability" className="shop-filter-options filter-scrollbar"><FilterCheckbox checked={draft.stock === 'true'} label="In Stock Only" onChange={checked => setDraft({ ...draft, stock: checked ? 'true' : '' })}/></div>}</section>
          <section className="shop-filter-group"><h3><button type="button" data-filter-group="offers" aria-expanded={expanded.has('offers')} aria-controls="shop-options-offers" onClick={() => toggleGroup('offers')}>Offers &amp; Discounts{filterChevron()}</button></h3>{expanded.has('offers') && <div id="shop-options-offers" className="shop-filter-options filter-scrollbar"><FilterCheckbox checked={draft.sale === 'true'} label="On Sale / Active Offer" onChange={checked => setDraft({ ...draft, sale: checked ? 'true' : '' })}/></div>}</section>
        </div>
        <footer className="relative z-10"><button type="button" onClick={() => { setDraft(read(new URLSearchParams())); setPriceError(''); }}>CLEAR</button><button type="button" className="btn-primary-gradient" onClick={apply}>APPLY FILTER</button></footer>
      </div>
    </div>}
    {drawer === 'closed' && !sortOpen && (
      <div className="shop-bottom-bar fixed bottom-0 inset-x-0 z-30 md:hidden bg-[#FFFFFF] rounded-none border-t border-[#E5D6C4] shadow-[0_-4px_18px_rgba(37,34,31,0.08)] pb-[env(safe-area-inset-bottom)]">
        <div className="relative grid grid-cols-2 h-[52px] items-center">
          <button
            type="button"
            aria-label={`Open filters${active > 0 ? `, ${active} active` : ''}`}
            onClick={() => openDrawer()}
            className="flex flex-row items-center justify-center gap-2 h-full w-full rounded-none bg-transparent text-[#4C341E] active:bg-[#FAF6F1] transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0 text-[#4C341E]" strokeWidth={2} aria-hidden="true" />
            <span className="text-[13px] font-semibold tracking-wide text-[#4C341E] leading-none">Filter</span>
            {active > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#4C341E] text-[#FAF6F1] text-[10px] font-bold leading-none tabular-nums">
                {active}
              </span>
            )}
          </button>
          <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-5 bg-[#E5D6C4]" aria-hidden="true" />
          <button
            type="button"
            aria-label={`Sort products, ${sorts.find(option => option.value === sort)?.label ?? 'Newest first'} selected`}
            onClick={() => setSortOpen(true)}
            className="flex flex-row items-center justify-center gap-2 h-full w-full rounded-none bg-transparent text-[#25221F] active:bg-[#FAF6F1] transition-colors"
          >
            <ArrowUpDown className="w-4 h-4 shrink-0 text-[#25221F]" strokeWidth={2} aria-hidden="true" />
            <span className="text-[13px] font-semibold tracking-wide text-[#25221F] leading-none">Sort</span>
            {sort !== 'newest' && <span className="w-1.5 h-1.5 rounded-full bg-[#8B5E3C] shrink-0" aria-hidden="true" />}
          </button>
        </div>
      </div>
    )}
    {sortOpen && (
      <>
        <div
          role="presentation"
          onClick={() => setSortOpen(false)}
          className="shop-sort-backdrop fixed inset-0 z-40 bg-[#25221F]/45 backdrop-blur-[2px] md:hidden"
        />
        <div
          ref={mobileSortSheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Sort products"
          className="shop-sort-sheet fixed bottom-0 inset-x-0 z-50 bg-[#FFFFFF] rounded-t-2xl border-t border-[#E5D6C4] shadow-2xl pb-[calc(1rem+env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="w-10 h-1 rounded-full bg-[#D5BCA1] mx-auto mt-2.5 mb-2" aria-hidden="true" />
          <div className="px-5 py-2.5 border-b border-[#EFE5D8] flex items-center justify-between">
            <span className="text-[17px] font-semibold tracking-tight text-[#25221F]">Sort By</span>
            <button
              type="button"
              aria-label="Close sort options"
              onClick={() => setSortOpen(false)}
              className="shop-sort-close bg-transparent p-1 rounded-full text-[#887D70]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="py-1" role="listbox" aria-label="Sort products">
            {sorts.map(option => {
              const selected = sort === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    navigate(next => { next.set('sort', option.value); next.delete('page'); });
                    setSortOpen(false);
                  }}
                  className={`shop-sort-option px-4 py-2.5 flex min-h-[44px] w-full items-center justify-between text-[13.5px] transition-colors ${selected ? 'bg-[#FAF6F1] font-medium text-[#4C341E]' : 'font-normal text-[#25221F] active:bg-[#FAF6F1]'}`}
                >
                  <span>{option.label}</span>
                  {selected && <Check className="w-4 h-4 text-[#4C341E] shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </>
    )}
  </div>;
}
