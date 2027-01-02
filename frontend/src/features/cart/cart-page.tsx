'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import { useCart, type CartLine } from './cart-provider';
import { GiftOptionsControl } from '../store/gift-options-control';
import { StoreCTA } from '../store/store-cta';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { StorePageCornerLeaves } from '../../components/storefront-ambient-backdrop';
import { CartPageSkeleton } from '../../components/Skeletons';
import { CouponAppliedPopup, type AppliedCoupon } from './coupon-applied-popup';
import { CouponsOffersCard } from './coupons-offers-card';
import { CouponsOffersDrawer } from './coupons-offers-drawer';
import type { AutoOffer, AvailableCoupon, AvailableCouponsResponse } from './coupons-offers-types';

export function CartPage() {
  const cart = useCart();
  const router = useRouter();
  const [couponMessage, setCouponMessage] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const closeCouponPopup = useCallback(() => setAppliedCoupon(null), []);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<AvailableCoupon[]>([]);
  const [autoOffers, setAutoOffers] = useState<AutoOffer[]>([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');
  const [busyCouponCode, setBusyCouponCode] = useState('');
  const summary = cart.summary;

  const cartTotalRupees = summary ? Math.round((summary.subtotalPaise - summary.automaticDiscountPaise) / 100) : 0;

  useEffect(() => {
    if (!summary?.items.length) return;
    let active = true;
    api<AvailableCouponsResponse>(`coupons/available?cartTotal=${cartTotalRupees}`)
      .then(res => {
        if (!active) return;
        setAvailableCoupons(res.coupons ?? []);
        setAutoOffers(res.autoOffers ?? []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [cartTotalRupees, summary?.items.length]);
  const change = async (line: CartLine, quantity: number | null) => {
    setBusy(line.variantId); setNotice('');
    try { if (quantity === null) await cart.remove(line); else await cart.update(line, quantity); }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Cart could not be updated.'); }
    finally { setBusy(''); }
  };
  const changeGift = async (line: CartLine, selected: boolean, message: string | null) => {
    setBusy(line.variantId); setNotice('');
    try { await cart.setGift(line, selected, message); }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Gift options could not be saved.'); }
    finally { setBusy(''); }
  };
  const applyCouponCode = async (targetCode: string): Promise<{ ok: boolean; message?: string }> => {
    const normalized = targetCode.trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Enter a coupon code.' };
    setBusyCouponCode(normalized);
    setCouponMessage('');
    try {
      const result = await cart.applyCoupon(normalized);
      const message = result.coupon?.message ?? 'Coupon could not be applied.';
      setCouponMessage(message);
      if (result.coupon?.valid) {
        setAppliedCoupon({
          code: result.coupon.code,
          savingsPaise: result.couponDiscountPaise,
          description: result.coupon.description,
        });
        return { ok: true };
      }
      return { ok: false, message };
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Coupon could not be checked.';
      setCouponMessage(message);
      return { ok: false, message };
    } finally {
      setBusyCouponCode('');
    }
  };
  const removeCoupon = () => {
    setCouponMessage('');
    void cart.clearCoupon();
  };
  const summaryBusy = Boolean(busy || busyCouponCode);
  const empty = !cart.loading && !summary?.items.length;
  return <div className={`store-cart-page store-cart-viewport relative flex min-h-[calc(100dvh-65px+16px)] flex-col bg-[#F4EFE6] md:static md:min-h-[calc(100dvh-178px+16px)]${empty ? ' store-cart-page-empty' : ''}`}>
    <StorePageCornerLeaves />
    <div className="relative z-10 flex flex-1 flex-col md:contents">
    <StoreBreadcrumb current="Cart"/>
    {cart.mergeNotes.length > 0 && <div className="store-cart-merge-notes" role="status">{cart.mergeNotes.map((message, index) => <p key={index}>{message}</p>)}</div>}
    {cart.loading && !summary ? <CartPageSkeleton /> : !summary?.items.length ? <div className="store-cart-empty"><span className="mb-2 inline-flex rounded-2xl bg-store-beige p-4 text-store-charcoal" aria-hidden="true"><ShoppingBag size={32} strokeWidth={1.6}/></span><h2 className="store-major-heading"><StoreItalicLastWord text="Your Cart Is Waiting For A Little Inspiration."/></h2><p>Discover something lovely for your home.</p><Link className="store-cart-cta" href="/shop">Explore Shop All</Link></div> : <div className="store-cart-layout">
      <section className="store-cart-items" aria-label="Cart items"><div className="store-cart-items-head"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Your Pieces"/></h2><span>{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</span></div>{summary.items.map(line => <article key={line.itemId ?? line.variantId} className={`store-cart-item transition-opacity duration-150 ${busy === line.variantId ? 'opacity-70' : ''}`}><Link className="store-cart-photo" href={line.product ? `/products/${line.product.slug}` : '/shop'}><StorePhoto url={line.product?.image?.url} alt={line.product?.image?.altText || line.product?.name || 'Unavailable piece'}/></Link><div className="store-cart-item-body"><div className="store-cart-item-top"><div><Link href={line.product ? `/products/${line.product.slug}` : '/shop'} className="store-cart-name">{line.product?.name ?? 'Unavailable piece'}</Link><p className="store-cart-sku">SKU {line.variant?.sku ?? 'unavailable'}</p></div><button className="store-cart-remove" type="button" disabled={busy === line.variantId} onClick={() => void change(line, null)}><Trash2 size={15}/> Remove</button></div>{Array.isArray(line.variant?.attributes) && line.variant.attributes.length > 0 && <p className="store-cart-attributes">{line.variant.attributes.filter(row => row.title && row.value).map(row => `${row.title}: ${row.value}`).join(' · ')}</p>}<div className="store-cart-item-bottom"><div className="store-cart-stepper" role="group" aria-label={`Quantity for ${line.product?.name ?? 'item'}`}><button type="button" aria-label="Decrease quantity" disabled={busy === line.variantId || line.quantity <= 1} onClick={() => void change(line, line.quantity - 1)}><Minus size={15}/></button><output aria-label="Quantity">{line.quantity}</output><button type="button" aria-label="Increase quantity" disabled={busy === line.variantId || !line.variant || line.quantity >= line.variant.stockQuantity} onClick={() => void change(line, line.quantity + 1)}><Plus size={15}/></button></div>{busy === line.variantId ? <span className="skeleton-shimmer inline-block h-5 w-16 rounded" aria-label="Updating line total" /> : <div className="flex flex-col items-end text-right tabular-nums lining-nums"><div className="flex items-baseline justify-end gap-1.5">{line.effectiveUnitPricePaise < line.unitPricePaise && <del className="text-[11px] font-normal text-[#B91C1C]">{rupees(line.unitPricePaise * line.quantity)}</del>}<strong className="store-cart-line-total text-[#4C341E]">{rupees(line.effectiveUnitPricePaise * line.quantity)}</strong></div>{line.quantity > 1 && <span className="text-[11px] text-[#887D70]">{rupees(line.effectiveUnitPricePaise)} × {line.quantity}</span>}</div>}</div>{line.isGiftWrapEligible && <GiftOptionsControl name={line.variantId} selected={line.giftWrapSelected} message={line.giftMessage} pricePaise={line.giftWrapPricePaise} quantity={line.quantity} allowMessage={line.allowGiftMessage} disabled={busy === line.variantId} onChange={(selected, message) => void changeGift(line, selected, message)}/>} {line.warning && <p className="store-cart-warning" role="alert">{line.warning}</p>}</div></article>)}</section>
      <aside className="store-cart-summary rounded-2xl border border-store-charcoal/14 bg-white p-5 shadow-sm sm:p-6" aria-label="Order summary">
        <p className="store-kicker">The details</p>
        <div className="store-cart-summary-head">
          <h2 className="store-section-emphasis"><StoreItalicLastWord text="Order Summary"/></h2>
          <span className="store-cart-count">{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</span>
        </div>
        <div className={`store-cart-totals transition-opacity duration-150 ${summaryBusy ? 'opacity-65' : ''}`}>
          <div><span>Item Total ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})</span><strong className="tabular-nums">{rupees(summary.subtotalPaise)}</strong></div>
          {summary.automaticDiscountPaise > 0 && <div className="text-[#008900]"><span>Product Discount</span><strong className="tabular-nums">−{rupees(summary.automaticDiscountPaise)}</strong></div>}
          {summary.couponDiscountPaise > 0 && <div className="text-[#008900]"><span>{summary.coupon?.code ? `Coupon (${summary.coupon.code})` : 'Coupon'}</span><strong className="tabular-nums">−{rupees(summary.couponDiscountPaise)}</strong></div>}
          {summary.giftWrapTotalPaise > 0 && <div><span>Gift Wrapping</span><strong className="tabular-nums">{rupees(summary.giftWrapTotalPaise)}</strong></div>}
          <div className="store-cart-shipping"><span>Shipping</span><strong>Free</strong></div>
          <div className="store-cart-total !border-t !border-[#E5D6C4] text-[#4C341E]"><span>Estimated Total</span><strong className="tabular-nums font-bold text-[#4C341E]">{rupees(summary.estimatedTotalPaise)}</strong></div>
        </div>
        <CouponsOffersCard
          coupons={availableCoupons}
          appliedCode={summary.coupon?.valid ? summary.coupon.code : null}
          appliedSavingsRupees={Math.round(summary.couponDiscountPaise / 100)}
          busyCode={busyCouponCode}
          couponMessage={couponMessage}
          onApplyCode={c => void applyCouponCode(c)}
          onRemoveCoupon={removeCoupon}
          onOpenDrawer={() => setDrawerOpen(true)}
        />
        {summary.canCheckout ? <Link href="/checkout" className="btn-primary-gradient store-flow-cta store-flow-cta-primary store-cart-checkout whitespace-nowrap py-3.5 text-[16px] font-semibold sm:text-[17px]" onClick={event => { event.preventDefault(); void cart.flushGiftWrites().then(() => router.push('/checkout')).catch(reason => setNotice(reason instanceof Error ? reason.message : 'Gift options could not be saved.')); }}>Proceed to Checkout <ArrowRight size={17} aria-hidden="true" /></Link> : <StoreCTA disabled className="btn-primary-gradient store-cart-checkout whitespace-nowrap py-3.5 text-[16px] font-semibold sm:text-[17px]">Proceed to Checkout <ArrowRight size={17} aria-hidden="true" /></StoreCTA>}
        <p className="store-cart-note"><ShieldCheck size={14} className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Prices &amp; stock verified at checkout · Secure Razorpay payment</span></p>
      </aside>
    </div>}
    {(notice || cart.error) && <p className="store-cart-page-notice" role="status">{notice || cart.error}</p>}
    </div>
    {appliedCoupon && <CouponAppliedPopup key={appliedCoupon.code} coupon={appliedCoupon} onClose={closeCouponPopup} />}
    <CouponsOffersDrawer
      open={drawerOpen}
      coupons={availableCoupons}
      autoOffers={autoOffers}
      appliedCode={summary?.coupon?.valid ? summary.coupon.code : null}
      appliedSavingsRupees={Math.round((summary?.couponDiscountPaise ?? 0) / 100)}
      busyCode={busyCouponCode}
      onClose={() => setDrawerOpen(false)}
      onApplyCode={applyCouponCode}
      onRemoveCoupon={removeCoupon}
    />
  </div>;
}
