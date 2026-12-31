'use client';

import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { OrderDetailSkeleton } from '../../components/Skeletons';
import { rupees } from '../store/catalog';
import { effectivePaymentStatus, StatusBadge } from './order-detail';
import { ordersApi, type CustomerOrder } from './orders-api';

function addressLines(value: unknown): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
  const row = value as Record<string, unknown>;
  const text = (k: string) => (typeof row[k] === 'string' ? (row[k] as string).trim() : '');
  const lines: string[] = [];
  if (text('recipient')) lines.push(text('recipient'));
  const street = [text('line1'), text('line2')].filter(Boolean).join(', ');
  if (street) lines.push(street);
  const cityState = [text('city'), text('state'), text('pinCode')].filter(Boolean).join(', ');
  if (cityState) lines.push(cityState);
  if (text('phone')) lines.push(`+91 ${text('phone')}`);
  return lines;
}

export function OrderInvoice({ id }: { id: string }) {
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    ordersApi
      .detail(id)
      .then(row => {
        if (live) setOrder(row);
      })
      .catch(cause => {
        if (live) setError(cause instanceof Error ? cause.message : 'Invoice could not be loaded.');
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [id]);

  if (loading) return <OrderDetailSkeleton />;
  if (!order) {
    return (
      <div className="store-order-page mx-auto max-w-3xl px-4 py-10">
        <h1 className="store-editorial-title"><StoreItalicLastWord text="Invoice Unavailable." /></h1>
        <p role="alert" className="mt-2 text-sm text-[#A63D32]">{error || 'Order could not be found.'}</p>
        <Link href={`/account/orders/${id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#8B5E3C] underline underline-offset-4">
          <ArrowLeft size={15} aria-hidden="true" /> Back to Order
        </Link>
      </div>
    );
  }

  const shippingLines = addressLines(order.shippingAddress);
  const billingLines = addressLines(order.billingAddress);
  const paymentId = order.payments.find(p => p.providerPaymentId)?.providerPaymentId;

  return (
    <div className="store-order-page store-order-invoice-page mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/account/orders/${order.id}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#8B5E3C] no-underline hover:text-[#4C341E]"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Order {order.orderNumber}</span>
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="store-profile-edit-btn inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#D5BCA1] bg-[#FFFFFF] text-[12.5px] font-medium text-[#4C341E] hover:border-[#8B5E3C] hover:bg-[#FAF6F1]"
        >
          <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      <article className="rounded-2xl border border-[#E5D6C4] bg-white p-6 shadow-[0_6px_24px_rgba(37,34,31,0.06)] sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <header className="invoice-header flex flex-wrap items-start justify-between gap-4 border-b border-[#E5D6C4] pb-6">
          <div>
            <p className="store-kicker mb-1">Home &amp; Lifestyle India</p>
            <h1 className="font-serif text-[28px] font-semibold leading-tight text-[#25221F] sm:text-[32px]">
              Order <em>Invoice</em>
            </h1>
            <p className="mt-1 text-xs text-[#887D70] tabular-nums">
              Invoice for Order #{order.orderNumber}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#887D70]">Order Date</p>
            <p className="mt-0.5 text-sm font-medium text-[#25221F] tabular-nums">
              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
            <div className="mt-2 flex items-center gap-2 sm:justify-end">
              <span className="text-xs text-[#887D70]">Payment:</span>
              <StatusBadge value={effectivePaymentStatus(order)} payment className="text-xs font-semibold" />
            </div>
            {paymentId && (
              <p className="mt-1 text-[11px] text-[#887D70] tabular-nums">Ref: {paymentId}</p>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 border-b border-[#E5D6C4] py-6 sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#887D70]">Shipping Address</h2>
            <div className="space-y-0.5 text-sm text-[#25221F]">
              {shippingLines.length ? shippingLines.map((line, i) => (
                <p key={i} className={i === 0 ? 'font-semibold' : 'text-[#5E554B]'}>{line}</p>
              )) : <p className="text-[#887D70]">—</p>}
            </div>
          </div>
          <div>
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#887D70]">Billing Address</h2>
            <div className="space-y-0.5 text-sm text-[#25221F]">
              {billingLines.length ? billingLines.map((line, i) => (
                <p key={i} className={i === 0 ? 'font-semibold' : 'text-[#5E554B]'}>{line}</p>
              )) : <p className="text-[#887D70]">—</p>}
            </div>
          </div>
        </div>

        <div className="py-6">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5D6C4] text-[11px] uppercase tracking-wider text-[#887D70]">
                <th className="pb-3 font-semibold">Item</th>
                <th className="pb-3 text-right font-semibold">Qty</th>
                <th className="pb-3 text-right font-semibold">Unit Price</th>
                <th className="pb-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5D6C4]/60">
              {order.lines.map(line => (
                <tr key={line.id}>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-[#25221F]">{line.productName}</p>
                    <p className="text-xs text-[#887D70] tabular-nums">SKU {line.sku}</p>
                    {line.giftWrapEnabled && (
                      <p className="text-xs text-[#8B5E3C]">
                        Gift Wrapping {line.giftWrapFeePaise > 0 ? `(${rupees(line.giftWrapFeePaise)})` : '(Added)'}
                      </p>
                    )}
                  </td>
                  <td className="py-3 text-right tabular-nums text-[#25221F]">{line.quantity}</td>
                  <td className="py-3 text-right tabular-nums text-[#5E554B]">{rupees(line.effectiveUnitPricePaise)}</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-[#4C341E]">
                    {rupees(line.effectiveUnitPricePaise * line.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto max-w-xs space-y-2 border-t border-[#E5D6C4] pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-[#5E554B]">Item Total</span>
            <strong className="tabular-nums text-[#25221F]">{rupees(order.subtotalPaise)}</strong>
          </div>
          {order.automaticDiscountPaise > 0 && (
            <div className="flex justify-between text-[#008900]">
              <span>Product Discount</span>
              <strong className="tabular-nums">−{rupees(order.automaticDiscountPaise)}</strong>
            </div>
          )}
          {order.couponDiscountPaise > 0 && (
            <div className="flex justify-between text-[#008900]">
              <span>{order.couponCode ? `Coupon (${order.couponCode})` : 'Coupon'}</span>
              <strong className="tabular-nums">−{rupees(order.couponDiscountPaise)}</strong>
            </div>
          )}
          {order.discountPaise > 0 && order.automaticDiscountPaise + order.couponDiscountPaise === 0 && (
            <div className="flex justify-between text-[#008900]">
              <span>Discount</span>
              <strong className="tabular-nums">−{rupees(order.discountPaise)}</strong>
            </div>
          )}
          {order.giftFeePaise > 0 && (
            <div className="flex justify-between">
              <span className="text-[#5E554B]">Gift Wrapping</span>
              <strong className="tabular-nums text-[#25221F]">{rupees(order.giftFeePaise)}</strong>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#5E554B]">Shipping</span>
            <span className="tabular-nums text-[#25221F]">{order.shippingPaise > 0 ? rupees(order.shippingPaise) : 'Free'}</span>
          </div>
          <div className="flex justify-between border-t border-[#E5D6C4] pt-2.5 text-base font-bold text-[#4C341E]">
            <span>{order.paymentStatus === 'PAID' ? 'Total Paid' : 'Order Total'}</span>
            <span className="tabular-nums">{rupees(order.totalPaise)}</span>
          </div>
        </div>
      </article>
    </div>
  );
}
