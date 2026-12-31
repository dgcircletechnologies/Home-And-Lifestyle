'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useAuth } from '../auth/provider';
import { api, ApiError } from '../../lib/api';
import { catalog, type StoreOffer } from './catalog';
import { offerHref } from './home-offers';
import { useBodyScrollLock } from '../../lib/scroll-lock';

type PopupCoupon = { id: string; code: string; title: string; discountType: 'FIXED' | 'PERCENTAGE'; discountValue: number; minOrderAmount: number | null; expiresAt: string | null };
type PopupItem = { type: 'coupon'; data: PopupCoupon } | { type: 'offer'; data: StoreOffer };
type PopupSchedule = { shownCount: number; nextEligibleAt: number | null };
const INITIAL_DELAY_MS = 30_000;
const SCHEDULE_KEY = 'hl_popup_schedule';
const getNextDelayMs = (shownCount: number) => Math.min(Number.MAX_SAFE_INTEGER, INITIAL_DELAY_MS * Math.pow(2, shownCount));
const readSchedule = (): PopupSchedule => {
  try {
    const stored = JSON.parse(sessionStorage.getItem(SCHEDULE_KEY) || 'null') as Partial<PopupSchedule> | null;
    if (stored && Number.isSafeInteger(stored.shownCount) && stored.shownCount! >= 0 && (stored.nextEligibleAt === null || (typeof stored.nextEligibleAt === 'number' && Number.isFinite(stored.nextEligibleAt)))) return stored as PopupSchedule;
  } catch { /* A blocked storage API still allows an in-memory schedule. */ }
  return { shownCount: 0, nextEligibleAt: null };
};
const writeSchedule = (schedule: PopupSchedule) => { try { sessionStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedule)); } catch { /* Keep the in-memory schedule. */ } };
const seenKey = (item: PopupItem) => `hl_popup_seen_${item.type}_${item.data.id}`;
const blocked = (path: string) => path === '/admin' || path.startsWith('/admin/') || ['/checkout', '/cart', '/login', '/register', '/signup', '/newsletter/unsubscribe'].some(route => path === route || path.startsWith(`${route}/`));
const discount = (item: PopupItem) => item.data.discountType === 'FIXED' ? `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(item.data.discountValue)}` : `${item.data.discountValue}%`;
const expires = (item: PopupItem) => item.type === 'coupon' ? item.data.expiresAt : item.data.endDate;
const isValid = (item: PopupItem) => !expires(item) || new Date(expires(item)!).getTime() > Date.now();
const isClear = () => !document.querySelector('[data-popup-blocking="true"], .store-search-layer, .store-drawer.is-open, #initial-splash, .branded-loader.fixed');

function Countdown({ end }: { end: string | null | undefined }) {
  const [remaining, setRemaining] = useState(() => end ? Math.max(0, new Date(end).getTime() - Date.now()) : 0);
  useEffect(() => { if (!end) return; const update = () => setRemaining(Math.max(0, new Date(end).getTime() - Date.now())); update(); const id = window.setInterval(update, 1000); return () => window.clearInterval(id); }, [end]);
  if (!end || remaining <= 0) return null;
  const seconds = Math.ceil(remaining / 1000);
  const hours = Math.floor(seconds / 3600);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const pair = (value: number) => String(value).padStart(2, '0');
  const value = days > 99 ? `${pair(Math.min(weeks, 99))}${pair(days % 7)}` : hours > 99 ? `${pair(days)}${pair(hours % 24)}` : hours > 0 ? `${pair(hours)}${pair(Math.floor(seconds / 60) % 60)}` : `${pair(Math.floor(seconds / 60))}${pair(seconds % 60)}`;
  const unit = days > 99 ? 'Weeks : Days left' : hours > 99 ? 'Days : Hours left' : hours > 0 ? 'Hours : Minutes left' : 'Minutes : Seconds left';
  return <div className="mt-2.5 md:mt-4" role="timer" aria-label={`${unit}: ${value.slice(0, 2)} and ${value.slice(2)}`}><div className="flex items-center gap-1 md:gap-1.5" aria-hidden="true">{value.split('').map((digit, index) => <span key={`${index}-${digit}`} className="offer-popup-digit flex h-8 w-7 items-center justify-center rounded-lg border border-[#AAA093]/25 bg-white text-[15px] font-bold tabular-nums text-[#25221F] shadow-[0_4px_12px_rgba(37,34,31,0.10)] sm:h-9 sm:w-8 sm:text-[17px] md:h-12 md:w-10 md:text-[22px]">{digit}</span>).reduce<React.ReactNode[]>((tiles, tile, index) => { if (index === 2) tiles.push(<span key="colon" className="px-0.5 text-base font-bold text-[#8B5E3C] md:text-xl">:</span>); tiles.push(tile); return tiles; }, [])}</div><p className="mt-1 text-[10px] text-[#887D70] md:mt-1.5 md:text-[11px]">{unit}</p></div>;
}

function PopupMarquee({ reverse = false }: { reverse?: boolean }) {
  const phrase = '✦ LIMITED TIME OFFER ✦ HOME & LIFESTYLE ✦ ';
  return <div className="offer-popup-ribbon col-span-full overflow-hidden bg-[#25221F] py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F4EFE6] md:py-1.5 md:text-[10px] md:tracking-[0.18em]" aria-hidden="true"><div className={`offer-popup-marquee-track flex w-max whitespace-nowrap ${reverse ? 'offer-popup-marquee-reverse' : ''}`}>{[0, 1].map(copy => <span key={copy} className="shrink-0">{phrase.repeat(6)}</span>)}</div></div>;
}

const fallbackPhoto = '/images/home-hero-placeholder.png';

function PopupPhoto({ item }: { item: PopupItem }) {
  const [photo, setPhoto] = useState<{ url: string; alt: string }>({ url: fallbackPhoto, alt: 'A styled home interior with décor' });
  useEffect(() => {
    if (item.type !== 'offer') return;
    let live = true;
    if (item.data.targetType === 'PRODUCT') {
      void catalog.product(item.data.targetSlug).then(product => {
        const image = product.primaryImage ?? product.image ?? product.images?.[0];
        if (live && image?.url) setPhoto({ url: image.url, alt: image.altText || product.name || item.data.targetName });
      }).catch(() => {});
    } else {
      void catalog.category(item.data.targetSlug).then(category => {
        if (live && category.imageUrl) setPhoto({ url: category.imageUrl, alt: category.name || item.data.targetName });
      }).catch(() => {});
    }
    return () => { live = false; };
  }, [item]);
  return <div data-popup-panel="photo" className="relative h-[120px] w-full overflow-hidden bg-[#E5D6C4] sm:h-[136px] md:h-full md:min-h-[360px]"><img src={photo.url} alt={photo.alt} onError={() => setPhoto({ url: fallbackPhoto, alt: 'A styled home interior with décor' })} className="offer-popup-photo absolute inset-0 h-full w-full object-cover"/><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#25221F]/45 via-transparent to-transparent"/></div>;
}

function Popup({ item, guest, onDone }: { item: PopupItem; guest: boolean; onDone: () => void }) {
  const router = useRouter();
  const [email, setEmail] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [revealed, setRevealed] = useState(false); const [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDivElement>(null); const close = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!expires(item)) return; const id = window.setInterval(() => { if (!isValid(item)) onDone(); }, 1000); return () => window.clearInterval(id); }, [item, onDone]);
  useBodyScrollLock(true);
  useEffect(() => { const previous = document.activeElement as HTMLElement | null; close.current?.focus(); const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onDone(); if (event.key !== 'Tab') return; const controls = [...dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href]') ?? []]; if (!controls.length) return; if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); } else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); } }; document.addEventListener('keydown', key); return () => { document.removeEventListener('keydown', key); previous?.focus(); }; }, [onDone]);
  async function subscribe(event: FormEvent) { event.preventDefault(); if (item.type !== 'coupon' || busy) return; const normalized = email.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) { setError('Enter a valid email address.'); return; } setBusy(true); setError(''); try { await api('newsletter/subscribe', { method: 'POST', body: { email: normalized, source: 'web' } }); setRevealed(true); } catch (cause) { if (cause instanceof ApiError && (cause.status === 409 || cause.code === 'ALREADY_SUBSCRIBED')) setRevealed(true); else setError(cause instanceof ApiError ? cause.message : 'Could not subscribe. Please try again.'); } finally { setBusy(false); } }
  const title = item.type === 'coupon' ? item.data.title || `Your ${discount(item)} discount is waiting.` : `${discount(item)} off on ${item.data.targetName}`;
  const actionClass = 'offer-popup-action btn-primary-gradient w-full rounded-lg py-2 text-xs font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5E3C] disabled:opacity-60 sm:text-[13px] md:py-2.5 md:text-sm';
  return createPortal(
    <div className="offer-popup-backdrop fixed inset-0 z-[9999] flex items-center justify-center bg-[#25221F]/35 p-5 backdrop-blur-[2px] md:p-4" onMouseDown={event => { if (event.target === event.currentTarget) onDone(); }}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-label={title} onKeyDownCapture={event => { if (event.key === 'Tab') close.current?.setAttribute('data-keyboard-focus', 'true'); }} onPointerDownCapture={() => close.current?.removeAttribute('data-keyboard-focus')} className="offer-popup-enter relative grid max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-[290px] overflow-y-auto rounded-2xl bg-white shadow-[0_24px_60px_rgba(37,34,31,0.22)] sm:max-w-[310px] md:mx-4 md:max-h-[calc(100dvh-2rem)] md:w-full md:max-w-[680px] md:grid-cols-[1.05fr_0.95fr]">
        <button ref={close} type="button" aria-label="Close offer" onClick={onDone} className="offer-popup-close absolute right-2.5 top-8 z-30 inline-flex !h-7 !min-h-[28px] !w-7 !min-w-[28px] !items-center !justify-center !rounded-full !border-0 !bg-[#AAA093]/75 !p-0 !text-white outline-none ring-0 transition-colors hover:!bg-[#25221F] focus:outline-none focus:ring-0 md:right-3.5 md:top-10 md:!h-8 md:!min-h-[32px] md:!w-8 md:!min-w-[32px]"><X className="pointer-events-none !m-0 block h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden="true"/></button>
        <PopupMarquee />
        <div data-popup-panel="content" className="flex min-w-0 flex-col justify-center bg-white p-4 sm:p-5 md:p-8">
          <h2 className="m-0 flex flex-col"><span className="font-[family-name:var(--font-display)] text-[22px] font-semibold leading-none text-[#887D70] sm:text-[26px] md:text-[34px]">Save</span><span className="offer-popup-headline offer-fade-pulse mt-1 flex items-end gap-1.5 py-0.5 pr-2 md:gap-2 md:py-1"><span className="font-sans text-[40px] font-bold leading-[0.95] tracking-[-0.04em] tabular-nums text-[#B91C1C] sm:text-[46px] md:text-[70px]">{discount(item)}</span><span className="offer-popup-off mb-0.5 font-sans text-[14px] font-bold tracking-[0.12em] text-[#B91C1C] sm:text-[15px] md:mb-2 md:text-[18px]">OFF</span></span></h2>
          <p className="mt-2 text-[12.5px] font-medium leading-snug text-[#887D70] sm:text-[13px] md:mt-3 md:text-[15.5px] md:leading-relaxed">{item.type === 'coupon' ? revealed ? <>Save on your next order with code <strong className="text-[#25221F]">{item.data.code}</strong>.</> : 'Thank you for visiting. Enter your email to unlock your welcome code.' : `${item.data.title || 'Limited-time savings'} on ${item.data.targetName}. Applied on qualifying pieces.`}</p>
          {item.type === 'coupon' && item.data.minOrderAmount && <p className="mt-1 text-[11px] text-[#887D70] md:text-xs">On orders above ₹{item.data.minOrderAmount}.</p>}
          <Countdown end={expires(item)}/>
          <div className="mt-3.5 md:mt-5">
            {item.type === 'coupon' && guest ? revealed ? (
              <div>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#8B5E3C] bg-[#E5D6C4] px-2.5 py-1.5 md:px-3 md:py-2">
                  <strong className="min-w-0 break-all text-xs text-[#25221F] md:text-sm">{item.data.code}</strong>
                  <button type="button" onClick={() => void navigator.clipboard.writeText(item.data.code).then(() => setCopied(true)).catch(() => setError('Copy failed. Select the code above.'))} className="shrink-0 rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-[#8B5E3C] md:px-2.5 md:text-xs">{copied ? 'Copied' : 'Copy'}</button>
                </div>
                <Link href="/shop" onClick={onDone} className={`mt-2 flex items-center justify-center md:mt-2.5 ${actionClass}`}>Shop and save</Link>
                {error && <p role="alert" className="mt-2 text-xs text-red-800 md:text-sm">{error}</p>}
              </div>
            ) : (
              <form onSubmit={subscribe}>
                <label className="sr-only" htmlFor="offer-popup-email">Email address</label>
                <input id="offer-popup-email" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Enter your email address" className="w-full rounded-lg border border-[#AAA093]/60 bg-white px-3 py-2 text-xs text-[#25221F] placeholder:text-[#887D70] focus:border-[#8B5E3C] focus:outline-none focus:ring-2 focus:ring-[#8B5E3C]/20 sm:text-[13px] md:px-3.5 md:py-2.5 md:text-sm"/>
                <button type="submit" disabled={busy} className={`mt-2 md:mt-2.5 ${actionClass}`}>{busy ? 'One moment…' : 'Get my discount'}</button>
                {error && <p role="alert" className="mt-2 text-xs text-red-800 md:text-sm">{error}</p>}
              </form>
            ) : (
              <button type="button" className={actionClass} onClick={() => { router.push(item.type === 'offer' ? offerHref(item.data) : '/shop'); onDone(); }}>Click here to avail</button>
            )}
          </div>
        </div>
        <PopupPhoto item={item}/>
        <PopupMarquee reverse />
      </div>
    </div>, document.body);
}

export function OfferPopupManager() {
  const path = usePathname(); const auth = useAuth(); const guest = auth.status === 'unauthenticated';
  const [queue, setQueue] = useState<PopupItem[]>([]); const [current, setCurrent] = useState<PopupItem | null>(null);
  const schedule = useRef<PopupSchedule | null>(null);
  const closedItem = useRef<string | null>(null);
  const suppressed = blocked(path) || auth.status === 'initializing' || auth.status === 'error' || auth.user?.role === 'ADMIN';
  useEffect(() => {
    if (suppressed) return;
    let live = true;
    const refresh = async () => {
      const [couponResult, offerResult] = await Promise.allSettled([guest ? api<PopupCoupon[]>('coupons/popup') : Promise.resolve([]), catalog.offers()]);
      if (!live) return;
      if (process.env.NODE_ENV === 'development') {
        if (couponResult.status === 'rejected' || (couponResult.status === 'fulfilled' && !Array.isArray(couponResult.value))) console.warn('Popup coupons could not be loaded.');
        if (offerResult.status === 'rejected' || (offerResult.status === 'fulfilled' && !Array.isArray(offerResult.value))) console.warn('Storefront offers could not be loaded.');
      }
      setQueue(previous => {
        const coupons = couponResult.status === 'fulfilled' && Array.isArray(couponResult.value) ? couponResult.value : previous.filter(item => item.type === 'coupon').map(item => item.data);
        const offers = offerResult.status === 'fulfilled' && Array.isArray(offerResult.value) ? offerResult.value : previous.filter(item => item.type === 'offer').map(item => item.data);
        const ids = new Set<string>();
        const items: PopupItem[] = [...coupons.map(data => ({ type: 'coupon' as const, data })), ...offers.map(data => ({ type: 'offer' as const, data }))];
        return items.filter(item => { if (ids.has(item.data.id) || !isValid(item) || sessionStorage.getItem(seenKey(item))) return false; ids.add(item.data.id); return true; });
      });
    };
    void refresh();
    const interval = window.setInterval(() => void refresh(), 60000);
    return () => { live = false; window.clearInterval(interval); };
  }, [guest, suppressed, path]);
  const hasQueue = queue.length > 0;
  useEffect(() => {
    if (!hasQueue || current || suppressed) return;
    let timer: number | undefined;
    let lastTick = Date.now();
    const check = () => {
      const now = Date.now();
      const active = schedule.current ?? readSchedule();
      schedule.current = active;
      if (!isClear() || document.hidden) {
        if (active.nextEligibleAt !== null) {
          schedule.current = { ...active, nextEligibleAt: active.nextEligibleAt + Math.max(0, now - lastTick) };
          writeSchedule(schedule.current);
        }
      } else {
        if (active.nextEligibleAt === null) {
          schedule.current = { ...active, nextEligibleAt: now + getNextDelayMs(active.shownCount) };
          writeSchedule(schedule.current);
        }
        if (now >= schedule.current.nextEligibleAt!) {
          const next = queue.find(item => isValid(item) && !sessionStorage.getItem(seenKey(item)));
          if (next) {
            schedule.current = { ...schedule.current, nextEligibleAt: null };
            writeSchedule(schedule.current);
            closedItem.current = null;
            setCurrent(next);
            return;
          }
        }
      }
      lastTick = now;
      const wait = schedule.current.nextEligibleAt !== null && schedule.current.nextEligibleAt > now ? Math.min(250, schedule.current.nextEligibleAt - now) : 250;
      timer = window.setTimeout(check, wait);
    };
    check();
    return () => { if (timer !== undefined) window.clearTimeout(timer); };
  }, [hasQueue, current, suppressed, queue]);
  const done = useCallback(() => {
    if (!current || closedItem.current === seenKey(current)) return;
    closedItem.current = seenKey(current);
    sessionStorage.setItem(seenKey(current), '1');
    const active = schedule.current ?? readSchedule();
    const shownCount = active.shownCount + 1;
    schedule.current = { shownCount, nextEligibleAt: Date.now() + getNextDelayMs(shownCount) };
    writeSchedule(schedule.current);
    setCurrent(null);
    setQueue(items => items.filter(item => item.data.id !== current.data.id));
  }, [current]);
  const previousPath = useRef(path);
  useEffect(() => { if (previousPath.current === path) return; previousPath.current = path; if (current) done(); }, [path, current, done]);
  if (suppressed || !current) return null;
  return <Popup key={`${current.type}-${current.data.id}`} item={current} guest={guest} onDone={done}/>;
}
