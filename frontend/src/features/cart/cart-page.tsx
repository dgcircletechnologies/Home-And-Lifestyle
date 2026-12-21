'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import { useCart, type CartLine } from './cart-provider';
import { GiftOptionsControl } from '../store/gift-options-control';
import { StoreCTA } from '../store/store-cta';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { CouponAppliedPopup, type AppliedCoupon } from './coupon-applied-popup';

export function CartPage() {
  const cart = useCart();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const closeCouponPopup = useCallback(() => setAppliedCoupon(null), []);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');
  const summary = cart.summary;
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
  const apply = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy('coupon'); setCouponMessage('');
    try {
      const result = await cart.applyCoupon(code);
      setCouponMessage(result.coupon?.message ?? 'Coupon could not be applied.');
      if (result.coupon?.valid) setAppliedCoupon({ code: result.coupon.code, savingsPaise: result.couponDiscountPaise, description: result.coupon.description });
    }
    catch (reason) { setCouponMessage(reason instanceof Error ? reason.message : 'Coupon could not be checked.'); }
    finally { setBusy(''); }
  };
  return <div className="store-cart-page">
    <StoreBreadcrumb current="Cart"/>
    {cart.mergeNotes.length > 0 && <div className="store-cart-merge-notes" role="status">{cart.mergeNotes.map((message, index) => <p key={index}>{message}</p>)}</div>}
    {cart.loading && !summary ? <p role="status">Opening your cart…</p> : !summary?.items.length ? <div className="store-cart-empty"><span className="mb-2 inline-flex rounded-2xl bg-store-beige p-4 text-store-charcoal" aria-hidden="true"><ShoppingBag size={32} strokeWidth={1.6}/></span><h2 className="store-major-heading"><StoreItalicLastWord text="Your cart is waiting for a little inspiration."/></h2><p>Discover something lovely for your home.</p><Link className="store-cart-cta" href="/shop">Explore Shop All</Link></div> : <div className="store-cart-layout">
      <section className="store-cart-items" aria-label="Cart items"><div className="store-cart-items-head"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Your pieces"/></h2><span>{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</span></div>{summary.items.map(line => <article key={line.itemId ?? line.variantId} className="store-cart-item"><Link className="store-cart-photo" href={line.product ? `/products/${line.product.slug}` : '/shop'}><StorePhoto url={line.product?.image?.url} alt={line.product?.image?.altText || line.product?.name || 'Unavailable piece'}/></Link><div className="store-cart-item-body"><div className="store-cart-item-top"><div><Link href={line.product ? `/products/${line.product.slug}` : '/shop'} className="store-cart-name">{line.product?.name ?? 'Unavailable piece'}</Link><p className="store-cart-sku">SKU {line.variant?.sku ?? 'unavailable'}</p></div><button className="store-cart-remove" type="button" disabled={busy === line.variantId} onClick={() => void change(line, null)}><Trash2 size={15}/> Remove</button></div>{Array.isArray(line.variant?.attributes) && line.variant.attributes.length > 0 && <p className="store-cart-attributes">{line.variant.attributes.filter(row => row.title && row.value).map(row => `${row.title}: ${row.value}`).join(' · ')}</p>}<div className="store-cart-item-bottom"><div className="store-cart-unit"><strong>{rupees(line.effectiveUnitPricePaise)}</strong>{line.effectiveUnitPricePaise < line.unitPricePaise && <del>{rupees(line.unitPricePaise)}</del>}<small>each</small></div><div className="store-cart-stepper" role="group" aria-label={`Quantity for ${line.product?.name ?? 'item'}`}><button type="button" aria-label="Decrease quantity" disabled={busy === line.variantId || line.quantity <= 1} onClick={() => void change(line, line.quantity - 1)}><Minus size={15}/></button><output aria-label="Quantity">{line.quantity}</output><button type="button" aria-label="Increase quantity" disabled={busy === line.variantId || !line.variant || line.quantity >= line.variant.stockQuantity} onClick={() => void change(line, line.quantity + 1)}><Plus size={15}/></button></div><strong className="store-cart-line-total">{rupees(line.effectiveUnitPricePaise * line.quantity)}</strong></div>{line.isGiftWrapEligible && <GiftOptionsControl name={line.variantId} selected={line.giftWrapSelected} message={line.giftMessage} pricePaise={line.giftWrapPricePaise} quantity={line.quantity} allowMessage={line.allowGiftMessage} disabled={busy === line.variantId} onChange={(selected, message) => void changeGift(line, selected, message)}/>} {line.warning && <p className="store-cart-warning" role="alert">{line.warning}</p>}</div></article>)}</section>
      <aside className="store-cart-summary rounded-2xl border border-store-charcoal/14 bg-white p-5 shadow-sm sm:p-6" aria-label="Order summary">
        <p className="store-kicker">The details</p>
        <div className="store-cart-summary-head">
          <h2 className="store-section-emphasis"><StoreItalicLastWord text="Order summary"/></h2>
          <span className="store-cart-count">{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</span>
        </div>
        <div className="store-cart-totals">
          <div><span>Subtotal ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})</span><strong>{rupees(summary.subtotalPaise)}</strong></div>
          {summary.automaticDiscountPaise > 0 && <div className="store-cart-saving"><span>Product savings</span><strong>−{rupees(summary.automaticDiscountPaise)}</strong></div>}
          {summary.couponDiscountPaise > 0 && <div className="store-cart-saving"><span>Coupon savings</span><strong>−{rupees(summary.couponDiscountPaise)}</strong></div>}
          {summary.items.some(line => line.giftWrapSelected) && <div><span>Gift Wrapping</span><strong>{rupees(summary.giftWrapTotalPaise)}</strong></div>}
          <div className="store-cart-shipping"><span>Shipping</span><strong>Included</strong></div>
          <div className="store-cart-total"><span>Estimated Total</span><strong>{rupees(summary.estimatedTotalPaise)}</strong></div>
        </div>
        <div className="store-cart-coupon">
          <label htmlFor="cart-coupon">Have a coupon?</label>
          {summary.coupon?.valid ? <div className="store-cart-coupon-applied">
            <span><strong>{summary.coupon.code}</strong> · {rupees(summary.coupon.savingsPaise)} saved</span>
            <button type="button" aria-label="Remove" onClick={() => { setCouponMessage(''); setCode(''); void cart.clearCoupon(); }}><X size={16} aria-hidden="true" /></button>
          </div> : <form className={code.trim() ? 'is-ready' : ''} onSubmit={apply}>
            <input id="cart-coupon" value={code} onChange={event => setCode(event.target.value)} placeholder="Enter promo code" maxLength={40} autoComplete="off" />
            <button type="submit" disabled={busy === 'coupon' || !code.trim()}>{busy === 'coupon' ? 'Checking…' : 'Apply'}</button>
          </form>}
          {couponMessage && <p className={summary.coupon?.valid ? 'store-cart-success' : 'store-cart-warning'} role="status">{couponMessage}</p>}
        </div>
        {summary.canCheckout ? <Link href="/checkout" className="btn-primary-gradient store-flow-cta store-flow-cta-primary store-cart-checkout whitespace-nowrap py-3.5 text-[16px] font-semibold sm:text-[17px]" onClick={event => { event.preventDefault(); void cart.flushGiftWrites().then(() => router.push('/checkout')).catch(reason => setNotice(reason instanceof Error ? reason.message : 'Gift options could not be saved.')); }}>Proceed to Checkout <ArrowRight size={17} aria-hidden="true" /></Link> : <StoreCTA disabled className="btn-primary-gradient store-cart-checkout whitespace-nowrap py-3.5 text-[16px] font-semibold sm:text-[17px]">Proceed to Checkout <ArrowRight size={17} aria-hidden="true" /></StoreCTA>}
        <p className="store-cart-note"><ShieldCheck size={14} aria-hidden="true" /><span>Prices &amp; stock verified at checkout · Secure Razorpay payment</span></p>
      </aside>
    </div>}
    {(notice || cart.error) && <p className="store-cart-page-notice" role="status">{notice || cart.error}</p>}
    {appliedCoupon && <CouponAppliedPopup key={appliedCoupon.code} coupon={appliedCoupon} onClose={closeCouponPopup} />}
  </div>;
}
