'use client';

import { StoreItalicLastWord } from '../../components/editorial-heading';
import { CopyValueButton } from '../../components/payment-status';
import { OrderListSkeleton } from '../../components/Skeletons';
import { useReportPageLoading } from '../../components/page-load-context';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  IndianRupee,
  Package,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import { StoreCTA } from '../store/store-cta';
import { canStartReturn, ordersApi, type CustomerOrder, type OrderReturnsResponse } from './orders-api';
import { effectivePaymentStatus, RetryPayment, StatusBadge } from './order-detail';
import { CancelOrderModal } from './cancel-order-modal';
import { ReturnModal } from './return-modal';

type OrderSortOption = 'newest' | 'oldest' | 'total_desc' | 'total_asc';

const ORDER_SORT_OPTIONS: { value: OrderSortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'total_desc', label: 'Total: High to Low' },
  { value: 'total_asc', label: 'Total: Low to High' },
];

type StatusPillStyle = {
  bg: string;
  text: string;
  border: string;
  Icon: typeof CheckCircle2;
  iconClass: string;
  label?: string;
};

function getOrderStatusPillStyle(status: string): StatusPillStyle {
  const key = status.toUpperCase();
  if (key === 'DELIVERED') {
    return { bg: 'bg-[#DCFCE7]', text: 'text-[#14532D]', border: 'border border-[#BBF7D0]', Icon: CheckCircle2, iconClass: 'h-4 w-4 shrink-0 text-[#00A859]' };
  }
  if (['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(key)) {
    return { bg: 'bg-[#E0E7FF]', text: 'text-[#312E81]', border: 'border border-[#C7D2FE]', Icon: Truck, iconClass: 'h-4 w-4 shrink-0 text-[#4338CA]' };
  }
  if (['PENDING', 'PENDING_PAYMENT', 'AWAITING_PAYMENT', 'ON_HOLD'].includes(key)) {
    return { bg: 'bg-[#EEF2F7]', text: 'text-[#334155]', border: 'border border-[#CBD5E1]', Icon: Clock, iconClass: 'h-4 w-4 shrink-0 text-[#334155]' };
  }
  if (['NEW', 'ORDER_PLACED'].includes(key)) {
    return { bg: 'bg-[#EBF5F7]', text: 'text-[#1E5F74]', border: 'border border-[#B8D8E0]', Icon: Sparkles, iconClass: 'h-4 w-4 shrink-0 text-[#1E5F74]' };
  }
  if (['CONFIRMED', 'ACCEPTED', 'PROCESSING', 'READY_TO_SHIP'].includes(key)) {
    return { bg: 'bg-[#EBF5F7]', text: 'text-[#1E5F74]', border: 'border border-[#B8D8E0]', Icon: PackageCheck, iconClass: 'h-4 w-4 shrink-0 text-[#1E5F74]' };
  }
  if (['RETURNED', 'REFUNDED', 'PARTIALLY_REFUNDED'].includes(key)) {
    return { bg: 'bg-[#E0F2FE]', text: 'text-[#0C4A6E]', border: 'border border-[#BAE6FD]', Icon: RotateCcw, iconClass: 'h-4 w-4 shrink-0 text-[#0369A1]' };
  }
  if (['CANCELLED', 'REJECTED', 'FAILED', 'EXCEPTION', 'PAYMENT_EXCEPTION'].includes(key)) {
    return { bg: 'bg-[#FEE2E2]', text: 'text-[#991B1B]', border: 'border border-[#FECACA]', Icon: XCircle, iconClass: 'h-4 w-4 shrink-0 text-[#DC2626]' };
  }
  return { bg: 'bg-[#EBF5F7]', text: 'text-[#1E5F74]', border: 'border border-[#B8D8E0]', Icon: PackageCheck, iconClass: 'h-4 w-4 shrink-0 text-[#1E5F74]' };
}

function OrderStatusPill({ value }: { value: string }) {
  const { bg, text, border, Icon, iconClass } = getOrderStatusPillStyle(value);
  const label = value.replaceAll('_', ' ').toLowerCase();
  return (
    <span
      data-status={value}
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold capitalize whitespace-nowrap sm:text-[14px] ${bg} ${text} ${border}`}
    >
      <Icon className={iconClass} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function OrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [sortBy, setSortBy] = useState<OrderSortOption>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  useReportPageLoading(loading && orders.length === 0);
  const [error, setError] = useState('');
  const [returnsByOrder, setReturnsByOrder] = useState<Record<string, OrderReturnsResponse>>({});
  const [cancelOrder, setCancelOrder] = useState<CustomerOrder | null>(null);
  const [returnOrder, setReturnOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) setSortOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [sortOpen]);

  const sortedOrders = useMemo(() => {
    const copy = [...orders];
    if (sortBy === 'oldest') {
      return copy.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id.localeCompare(b.id));
    }
    if (sortBy === 'total_desc') {
      return copy.sort((a, b) => b.totalPaise - a.totalPaise || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    if (sortBy === 'total_asc') {
      return copy.sort((a, b) => a.totalPaise - b.totalPaise || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id.localeCompare(a.id));
  }, [orders, sortBy]);

  const activeSortLabel = ORDER_SORT_OPTIONS.find(option => option.value === sortBy)?.label ?? 'Newest First';

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const rows = await ordersApi.list();
      setOrders(rows);
      setError('');
      setLoading(false);
      const delivered = rows.filter(order => order.status === 'DELIVERED');
      const results = await Promise.allSettled(delivered.map(order => ordersApi.getReturns(order.id)));
      const next: Record<string, OrderReturnsResponse> = {};
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') next[delivered[index].id] = result.value;
      });
      setReturnsByOrder(next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Orders could not be loaded.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  return (
    <div className="store-order-page store-orders-page mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <nav className="store-breadcrumb" aria-label="Breadcrumb">
        <Link href="/account">My Account</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">My Orders</span>
      </nav>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="store-flow-heading !mb-0">
          <p className="store-kicker">Your collection</p>
          <h1 className="store-editorial-title">My <em>Orders</em></h1>
          <p>See your pieces, payment progress, and delivery status together.</p>
        </div>
        {orders.length > 0 && (
          <div ref={sortRef} className="relative self-start sm:self-end">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen(open => !open)}
              className="store-orders-sort-trigger inline-flex items-center gap-2 rounded-xl border border-[#D5BCA1] bg-white px-3.5 py-2 text-xs font-medium text-[#25221F] shadow-xs transition-colors hover:border-[#8B5E3C] sm:text-sm"
            >
              <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#734D30]" aria-hidden="true" />
              <span className="text-[#887D70]">Sort by:</span>
              <span className="font-semibold text-[#25221F]">{activeSortLabel}</span>
              <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-[#887D70] transition-transform ${sortOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {sortOpen && (
              <>
                <div
                  className="fixed inset-0 z-30 bg-[#25221F]/45 md:hidden"
                  aria-hidden="true"
                  onClick={() => setSortOpen(false)}
                />
                <div
                  role="listbox"
                  aria-label="Sort orders"
                  className="fixed inset-x-0 bottom-0 z-40 rounded-t-2xl border-t border-[#E5D6C4] bg-white p-4 shadow-[0_-12px_32px_rgba(37,34,31,0.16)] md:absolute md:inset-x-auto md:bottom-auto md:right-0 md:top-full md:mt-2 md:w-56 md:rounded-xl md:border md:p-1.5 md:shadow-[0_12px_32px_rgba(37,34,31,0.12)]"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#E5D6C4]/70 pb-2.5 md:hidden">
                    <span className="font-serif text-[17px] font-semibold tracking-tight text-[#25221F]">Sort By</span>
                    <button
                      type="button"
                      aria-label="Close sort menu"
                      onClick={() => setSortOpen(false)}
                      className="store-orders-sort-close inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5D6C4] bg-white text-[#25221F]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="grid gap-1">
                    {ORDER_SORT_OPTIONS.map(option => {
                      const active = option.value === sortBy;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => { setSortBy(option.value); setSortOpen(false); }}
                          className={`store-orders-sort-option flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13.5px] transition-colors ${active ? 'bg-[#FAF6F1] font-medium text-[#4C341E]' : 'bg-transparent font-normal text-[#25221F] hover:bg-[#FAF6F1]'}`}
                        >
                          <span>{option.label}</span>
                          {active && <Check className="h-4 w-4 shrink-0 text-[#4C341E]" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
      {loading ? (
        <OrderListSkeleton count={3} />
      ) : error ? (
        <p role="alert" className="store-form-error">{error}</p>
      ) : sortedOrders.length ? (
        <div className={`store-orders-list grid grid-cols-1 gap-5 md:gap-6 transition-opacity duration-200 ${refreshing ? 'opacity-65 pointer-events-none' : ''}`}>
          {sortedOrders.map(order => {
            const firstLine = order.lines[0];
            const pieceCount = order.lines.reduce((total, line) => total + line.quantity, 0);
            const extraLines = Math.max(0, order.lines.length - 1);
            const payStatus = effectivePaymentStatus(order);

            return (
              <article className="store-orders-card" key={order.id}>
                <div className="store-orders-card-head">
                  <div className="store-orders-card-meta">
                    <div className="store-orders-meta-item store-orders-meta-with-icon md:border-r md:border-[#E5D6C4]/80 md:pr-6">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3E6D6]" aria-hidden="true">
                          <ShoppingBag className="h-6 w-6 text-[#734D30]" />
                        </span>
                        <div className="min-w-0">
                          <span className="store-orders-meta-label">Order ID</span>
                          <div className="mt-0.5 flex items-center gap-2">
                            <h2 className="tabular-nums">{order.orderNumber}</h2>
                            <CopyValueButton label="Order ID" value={order.orderNumber} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="store-orders-meta-item store-orders-meta-with-icon md:border-r md:border-[#E5D6C4]/80 md:pr-6">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 shrink-0 text-[#734D30]" aria-hidden="true" />
                        <div>
                          <span className="store-orders-meta-label">Date</span>
                          <time className="mt-0.5 tabular-nums" dateTime={order.createdAt}>
                            {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </time>
                        </div>
                      </div>
                    </div>

                    <div className="store-orders-meta-item store-orders-meta-with-icon md:border-r md:border-[#E5D6C4]/80 md:pr-6">
                      <div className="flex items-center gap-2.5">
                        <IndianRupee className="h-4 w-4 shrink-0 text-[#734D30]" aria-hidden="true" />
                        <div>
                          <span className="store-orders-meta-label">Total</span>
                          <strong className="mt-0.5 font-sans tabular-nums lining-nums">{rupees(order.totalPaise)}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="store-orders-meta-item store-orders-meta-with-icon">
                      <div className="flex items-center gap-2.5">
                        <Package className="h-4 w-4 shrink-0 text-[#734D30]" aria-hidden="true" />
                        <div>
                          <span className="store-orders-meta-label">Items</span>
                          <strong className="mt-0.5 tabular-nums">{pieceCount} {pieceCount === 1 ? 'piece' : 'pieces'}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="store-orders-card-status md:ml-auto">
                    <OrderStatusPill value={order.status} />
                    {payStatus && (
                      <>
                        <span aria-hidden="true" className="text-[#AAA093]">·</span>
                        <StatusBadge value={payStatus} payment />
                      </>
                    )}
                    {order.refundStatus === 'PENDING' && <span className="font-sans text-sm font-semibold text-[#334155]">Refund pending</span>}
                    {order.refundStatus === 'PROCESSED' && <span className="font-sans text-sm font-semibold text-[#4A6343]">Refunded</span>}
                  </div>
                </div>

                <div className="store-orders-card-body">
                  <div className="store-orders-card-preview">
                    {order.lines.length > 0 && (
                      <div className="store-orders-thumbnails">
                        {order.lines.slice(0, 3).map(line => (
                          <div className="store-order-photo store-orders-thumbnail h-16 w-16 rounded-xl bg-[#EFE5D8] sm:h-20 sm:w-20" key={line.id}>
                            <StorePhoto url={line.image?.url} alt={line.image?.altText || line.productName} />
                          </div>
                        ))}
                        {order.lines.length > 3 && (
                          <span className="store-orders-more-thumbnails tabular-nums">+{order.lines.length - 3}</span>
                        )}
                      </div>
                    )}
                    <div className="store-orders-item-summary">
                      <strong>{firstLine ? firstLine.productName : 'Order details'}</strong>
                      {firstLine && (
                        <small>
                          SKU {firstLine.sku} · Qty {firstLine.quantity}
                          {extraLines > 0 ? ` · +${extraLines} more ${extraLines === 1 ? 'item' : 'items'}` : ''}
                        </small>
                      )}
                    </div>
                  </div>

                  <div className="store-orders-card-actions">
                    <Link href={`/account/orders/${order.id}`} className="btn-primary-gradient store-orders-view-details inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold">
                      View Details <ArrowRight size={14} aria-hidden="true" className="hidden sm:block" />
                    </Link>
                    <RetryPayment order={order} onError={setError} className="store-orders-retry" />
                    {order.canCancel && <button type="button" className="store-orders-cancel" onClick={() => setCancelOrder(order)}>Cancel</button>}
                    {canStartReturn(returnsByOrder[order.id]) && <button type="button" className="store-orders-return" onClick={() => setReturnOrder(order)}>Return</button>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="store-address-empty">
          <h2 className="store-section-emphasis"><StoreItalicLastWord text="No Orders Yet." /></h2>
          <p>Find a piece that feels like home.</p>
          <StoreCTA href="/shop">Shop All</StoreCTA>
        </div>
      )}
      {cancelOrder && <CancelOrderModal orderId={cancelOrder.id} paidPaise={cancelOrder.paidAmountPaise ?? 0} onClose={() => setCancelOrder(null)} onCancelled={async () => {
        setOrders(current => current.map(row => row.id === cancelOrder.id ? { ...row, status: 'CANCELLED', canCancel: false } : row));
        await load(true);
      }} />}
      {returnOrder && returnsByOrder[returnOrder.id] && <ReturnModal orderId={returnOrder.id} items={returnsByOrder[returnOrder.id].returnableItems} uploadsEnabled={returnsByOrder[returnOrder.id].uploadsEnabled} onClose={() => setReturnOrder(null)} onSubmitted={() => load(true)} />}
    </div>
  );
}
