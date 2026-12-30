'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { PaymentStatusBanner } from '../../components/payment-status';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../auth/provider';
import { addressesApi, addressLines, type Address, type AddressInput } from '../addresses/addresses-api';
import { AddressForm } from '../addresses/address-form';
import { useCart, type CartSummary } from '../cart/cart-provider';
import { CouponAppliedPopup, type AppliedCoupon } from '../cart/coupon-applied-popup';
import { CouponsOffersCard } from '../cart/coupons-offers-card';
import { CouponsOffersDrawer } from '../cart/coupons-offers-drawer';
import type { AutoOffer, AvailableCoupon, AvailableCouponsResponse } from '../cart/coupons-offers-types';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import { StoreCTA } from '../store/store-cta';
import { GiftOptionsControl } from '../store/gift-options-control';
import { ordersApi } from '../orders/orders-api';
import { openPayment } from '../orders/razorpay-checkout';

type Mode = 'cart' | 'direct';
function AddressPicker({ title, addresses, selected, onSelect, onAdd, name }: { title: string; addresses: Address[]; selected: string; onSelect: (id: string) => void; onAdd: () => void; name: string }) {
  return <section className="store-checkout-address-section"><div className="store-checkout-section-head"><h2 className="store-section-emphasis"><StoreItalicLastWord text={title}/></h2><Link href="/account/addresses">Manage addresses</Link></div>{addresses.length ? <div className="store-checkout-address-options" role="radiogroup" aria-label={title}>{addresses.map(address => <label key={address.id} className="store-checkout-address-option" data-selected={selected === address.id}><input type="radio" name={name} value={address.id} checked={selected === address.id} onChange={() => onSelect(address.id)}/><span className="store-checkout-address-copy"><span className="store-checkout-address-title"><strong>{address.fullName}</strong>{address.label && <em>{address.label}</em>}{address.isDefault && <small>Default</small>}</span><span>{addressLines(address).join(', ')}</span><span>+91 {address.phone}</span></span></label>)}</div> : <p className="store-checkout-address-empty">No saved addresses yet. Add one to continue.</p>}<button type="button" className="store-checkout-add" onClick={onAdd}>+ Add New Address</button></section>;
}

export function CheckoutPage() {
  const router = useRouter();
  const params = useSearchParams();
  const auth = useAuth();
  const cart = useCart();
  const mergeGuestAfterLogin = cart.mergeGuestAfterLogin;
  const appliedCouponCode = cart.couponCode;
  const query = params.toString();
  const mode: Mode = params.get('mode') === 'direct' ? 'direct' : 'cart';
  const requestedVariantId = params.get('variantId') ?? '';
  const requestedQuantity = params.get('quantity') ?? '1';
  const checkoutUrl = `/checkout${query ? `?${query}` : ''}`;
  const [summary, setSummary] = useState<CartSummary | null>(null);
  const [directCouponCode, setDirectCouponCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [busyCouponCode, setBusyCouponCode] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<AvailableCoupon[]>([]);
  const [autoOffers, setAutoOffers] = useState<AutoOffer[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const giftDrafts = useRef<Record<string, string>>({});
  const [summaryError, setSummaryError] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressError, setAddressError] = useState('');
  const [shippingAddressId, setShippingAddressId] = useState('');
  const [billingAddressId, setBillingAddressId] = useState('');
  const [sameBilling, setSameBilling] = useState(true);
  const [addingFor, setAddingFor] = useState<'shipping' | 'billing' | null>(null);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [launchedOrderId, setLaunchedOrderId] = useState('');
  const customer = auth.status === 'authenticated' && auth.user?.role === 'CUSTOMER';

  const refreshAddresses = useCallback(async () => {
    const rows = await addressesApi.list(); setAddresses(rows); setAddressError('');
    const first = rows.find(row => row.isDefault) ?? rows[0];
    setShippingAddressId(current => rows.some(row => row.id === current) ? current : first?.id ?? '');
    setBillingAddressId(current => rows.some(row => row.id === current) ? current : first?.id ?? '');
    return rows;
  }, []);

  useEffect(() => {
    if (!customer) return;
    let live = true;
    addressesApi.list().then(rows => { if (!live) return; setAddresses(rows); const first = rows.find(row => row.isDefault) ?? rows[0]; setShippingAddressId(first?.id ?? ''); setBillingAddressId(first?.id ?? ''); }).catch(reason => { if (live) setAddressError(reason instanceof Error ? reason.message : 'Addresses could not be loaded.'); });
    return () => { live = false; };
  }, [customer, auth.user?.id]);

  useEffect(() => {
    if (!customer) return;
    let live = true;
    (async () => {
      setSummaryLoading(true); setSummaryError('');
      try {
        let next: CartSummary;
        if (mode === 'direct') {
          setSummary(null);
          setDirectCouponCode('');
          const quantity = Number(requestedQuantity);
          if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedVariantId) || !/^[1-9][0-9]*$/.test(requestedQuantity) || !Number.isInteger(quantity) || quantity > 1000000) throw Error('This direct order link is invalid. Choose a piece again.');
          next = await api<CartSummary>('checkout/preview', { method: 'POST', body: { items: [{ variantId: requestedVariantId, quantity }] } });
        } else {
          await mergeGuestAfterLogin();
          const code = appliedCouponCode || window.sessionStorage.getItem('hl_cart_coupon_v1');
          next = await api<CartSummary>(`cart${code ? `?couponCode=${encodeURIComponent(code)}` : ''}`);
        }
        if (live) setSummary(next);
      } catch (reason) { if (live) setSummaryError(reason instanceof Error ? reason.message : 'Order details could not be loaded.'); }
      finally { if (live) setSummaryLoading(false); }
    })();
    return () => { live = false; };
  }, [customer, auth.user?.id, mode, query, requestedVariantId, requestedQuantity, appliedCouponCode, mergeGuestAfterLogin]);

  useEffect(() => {
    if (!customer || !summary?.items.length) return;
    let live = true;
    const cartTotal = Math.round((summary.subtotalPaise - summary.automaticDiscountPaise) / 100);
    const itemQuery = mode === 'direct' ? `&variantId=${encodeURIComponent(requestedVariantId)}&quantity=${encodeURIComponent(requestedQuantity)}` : '';
    api<AvailableCouponsResponse>(`coupons/available?cartTotal=${cartTotal}${itemQuery}`)
      .then(result => { if (live) { setAvailableCoupons(result.coupons ?? []); setAutoOffers(result.autoOffers ?? []); } })
      .catch(() => { if (live) { setAvailableCoupons([]); setAutoOffers([]); } });
    return () => { live = false; };
  }, [customer, mode, requestedVariantId, requestedQuantity, summary?.subtotalPaise, summary?.automaticDiscountPaise, summary?.items.length]);

  const previewDirect = (items: CartSummary['items'], couponCode?: string) => api<CartSummary>('checkout/preview', {
    method: 'POST',
    body: {
      items: items.map(item => ({ variantId: item.variantId, quantity: item.quantity, giftWrapSelected: item.giftWrapSelected, giftMessage: item.giftMessage })),
      ...(couponCode ? { couponCode } : {}),
    },
  });

  const applyCouponCode = async (code: string): Promise<{ ok: boolean; message?: string }> => {
    const normalized = code.trim().toUpperCase();
    if (!normalized || !summary) return { ok: false, message: 'Enter a coupon code.' };
    setBusyCouponCode(normalized); setCouponMessage('');
    try {
      const result = mode === 'direct' ? await previewDirect(summary.items, normalized) : await cart.applyCoupon(normalized);
      if (!result.coupon?.valid) {
        const message = result.coupon?.message ?? 'Coupon could not be applied.';
        setCouponMessage(message);
        return { ok: false, message };
      }
      setSummary(result);
      if (mode === 'direct') setDirectCouponCode(result.coupon.code);
      setAppliedCoupon({ code: result.coupon.code, savingsPaise: result.couponDiscountPaise, description: result.coupon.description });
      return { ok: true };
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Coupon could not be checked.';
      setCouponMessage(message);
      return { ok: false, message };
    } finally { setBusyCouponCode(''); }
  };

  const removeCoupon = async () => {
    if (!summary) return;
    setCouponMessage(''); setBusyCouponCode(summary.coupon?.code ?? 'removing');
    try {
      if (mode === 'direct') {
        const next = await previewDirect(summary.items);
        setSummary(next); setDirectCouponCode('');
      } else {
        await cart.clearCoupon();
        setSummary(await api<CartSummary>('cart'));
      }
    } catch (reason) { setCouponMessage(reason instanceof Error ? reason.message : 'Coupon could not be removed.'); }
    finally { setBusyCouponCode(''); }
  };

  const changeGift = async (variantId: string, selected: boolean, message: string | null) => {
    if (!summary) return;
    const current = summary;
    const items = current.items.map(item => item.variantId === variantId ? { ...item, giftWrapSelected: selected, giftMessage: selected ? message : null } : item);
    const giftWrapTotalPaise = items.reduce((total, item) => total + (item.giftWrapSelected ? item.giftWrapPricePaise * item.quantity : 0), 0);
    setSummary({ ...current, items, giftWrapTotalPaise, estimatedTotalPaise: current.estimatedTotalPaise - (current.giftWrapTotalPaise ?? 0) + giftWrapTotalPaise });
    setSummaryError('');
    try {
      let next: CartSummary;
      if (mode === 'direct') {
        next = await previewDirect(items, directCouponCode || undefined);
        if (directCouponCode && !next.coupon?.valid) { setDirectCouponCode(''); next = await previewDirect(items); setCouponMessage('The coupon no longer applies to this order.'); }
      }
      else {
        const line = current.items.find(item => item.variantId === variantId)!;
        await cart.setGift(line, selected, message);
        const code = current.coupon?.valid ? current.coupon.code : null;
        next = await api<CartSummary>(`cart${code ? `?couponCode=${encodeURIComponent(code)}` : ''}`);
      }
      setSummary(next);
    } catch (reason) { setSummary(current); setSummaryError(reason instanceof Error ? reason.message : 'Gift options could not be updated.'); }
  };
  const saveAddress = async (input: AddressInput) => {
    const created = await addressesApi.create(input);
    setAddresses(current => [...current.map(row => created.isDefault ? { ...row, isDefault: false } : row), created].sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.id.localeCompare(b.id)));
    if (addingFor === 'shipping') setShippingAddressId(created.id);
    else setBillingAddressId(created.id);
    setAddingFor(null);
    void refreshAddresses().catch(() => setAddressError('Address saved, but the latest list could not be loaded. Retry to refresh.'));
  };
  const selectedBillingAddressId = sameBilling ? shippingAddressId : billingAddressId;
  const directSelectionCurrent = mode !== 'direct' || (summary?.items.length === 1 && summary.items[0].variantId === requestedVariantId && summary.items[0].quantity === Number(requestedQuantity));
  const checkoutDraft = { mode, items: summary?.items.map(row => ({ variantId: row.variantId, quantity: row.quantity })) ?? [], couponCode: summary?.coupon?.valid ? summary.coupon.code : null, shippingAddressId, billingAddressId: selectedBillingAddressId };
  const proceed = async () => {
    if (paymentBusy || summaryLoading || busyCouponCode || !directSelectionCurrent || !summary?.canCheckout || !checkoutDraft.shippingAddressId || !checkoutDraft.billingAddressId) return;
    setPaymentBusy(true); setPaymentError('');
    try {
      if (mode === 'cart') await cart.flushGiftWrites();
      const selectedGift = (variantId: string, selected: boolean, saved: string | null) => selected ? (giftDrafts.current[variantId]?.trim().slice(0, 250) || saved || null) : null;
      const launch = await ordersApi.checkout(mode === 'direct' ? { mode: 'DIRECT', shippingAddressId, billingAddressId: selectedBillingAddressId, variantId: requestedVariantId, quantity: Number(requestedQuantity), ...(checkoutDraft.couponCode ? { couponCode: checkoutDraft.couponCode } : {}), giftWrapSelected: summary.items[0]?.giftWrapSelected ?? false, giftMessage: selectedGift(requestedVariantId, summary.items[0]?.giftWrapSelected ?? false, summary.items[0]?.giftMessage ?? null) } : { mode: 'CART', shippingAddressId, billingAddressId: selectedBillingAddressId, ...(checkoutDraft.couponCode ? { couponCode: checkoutDraft.couponCode } : {}), giftOptions: summary.items.filter(item => item.isGiftWrapEligible).map(item => ({ variantId: item.variantId, giftWrapSelected: item.giftWrapSelected, giftMessage: selectedGift(item.variantId, item.giftWrapSelected, item.giftMessage) })) });
      setLaunchedOrderId(launch.orderId);
      await openPayment(launch, id => router.push(`/checkout/result?orderId=${encodeURIComponent(id)}`), mode === 'cart' ? cart.refresh : undefined);
    } catch (error) { setPaymentError(error instanceof ApiError && ['RAZORPAY_NOT_CONFIGURED', 'RAZORPAY_CONFIG_INVALID'].includes(error.code) ? 'Online payment is temporarily unavailable. Please try again later.' : error instanceof Error ? error.message : 'Payment could not be started.'); }
    finally { setPaymentBusy(false); }
  };

  if (auth.status === 'initializing') return <div className="store-checkout-page" role="status">Preparing checkout…</div>;
  if (auth.status === 'error') return <div className="store-checkout-page" role="alert"><h1 className="store-editorial-title"><StoreItalicLastWord text="We Couldn’t Restore Your Session."/></h1><p>{auth.error}</p><StoreCTA onClick={auth.retryInitialization}>Try again</StoreCTA></div>;
  if (!customer) return <div className="store-checkout-page"><nav className="store-breadcrumb" aria-label="Breadcrumb"><Link href="/shop">Shop All</Link><span aria-hidden="true">/</span><span aria-current="page">Checkout</span></nav><section className="store-checkout-gate"><p className="store-kicker !text-[10px] sm:!text-[11px] font-semibold tracking-[0.18em] uppercase !text-[#8B5E3C]">One little step</p><h1 className="store-editorial-title"><StoreItalicLastWord text="Make Yourself At Home."/></h1><p className="mt-3 max-w-md !text-[13.5px] !leading-[1.5] !text-[#6B6258] sm:!text-[14.5px]">Log in or create an account to choose your addresses and continue to checkout. Your selected pieces will be here when you return.</p><div className="!mt-5 !mb-0 flex flex-wrap gap-2.5"><StoreCTA href={`/login?returnTo=${encodeURIComponent(checkoutUrl)}`} className="!h-10 !min-h-0 !px-5 !py-0 !text-[13px] font-semibold sm:!h-11 sm:!text-sm">Log In</StoreCTA><StoreCTA href={`/register?returnTo=${encodeURIComponent(checkoutUrl)}`} variant="secondary" className="!h-10 !min-h-0 !px-5 !py-0 !text-[13px] font-semibold sm:!h-11 sm:!text-sm">Create Account</StoreCTA></div><small className="mt-3 block !text-[11.5px] !leading-snug !text-[#887D70] sm:!text-xs">New accounts need email verification before sign in.</small></section></div>;
  if (summaryLoading && !summary) return <div className="store-checkout-page" role="status">Preparing your order summary…</div>;
  if (summaryError || !summary) return <div className="store-checkout-page store-checkout-failure"><h1 className="store-editorial-title"><StoreItalicLastWord text="We Couldn’t Prepare This Order."/></h1><p role="alert">{summaryError}</p><StoreCTA href={mode === 'cart' ? '/cart' : '/shop'}>Choose your pieces</StoreCTA></div>;
  if (!summary.items.length) return <div className="store-checkout-page store-checkout-failure"><h1 className="store-editorial-title"><StoreItalicLastWord text={mode === 'cart' ? 'Your Cart Is Empty.' : 'This Piece Is Unavailable.'}/></h1><p>Choose a piece to continue.</p><StoreCTA href="/shop">Explore Shop All</StoreCTA></div>;
  if (summary.items.some(item => item.warning)) return <div className="store-checkout-page store-checkout-failure"><h1 className="store-editorial-title"><StoreItalicLastWord text="Check Your Pieces Before Continuing."/></h1>{summary.items.filter(item => item.warning).map(item => <p key={item.variantId} role="alert">{item.warning}</p>)}<StoreCTA href={mode === 'cart' ? '/cart' : '/shop'}>{mode === 'cart' ? 'Edit cart' : 'Back to Shop All'}</StoreCTA></div>;
  return <div className="store-checkout-page"><nav className="store-breadcrumb" aria-label="Breadcrumb"><Link href={mode === 'cart' ? '/cart' : '/shop'}>{mode === 'cart' ? 'Cart' : 'Shop All'}</Link><span aria-hidden="true">/</span><span aria-current="page">Checkout</span></nav><div className="store-flow-heading"><p className="store-kicker">Almost yours</p><h1 className="store-editorial-title">Checkout</h1><p>{mode === 'direct' ? 'Review your selected piece and choose where it should go.' : 'Review your cart and choose where your pieces should go.'}</p></div><div className="store-checkout-layout"><div className="store-checkout-addresses">
      {addressError && <p className="store-form-error" role="alert">{addressError} <button type="button" onClick={() => void refreshAddresses()}>Retry</button></p>}
      <AddressPicker title="Shipping Address" addresses={addresses} selected={shippingAddressId} onSelect={setShippingAddressId} onAdd={() => setAddingFor('shipping')} name="shipping-address"/>
      {addingFor === 'shipping' && <AddressForm title="New Shipping Address" onSave={saveAddress} onCancel={() => setAddingFor(null)}/>}
      <section className="store-checkout-billing"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Billing Address"/></h2><label><input type="checkbox" checked={sameBilling} onChange={event => setSameBilling(event.target.checked)}/> Billing address same as shipping address</label></section>
      {!sameBilling && <><AddressPicker title="Choose Billing Address" addresses={addresses} selected={billingAddressId} onSelect={setBillingAddressId} onAdd={() => setAddingFor('billing')} name="billing-address"/>{addingFor === 'billing' && <AddressForm title="New Billing Address" onSave={saveAddress} onCancel={() => setAddingFor(null)}/>}</>}
    </div><aside className="store-checkout-summary" aria-label="Order summary"><div className="store-checkout-summary-head"><p className="store-kicker">Your pieces</p><h2 className="store-section-emphasis"><StoreItalicLastWord text="Order Summary"/></h2>{mode === 'cart' && <Link href="/cart">Edit items or coupons →</Link>}</div><div className="store-checkout-lines">{summary.items.map(item => <div key={item.variantId} className="store-checkout-line"><div className="store-checkout-line-photo"><StorePhoto url={item.product?.image?.url} alt={item.product?.image?.altText || item.product?.name || 'Selected piece'}/></div><div><strong>{item.product?.name}</strong><small>SKU {item.variant?.sku} · Qty {item.quantity}</small>{Array.isArray(item.variant?.attributes) && item.variant.attributes.length > 0 && <small>{item.variant.attributes.filter(row => row.title && row.value).map(row => `${row.title}: ${row.value}`).join(' · ')}</small>}<span className="font-sans tabular-nums lining-nums">{rupees(item.effectiveUnitPricePaise)}{item.effectiveUnitPricePaise < item.unitPricePaise && <del>{rupees(item.unitPricePaise)}</del>} × {item.quantity}</span></div><b className="font-sans tabular-nums lining-nums">{rupees(item.effectiveUnitPricePaise * item.quantity)}</b>{item.isGiftWrapEligible && <div className="col-span-full"><GiftOptionsControl name={`checkout-${item.variantId}`} selected={item.giftWrapSelected} message={item.giftMessage} pricePaise={item.giftWrapPricePaise} quantity={item.quantity} allowMessage={item.allowGiftMessage} disabled={paymentBusy} onChange={(selected, message) => void changeGift(item.variantId, selected, message)} onDraftChange={draft => { giftDrafts.current[item.variantId] = draft; }}/></div>}</div>)}</div><div className="store-checkout-breakdown font-sans tabular-nums lining-nums"><div><span>Item Total</span><strong>{rupees(summary.subtotalPaise)}</strong></div>{summary.automaticDiscountPaise > 0 && <div className="text-[#008900]"><span>Product Discount</span><strong>−{rupees(summary.automaticDiscountPaise)}</strong></div>}{summary.coupon?.valid && summary.couponDiscountPaise > 0 && <div className="text-[#008900]"><span>{`Coupon (${summary.coupon.code})`}</span><strong>−{rupees(summary.couponDiscountPaise)}</strong></div>}{summary.giftWrapTotalPaise > 0 && <div><span>Gift Wrapping</span><strong className="tabular-nums">{rupees(summary.giftWrapTotalPaise)}</strong></div>}<div><span>Shipping</span><span>Free</span></div><section className="min-w-0"><CouponsOffersCard coupons={availableCoupons} appliedCode={summary.coupon?.valid ? summary.coupon.code : null} appliedSavingsRupees={Math.round(summary.couponDiscountPaise / 100)} busyCode={busyCouponCode} couponMessage={couponMessage} onApplyCode={code => void applyCouponCode(code)} onRemoveCoupon={() => void removeCoupon()} onOpenDrawer={() => setDrawerOpen(true)} /></section><div className="store-checkout-total !border-t !border-[#E5D6C4] text-[#4C341E]"><span>Order Total</span><strong className="font-bold text-[#4C341E]">{rupees(summary.estimatedTotalPaise)}</strong></div></div><StoreCTA disabled={paymentBusy || summaryLoading || !directSelectionCurrent || Boolean(busyCouponCode) || !checkoutDraft.shippingAddressId || !checkoutDraft.billingAddressId || !summary.canCheckout} onClick={() => void proceed()} className="store-checkout-payment">{paymentBusy ? 'Opening payment…' : 'Proceed to Payment'}</StoreCTA><p className="store-checkout-helper">{!checkoutDraft.shippingAddressId || !checkoutDraft.billingAddressId ? 'Choose shipping and billing addresses to continue.' : 'Secure online payment via Razorpay.'}</p>{summaryError && <p className="store-form-error" role="alert">{summaryError}</p>}{paymentError && <PaymentStatusBanner status="failed" title="Payment couldn't be started." description={<>{paymentError}{launchedOrderId && <> <Link href={`/account/orders/${launchedOrderId}`} className="font-semibold underline underline-offset-2">View this order</Link></>}</>} /> }<p className="store-checkout-estimate">Prices and stock are checked again when payment begins.</p></aside></div>{appliedCoupon && <CouponAppliedPopup key={appliedCoupon.code} coupon={appliedCoupon} onClose={() => setAppliedCoupon(null)} />}<CouponsOffersDrawer open={drawerOpen} coupons={availableCoupons} autoOffers={autoOffers} appliedCode={summary.coupon?.valid ? summary.coupon.code : null} appliedSavingsRupees={Math.round(summary.couponDiscountPaise / 100)} busyCode={busyCouponCode} onClose={() => setDrawerOpen(false)} onApplyCode={applyCouponCode} onRemoveCoupon={() => void removeCoupon()} returnLabel="View Checkout" backLabel="Back to checkout" /></div>;
}
