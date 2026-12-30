'use client';
import { useBodyScrollLock } from '../../lib/scroll-lock';

import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { money, ordersService, type OrderDetail } from './orders';

export function CancellationRefundPanel({ order, refresh }: { order: OrderDetail; refresh: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useBodyScrollLock(open);
  async function submit() {
    setBusy(true); setError('');
    try {
      await ordersService.markRefundProcessed(order.id, { refundReference: reference.trim(), note: note.trim() || undefined });
      await refresh(); setOpen(false); setReference(''); setNote('');
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Could not update refund.'); }
    finally { setBusy(false); }
  }
  return <section className="mt-6 rounded-2xl border border-[var(--hl-border)] bg-white p-5 shadow-sm">
    <h2 className="font-[family-name:var(--font-display)] text-2xl">Cancellation &amp; refund</h2>
    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
      <div><dt className="font-semibold">Cancelled by</dt><dd>{order.cancelledBy ?? 'Not recorded'}</dd></div>
      <div><dt className="font-semibold">Cancelled on</dt><dd>{order.cancelledAt ? new Date(order.cancelledAt).toLocaleString('en-IN') : 'Not recorded'}</dd></div>
      <div><dt className="font-semibold">Reason</dt><dd>{order.cancelReason ?? 'Not recorded'}</dd></div>
      <div><dt className="font-semibold">Stock</dt><dd>{order.stockRestocked ? 'Restocked' : 'Not restocked'}</dd></div>
      {order.cancelNote && <div className="sm:col-span-2"><dt className="font-semibold">Note</dt><dd>{order.cancelNote}</dd></div>}
      <div><dt className="font-semibold">Refund status</dt><dd className={order.refundStatus === 'PENDING' ? 'text-[var(--hl-warning)]' : 'text-[var(--hl-primary)]'}>{order.refundStatus === 'NONE' ? 'Not applicable' : order.refundStatus === 'PROCESSED' ? 'Processed' : 'Pending'}</dd></div>
      <div><dt className="font-semibold">Refund amount</dt><dd className="tabular-nums lining-nums">{money(order.refundAmountPaise, order.currency)}</dd></div>
      {order.refundReference && <div><dt className="font-semibold">UTR / refund ID</dt><dd>{order.refundReference}</dd></div>}
      {order.refundedAt && <div><dt className="font-semibold">Processed on</dt><dd>{new Date(order.refundedAt).toLocaleString('en-IN')}</dd></div>}
      {order.refundNote && <div className="sm:col-span-2"><dt className="font-semibold">Refund note</dt><dd>{order.refundNote}</dd></div>}
    </dl>
    {order.refundStatus === 'PENDING' && <><p className="mt-4 text-xs text-[var(--hl-muted)]">Complete the refund through your payment provider or bank, then record its reference here.</p><button type="button" onClick={() => setOpen(true)} className="mt-3 min-h-11 rounded-xl bg-[var(--hl-primary)] px-5 font-semibold text-white">Mark Refund Processed</button></>}
    {open && <div role="dialog" aria-modal="true" aria-label="Mark refund processed" className="fixed inset-0 z-50 grid place-items-center bg-[#19151f]/35 p-4"><div className="w-full max-w-md rounded-[var(--hl-radius)] bg-white p-6 shadow-xl"><h3 className="font-[family-name:var(--font-display)] text-2xl">Mark refund processed</h3><p className="mt-2 text-sm">Confirm {money(order.refundAmountPaise, order.currency)} was refunded before recording the reference.</p><label className="mt-4 block text-sm font-semibold">UTR / Razorpay refund ID<input value={reference} onChange={event => setReference(event.target.value)} className="mt-2 w-full rounded-xl border p-3" required /></label><label className="mt-4 block text-sm font-semibold">Note (optional)<textarea value={note} onChange={event => setNote(event.target.value)} className="mt-2 w-full rounded-xl border p-3" /></label>{error && <p role="alert" className="mt-3 text-sm text-[var(--hl-error)]">{error}</p>}<div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} disabled={busy}>Back</button><button type="button" onClick={() => void submit()} disabled={busy || reference.trim().length < 3} className="min-h-11 rounded-xl bg-[var(--hl-primary)] px-5 font-semibold text-white disabled:opacity-50">{busy ? 'Saving…' : 'Confirm processed'}</button></div></div></div>}
  </section>;
}
