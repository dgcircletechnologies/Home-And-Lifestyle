'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import { StoreCTA } from '../store/store-cta';
import { ordersApi, type CustomerOrder } from './orders-api';
import { effectivePaymentStatus, RetryPayment, StatusBadge } from './order-detail';

export function OrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { let live = true; ordersApi.list().then(rows => { if (live) setOrders(rows); }).catch(reason => { if (live) setError(reason instanceof Error ? reason.message : 'Orders could not be loaded.'); }).finally(() => { if (live) setLoading(false); }); return () => { live = false; }; }, []);
  return <div className="store-order-page store-orders-page mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
    <nav className="store-breadcrumb" aria-label="Breadcrumb"><Link href="/account">My Account</Link><span aria-hidden="true">/</span><span aria-current="page">My Orders</span></nav>
    <div className="store-flow-heading"><p className="store-kicker">Your collection</p><h1 className="store-editorial-title">My <em>Orders</em></h1><p>See your pieces, payment progress, and delivery status together.</p></div>
    {loading ? <p role="status">Loading your orders…</p> : error ? <p role="alert" className="store-form-error">{error}</p> : orders.length ?
      <div className="store-orders-list grid grid-cols-1 gap-5 md:gap-6">
        {orders.map(order => {
          const firstLine = order.lines[0];
          const pieceCount = order.lines.reduce((total, line) => total + line.quantity, 0);
          const extraLines = Math.max(0, order.lines.length - 1);
          return <article className="store-orders-card" key={order.id}>
            <div className="store-orders-card-head">
              <div className="store-orders-card-meta">
                <div className="store-orders-meta-item"><span>Order ID</span><h2 className="tabular-nums">{order.orderNumber}</h2></div>
                <div className="store-orders-meta-item"><span>Date</span><time className="tabular-nums" dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time></div>
                <div className="store-orders-meta-item"><span>Total</span><strong className="tabular-nums">{rupees(order.totalPaise)}</strong></div>
                <div className="store-orders-meta-item"><span>Items</span><strong className="tabular-nums">{pieceCount} {pieceCount === 1 ? 'piece' : 'pieces'}</strong></div>
              </div>
              <div className="store-orders-card-status"><StatusBadge value={order.status}/><span aria-hidden="true" className="text-[#AAA093]">·</span><StatusBadge value={effectivePaymentStatus(order)} payment/>{order.refundStatus === 'PENDING' && <span className="font-sans text-sm font-semibold text-[#9A6324]">Refund pending</span>}{order.refundStatus === 'PROCESSED' && <span className="font-sans text-sm font-semibold text-[#4A6343]">Refunded</span>}</div>
            </div>
            <div className="store-orders-card-body">
              <div className="store-orders-card-preview">
                {order.lines.length > 0 && <div className="store-orders-thumbnails">
                  {order.lines.slice(0, 3).map(line => <div className="store-order-photo store-orders-thumbnail" key={line.id}><StorePhoto url={line.image?.url} alt={line.image?.altText || line.productName}/></div>)}
                  {order.lines.length > 3 && <span className="store-orders-more-thumbnails tabular-nums">+{order.lines.length - 3}</span>}
                </div>}
                <div className="store-orders-item-summary">
                  <strong>{firstLine ? firstLine.productName : 'Order details'}</strong>
                  {firstLine && <small>SKU {firstLine.sku} · Qty {firstLine.quantity}{extraLines > 0 ? ` · +${extraLines} more ${extraLines === 1 ? 'item' : 'items'}` : ''}</small>}
                </div>
              </div>
              <div className="store-orders-card-actions">
                <Link href={`/account/orders/${order.id}`} className="btn-primary-gradient store-orders-view-details inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 font-semibold">View Details <ArrowRight size={16} aria-hidden="true"/></Link>
                <RetryPayment order={order} onError={setError}/>
              </div>
            </div>
          </article>;
        })}
      </div> : <div className="store-address-empty"><h2 className="store-section-emphasis"><StoreItalicLastWord text="No orders yet."/></h2><p>Find a piece that feels like home.</p><StoreCTA href="/shop">Shop All</StoreCTA></div>}
  </div>;
}
