'use client';
import { Download, Gift } from 'lucide-react';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { CopyValueButton, PaymentOutcomeCard, PaymentStatusBanner } from '../../components/payment-status';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useCart } from '../cart/cart-provider';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import { StoreCTA } from '../store/store-cta';
import { BrandLoader } from '../../components/branded-loader';
import { useReportPageLoading } from '../../components/page-load-context';
import { openPayment } from './razorpay-checkout';
import { canStartReturn, ordersApi, type CustomerOrder, type OrderReturnsResponse } from './orders-api';
import { ReturnModal } from './return-modal';
import { OrderReturnsSection } from './return-status-card';
import { CancelOrderModal, cancelReasons } from './cancel-order-modal';

const dateTime = (value: string) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(value));
function readable(value: unknown) { if (!value || typeof value !== 'object' || Array.isArray(value)) return null; const row = value as Record<string, unknown>; const text = (key: string) => typeof row[key] === 'string' ? row[key] as string : ''; return <><strong>{text('recipient')}</strong><span>{[text('line1'), text('line2'), text('city'), text('state'), text('pinCode')].filter(Boolean).join(', ')}</span><span className="tabular-nums">+91 {text('phone')}</span></>; }
const ORDER_STATUS_TONES: Record<string, string> = {
  DELIVERED: 'text-[#4A6343]',
  SHIPPED: 'text-[#3A5B78]',
  OUT_FOR_DELIVERY: 'text-[#3A5B78]',
  CONFIRMED: 'text-[#1E5F74]',
  ACCEPTED: 'text-[#1E5F74]',
  PROCESSING: 'text-[#1E5F74]',
  READY_TO_SHIP: 'text-[#1E5F74]',
  NEW: 'text-[#1E5F74]',
  ORDER_PLACED: 'text-[#1E5F74]',
  PENDING: 'text-[#334155]',
  PENDING_PAYMENT: 'text-[#334155]',
  AWAITING_PAYMENT: 'text-[#334155]',
  ON_HOLD: 'text-[#334155]',
  CANCELLED: 'text-[#A63D32]',
  REJECTED: 'text-[#A63D32]',
  FAILED: 'text-[#A63D32]',
  EXCEPTION: 'text-[#A63D32]',
  PAYMENT_EXCEPTION: 'text-[#A63D32]',
};

const PAYMENT_STATUS_TONES: Record<string, string> = {
  PAID: 'text-[#4A6343]',
  SUCCEEDED: 'text-[#4A6343]',
  CAPTURED: 'text-[#4A6343]',
  SUCCESS: 'text-[#4A6343]',
  PENDING: 'text-[#334155]',
  UNPAID: 'text-[#334155]',
  FAILED: 'text-[#A63D32]',
  EXCEPTION: 'text-[#A63D32]',
  PAYMENT_EXCEPTION: 'text-[#A63D32]',
  REFUNDED: 'text-[#3A5B78]',
  PARTIALLY_REFUNDED: 'text-[#3A5B78]',
};

const PAYMENT_LABELS: Record<string, string> = {
  SUCCEEDED: 'Paid',
  PAID: 'Paid',
  CAPTURED: 'Paid',
  SUCCESS: 'Paid',
  PENDING: 'Pending',
  UNPAID: 'Pending',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
  PARTIALLY_REFUNDED: 'Partially Refunded',
  EXCEPTION: 'Needs attention',
};

export function effectivePaymentStatus(order: Pick<CustomerOrder, 'paymentStatus' | 'payments'>): string {
  const latest = order.payments?.[0]?.status;
  if (latest === 'REFUNDED' || latest === 'PARTIALLY_REFUNDED') return latest;
  return order.paymentStatus;
}

export function StatusBadge({ value, payment = false, className = '' }: { value: string; payment?: boolean; className?: string }) {
  const key = value.toUpperCase();
  const label = payment ? PAYMENT_LABELS[key] ?? value.replaceAll('_', ' ') : value.replaceAll('_', ' ').toLowerCase();
  const tone = (payment ? PAYMENT_STATUS_TONES[key] : ORDER_STATUS_TONES[key]) ?? 'text-[#25221F]';
  return (
    <span
      data-status={value}
      className={`inline-flex items-center border-0 bg-transparent p-0 font-semibold leading-none tracking-[0.01em] whitespace-nowrap ${payment ? '' : 'capitalize'} ${tone} ${className || 'text-[14px] sm:text-[15px]'}`}
    >
      {label}
    </span>
  );
}
export function RetryPayment({ order, onError, className = '' }: { order: CustomerOrder; onError: (message: string) => void; className?: string }) {
  const [busy, setBusy] = useState(false); const router = useRouter(); const cart = useCart();
  if (!['PENDING', 'FAILED'].includes(order.paymentStatus) || order.status !== 'PENDING_PAYMENT') return null;
  const retry = async () => { setBusy(true); onError(''); try { const launch = await ordersApi.retry(order.id); await openPayment(launch, id => router.push(`/checkout/result?orderId=${encodeURIComponent(id)}&attempt=${Date.now()}`), cart.refresh); } catch (error) { onError(error instanceof Error ? error.message : 'Payment could not be retried.'); } finally { setBusy(false); } };
  return <StoreCTA disabled={busy} onClick={() => void retry()} className={className}>{busy ? 'Opening payment…' : 'Retry Payment'}</StoreCTA>;
}

function PaymentFeedback({ order, result, onError }: { order: CustomerOrder; result: boolean; onError: (message: string) => void }) {
  const paid = order.paymentStatus === 'PAID';
  const failed = order.paymentStatus === 'FAILED';
  if (paid || failed) {
    if (!result) return <PaymentStatusBanner status={paid ? 'success' : 'failed'} description={paid ? 'Your payment is confirmed and your order is being prepared.' : order.payments[0]?.failureReason ?? 'Review this order for next steps.'} className="my-5" />;
    const primary = paid ? (
      <Link href="/account/orders" className="btn-primary-gradient inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 py-3 text-center text-[15px] font-semibold text-white">View My Orders</Link>
    ) : ['PENDING', 'FAILED'].includes(order.paymentStatus) && order.status === 'PENDING_PAYMENT' ? (
      <RetryPayment order={order} onError={onError} className="btn-primary-gradient !min-h-12 !w-full !rounded-full !px-6 !py-3 !text-[15px] !font-semibold !text-white" />
    ) : (
      <Link href="/account/orders" className="btn-primary-gradient inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 py-3 text-center text-[15px] font-semibold text-white">View My Orders</Link>
    );
    const secondary = <Link href={paid ? '/shop' : `/account/orders/${order.id}`} className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[#D5BCA1] bg-white px-6 py-3 text-center text-[15px] font-semibold text-[#25221F] transition-colors hover:bg-[#FAF6F1]">{paid ? 'Continue Shopping' : 'View Order Details'}</Link>;
    return <PaymentOutcomeCard status={paid ? 'success' : 'failed'} orderNumber={order.orderNumber} amountPaise={paid ? (order.paidAmountPaise || order.totalPaise) : order.totalPaise} paymentId={paid ? order.payments[0]?.providerPaymentId : null} failureReason={failed ? order.payments[0]?.failureReason : null} actions={<>{primary}{secondary}</>} />;
  }
  if (!result) return null;
  const exception = order.paymentStatus === 'EXCEPTION';
  return <div className="store-payment-banner" data-result={exception ? 'exception' : 'pending'} role={exception ? 'alert' : 'status'}><p className="store-kicker tabular-nums">Order {order.orderNumber}</p><h1>{exception ? 'Payment Needs Attention' : 'Payment Pending Confirmation'}</h1><p>{exception ? 'A payment was captured, but this order needs manual resolution. Please contact the store before trying again.' : 'We are waiting for confirmation from the payment gateway. Please check back shortly.'}</p></div>;
}

export function OrderDetails({ id, result = false }: { id: string; result?: boolean }) {
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [returnsData, setReturnsData] = useState<OrderReturnsResponse | null>(null);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [returnsError, setReturnsError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReturns = useCallback(async () => {
    try {
      const data = await ordersApi.getReturns(id);
      setReturnsData(data);
      setReturnsError('');
    } catch (cause) {
      setReturnsError(cause instanceof Error ? cause.message : 'Returns could not be loaded.');
    }
  }, [id]);

  useEffect(() => {
    let live = true;
    Promise.all([ordersApi.detail(id), ordersApi.getReturns(id).catch(cause => { setReturnsError(cause instanceof Error ? cause.message : 'Returns could not be loaded.'); return null; })])
      .then(([row, ret]) => {
        if (!live) return;
        setOrder(row);
        if (ret) setReturnsData(ret);
      })
      .catch(reason => {
        if (live) setError(reason instanceof Error ? reason.message : 'Order could not be loaded.');
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [id]);

  useEffect(() => { if (!result || !['PENDING', 'FAILED'].includes(order?.paymentStatus ?? '')) return; const timer = window.setInterval(() => { void ordersApi.detail(id).then(setOrder).catch(() => undefined); }, 4000); return () => window.clearInterval(timer); }, [id, order?.paymentStatus, result]);
  useReportPageLoading(loading && !order);
  if (loading && !order) return <BrandLoader fullScreen />;
  if (!order) return <div className="store-order-page"><h1 className="store-editorial-title"><StoreItalicLastWord text="We Couldn’t Find This Order."/></h1><p role="alert">{error}</p><Link href="/account/orders" className="btn-primary-gradient inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold">View My Orders</Link></div>;
  const canReturn = canStartReturn(returnsData);
  const canDownloadInvoice = order.paymentStatus === 'PAID' || ['CONFIRMED', 'ACCEPTED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status);
  const isRetryEligible = ['PENDING', 'FAILED'].includes(order.paymentStatus) && order.status === 'PENDING_PAYMENT';
  return <div className="store-order-page"><nav className="store-breadcrumb" aria-label="Breadcrumb"><Link href="/account/orders">← My Orders</Link><span aria-hidden="true">/</span><span aria-current="page" className="tabular-nums">{order.orderNumber}</span></nav><PaymentFeedback order={order} result={result} onError={setError} />
    {!result && <div className="store-flow-heading !mb-3 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="store-kicker">Your order</p>
        <h1 className="store-editorial-title tabular-nums"><span className="inline-flex w-full min-w-0 items-center gap-2 align-middle sm:w-auto sm:max-w-full"><span className="min-w-0 truncate" title={order.orderNumber}>{order.orderNumber}</span><CopyValueButton label="Order ID" value={order.orderNumber}/></span></h1>
        <p className="mt-1 text-[13px] text-[#887D70]">Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>
      {canDownloadInvoice && (
        <Link
          href={`/account/orders/${order.id}/invoice`}
          className="store-order-invoice-btn inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#FFFFFF] border border-[#D5BCA1] text-[#4C341E] text-[12.5px] font-medium hover:border-[#8B5E3C] hover:bg-[#FAF6F1] whitespace-nowrap shrink-0 no-underline transition-colors"
        >
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">Invoice</span>
          <span className="hidden sm:inline">Download Invoice</span>
        </Link>
      )}
    </div>}
    <div className="store-order-meta"><div><small className="text-[11px] text-[#887D70] leading-tight">Order status</small><StatusBadge value={order.status} className="text-[13px] md:text-[13.5px] font-semibold leading-snug"/></div><div><small className="text-[11px] text-[#887D70] leading-tight">Payment status</small><StatusBadge value={effectivePaymentStatus(order)} payment className="text-[13px] md:text-[13.5px] font-semibold leading-snug"/></div><div><small className="text-[11px] text-[#887D70] leading-tight">Order total</small><strong className="tabular-nums text-[13px] md:text-[13.5px] font-semibold leading-snug text-[#4C341E]">{rupees(order.totalPaise)}</strong></div></div>
    <div className="store-order-layout"><div><section className="store-order-timeline" aria-label="Order Status History"><div className="store-order-timeline-head"><div><p className="store-kicker">Your journey</p><h2 className="store-section-emphasis"><StoreItalicLastWord text="Order Status History"/></h2></div><StatusBadge value={order.status} className="offer-fade-pulse text-[12px] font-medium"/></div><ol className="pl-2 sm:pl-4">{order.statusHistory.map((event, index) => <li key={event.id} className={index === order.statusHistory.length - 1 ? 'is-current' : ''}><span className="store-order-timeline-dot" aria-hidden="true">{index === order.statusHistory.length - 1 && <><span className="store-offers-live-ping absolute inline-flex h-full w-full rounded-full bg-[linear-gradient(120deg,#25221F_0%,#5A3B24_50%,#8B5E3C_100%)] opacity-60 animate-ping motion-reduce:animate-none"/><span className="store-offers-live-dot relative inline-flex h-2 w-2 rounded-full bg-[linear-gradient(120deg,#25221F_0%,#5A3B24_50%,#8B5E3C_100%)]"/></>}</span><div><strong>{event.label}</strong><time dateTime={event.createdAt}>{dateTime(event.createdAt)} IST</time>{event.note && <p>{event.note}</p>}</div></li>)}</ol></section><section className="store-order-section"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Pieces In This Order"/></h2><div className="pl-2 sm:pl-4">{order.lines.map(line => <div className="store-order-line" key={line.id}><div className="store-order-photo shrink-0"><StorePhoto url={line.image?.url} alt={line.image?.altText || line.productName}/></div><div><strong>{line.productName}</strong><small>SKU {line.sku} · Qty {line.quantity}</small>{Array.isArray(line.attributes) && line.attributes.length > 0 && <small>{line.attributes.filter(pair => pair.title && pair.value).map(pair => `${pair.title}: ${pair.value}`).join(' · ')}</small>}{line.giftWrapEnabled && <div className="mt-3 rounded-xl border border-[#E5D6C4] border-l-4 border-l-[#8B5E3C] bg-[#FBF8F3] p-3.5 shadow-[0_2px_8px_rgba(37,34,31,0.04)]"><div className="flex items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2.5"><span className="!mt-0 !inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4EFE6] text-[#8B5E3C]" aria-hidden="true"><Gift size={18} strokeWidth={1.8} /></span><strong className="m-0 font-sans text-[14px] font-semibold leading-tight text-[#25221F]">Gift Wrapping</strong></div><span className="!mt-0 !inline-flex shrink-0 items-center rounded-full bg-[#F4EFE6] px-2.5 py-0.5 font-sans text-[12px] font-semibold text-[#4C341E] tabular-nums">{line.giftWrapFeePaise > 0 ? rupees(line.giftWrapFeePaise) : 'Added'}</span></div>{line.giftMessage && <p className="mt-2.5 mb-0 border-t border-[#E5D6C4]/70 pt-2 text-[12.5px] leading-snug text-[#6E6459] whitespace-pre-wrap break-words">“{line.giftMessage}”</p>}</div>}</div><div className="flex flex-col items-end text-right tabular-nums lining-nums"><div className="flex items-baseline justify-end gap-1.5">{line.effectiveUnitPricePaise < line.unitPricePaise && <del className="text-[11px] font-normal text-[#B91C1C]">{rupees(line.unitPricePaise * line.quantity)}</del>}<b className="text-[#4C341E]">{rupees(line.effectiveUnitPricePaise * line.quantity)}</b></div>{line.quantity > 1 && <span className="text-[11px] font-normal text-[#887D70]">{rupees(line.effectiveUnitPricePaise)} × {line.quantity}</span>}</div></div>)}</div></section><div className="store-order-addresses"><section className="store-order-section"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Shipping Address"/></h2><address className="pl-2 sm:pl-4">{readable(order.shippingAddress)}</address></section><section className="store-order-section"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Billing Address"/></h2><address className="pl-2 sm:pl-4">{readable(order.billingAddress)}</address></section></div>{order.status === 'CANCELLED' && <section className="mt-5 rounded-2xl border border-[#E5D6C4] bg-[#FAF6F1] p-5"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Cancellation Summary"/></h2><div className="pl-2 sm:pl-4"><p className="mt-3 text-sm">Cancelled {order.cancelledAt ? dateTime(order.cancelledAt) : 'previously'} by {order.cancelledBy === 'ADMIN' ? 'our team' : 'you'}.</p><p className="mt-2 text-sm">Reason: {cancelReasons.find(item => item.value === order.cancelReason)?.label ?? order.cancelReason ?? 'Not recorded'}</p>{order.cancelNote && <p className="mt-2 text-sm">{order.cancelNote}</p>}<p className={`mt-3 font-sans text-sm font-semibold tabular-nums lining-nums ${order.refundStatus === 'PROCESSED' ? 'text-[#4A6343]' : order.refundStatus === 'PENDING' ? 'text-[#9A6324]' : 'text-[#756b64]'}`}>{order.refundStatus === 'PROCESSED' ? `Refunded ${rupees(order.refundAmountPaise ?? 0)}` : order.refundStatus === 'PENDING' ? `Refund pending · ${rupees(order.refundAmountPaise ?? 0)}` : 'No payment refund applies'}</p>{order.refundReference && <p className="mt-1 text-xs tabular-nums">Refund reference: {order.refundReference}</p>}</div></section>}{returnsData && returnsData.returns.length > 0 && <OrderReturnsSection returns={returnsData.returns} onRefresh={loadReturns} />}</div><aside className="store-order-summary lg:sticky lg:top-[96px] lg:self-start lg:max-h-[calc(100vh-116px)] lg:overflow-y-auto"><h2 className="store-section-emphasis"><StoreItalicLastWord text="Price Details"/></h2><div className="pl-2 sm:pl-4"><span>Item Total</span><strong className="tabular-nums">{rupees(order.subtotalPaise)}</strong></div>{order.automaticDiscountPaise > 0 && <div className="pl-2 sm:pl-4 text-[#008900]"><span>Product Discount</span><strong className="tabular-nums">−{rupees(order.automaticDiscountPaise)}</strong></div>}{order.couponDiscountPaise > 0 && <div className="pl-2 sm:pl-4 text-[#008900]"><span>{order.couponCode ? `Coupon (${order.couponCode})` : 'Coupon'}</span><strong className="tabular-nums">−{rupees(order.couponDiscountPaise)}</strong></div>}{order.discountPaise > 0 && order.automaticDiscountPaise + order.couponDiscountPaise === 0 && <div className="pl-2 sm:pl-4 text-[#008900]"><span>Discount</span><strong className="tabular-nums">−{rupees(order.discountPaise)}</strong></div>}{order.giftFeePaise > 0 && <div className="pl-2 sm:pl-4"><span>Gift Wrapping</span><strong className="tabular-nums">{rupees(order.giftFeePaise)}</strong></div>}<div className="pl-2 sm:pl-4"><span>Shipping</span><span>{order.shippingPaise > 0 ? rupees(order.shippingPaise) : 'Free'}</span></div><div className="store-order-total !border-t !border-[#E5D6C4] pl-2 sm:pl-4 text-[#4C341E]"><span>{order.paymentStatus === 'PAID' ? 'Total Paid' : 'Order Total'}</span><strong className="tabular-nums font-bold text-[#4C341E]">{rupees(order.totalPaise)}</strong></div>{(isRetryEligible || order.canCancel || canReturn) && <div className="store-order-actions">{isRetryEligible && <RetryPayment order={order} onError={setError} className="btn-primary-gradient !h-10 !w-full" />}{order.canCancel && <button type="button" className="store-order-text-link store-order-text-link-danger" onClick={() => setCancelModalOpen(true)}>Cancel Order</button>}{canReturn && <button type="button" className="store-order-text-link" onClick={() => setReturnModalOpen(true)}>Return Items</button>}</div>}{['SHIPPED', 'OUT_FOR_DELIVERY'].includes(order.status) && <p className="mt-2 text-xs leading-relaxed text-[#756b64]">Your order is already on the way and can’t be cancelled online. <Link href="/contact" className="underline">Contact Support</Link> for help.</p>}{returnsData && order.status === 'DELIVERED' && !canReturn && returnsData.reasonIfIneligible && <p className="mt-1 text-xs leading-relaxed text-[#756b64]">{returnsData.reasonIfIneligible}</p>}{returnsError && order.status === 'DELIVERED' && <p className="mt-2 text-xs text-[#A63D32]" role="alert">{returnsError} <button type="button" onClick={() => void loadReturns()} className="underline">Retry returns</button></p>}{error && <PaymentStatusBanner status="failed" title="Payment couldn’t be started." description={error} className="mt-2" />}</aside></div>{returnModalOpen && returnsData && <ReturnModal orderId={order.id} items={returnsData.returnableItems} uploadsEnabled={returnsData.uploadsEnabled} onClose={() => setReturnModalOpen(false)} onSubmitted={loadReturns} />}{cancelModalOpen && <CancelOrderModal orderId={order.id} paidPaise={order.paidAmountPaise ?? 0} onClose={() => setCancelModalOpen(false)} onCancelled={async () => { setOrder(await ordersApi.detail(id)); }} />}</div>;
}
