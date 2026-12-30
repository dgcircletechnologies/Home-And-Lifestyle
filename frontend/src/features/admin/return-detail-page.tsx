'use client';
import { useBodyScrollLock } from '../../lib/scroll-lock';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { rupees } from '../store/catalog';
import { adminReturnsService, REASON_LABELS, type AdminReturnDetail } from './returns';
import { StatusLabel } from './ui';

type NextStatus = 'APPROVED' | 'PICKUP_SCHEDULED' | 'ITEM_RECEIVED' | 'COMPLETED' | 'REJECTED';

const ACTION_CONFIG: Record<NextStatus, { label: string; destructive?: boolean }> = {
  APPROVED: { label: 'Accept Return' },
  REJECTED: { label: 'Reject Return', destructive: true },
  PICKUP_SCHEDULED: { label: 'Schedule Pickup' },
  ITEM_RECEIVED: { label: 'Mark Item Received' },
  COMPLETED: { label: 'Complete Return' },
};

const dateTime = (value: string) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value));

export function ReturnDetailPage({ id }: { id: string }) {
  const [ret, setRet] = useState<AdminReturnDetail | null>(null);
  const [error, setError] = useState('');
  const [modalAction, setModalAction] = useState<NextStatus | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [restockItems, setRestockItems] = useState(false);
  const [refundReference, setRefundReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await adminReturnsService.detail(id);
      setRet(data);
      setError('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load return request.');
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const openModal = (action: NextStatus) => {
    setModalAction(action);
    setAdminNote('');
    setPickupDate('');
    setRestockItems(false);
    setRefundReference('');
    setActionError('');
  };

  const submitAction = async () => {
    if (!modalAction) return;
    if (modalAction === 'REJECTED' && adminNote.trim().length < 3) {
      setActionError('Please enter a rejection reason note (at least 3 characters).');
      return;
    }
    setBusy(true);
    setActionError('');
    try {
      await adminReturnsService.updateStatus(id, {
        status: modalAction,
        ...(adminNote.trim() ? { adminNote: adminNote.trim() } : {}),
        ...(pickupDate ? { pickupDate: new Date(pickupDate).toISOString() } : {}),
        ...(modalAction === 'ITEM_RECEIVED' ? { restockItems } : {}),
        ...(modalAction === 'COMPLETED' && refundReference.trim()
          ? { refundReference: refundReference.trim() }
          : {}),
      });
      await load();
      setModalAction(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to update return status.');
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p role="alert" className="text-[var(--hl-error)]">{error}</p>;
  if (!ret) return <p>Loading return request…</p>;

  const card = 'rounded-2xl border border-[var(--hl-border)] bg-white p-5 shadow-sm';
  const addr = ret.order.deliveryAddress;

  const milestones = [
    { label: 'Requested', at: ret.createdAt },
    ret.approvedAt ? { label: 'Approved', at: ret.approvedAt } : null,
    ret.pickupScheduledAt ? { label: 'Pickup Scheduled', at: ret.pickupScheduledAt } : null,
    ret.receivedAt ? { label: 'Item Received', at: ret.receivedAt } : null,
    ret.completedAt ? { label: 'Completed', at: ret.completedAt } : null,
    ret.rejectedAt ? { label: 'Rejected', at: ret.rejectedAt } : null,
    ret.cancelledAt ? { label: 'Cancelled by customer', at: ret.cancelledAt } : null,
  ].filter((m): m is { label: string; at: string } => Boolean(m));

  useBodyScrollLock(modalAction !== null);
  return (
    <section className="min-w-0">
      <Link href="/admin/returns" className="text-sm font-semibold text-[var(--hl-primary)]">
        ← Back to returns
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--hl-accent)]">
            Return details
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tabular-nums">
            {ret.returnNumber}
          </h1>
          <p className="mt-2 text-sm text-[var(--hl-muted)]">
            Requested {dateTime(ret.createdAt)} IST · Order{' '}
            <Link href={`/admin/orders/${ret.order.id}`} className="font-semibold underline">
              {ret.order.orderNumber}
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusLabel status={ret.status} />
            {ret.itemsRestocked && (
              <span className="rounded-full bg-[#e5f1e7] px-3 py-1 text-xs font-semibold text-[#2d6a4f]">
                Inventory restocked
              </span>
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
            Server-calculated refund
          </span>
          <strong className="font-sans text-2xl font-bold tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
            {rupees(ret.refundAmountPaise)}
          </strong>
        </div>
      </div>

      <section className="mt-6 rounded-2xl border border-[var(--hl-border)] bg-white p-5">
        <h2 className="font-[family-name:var(--font-display)] text-2xl">Next action</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {ret.allowedTransitions.map(nextStatus => {
            const cfg = ACTION_CONFIG[nextStatus];
            return (
              <button
                key={nextStatus}
                type="button"
                onClick={() => openModal(nextStatus)}
                className={`min-h-11 rounded-xl px-5 text-sm font-semibold ${
                  cfg.destructive
                    ? 'border border-[var(--hl-error)] text-[var(--hl-error)] hover:bg-red-50'
                    : 'bg-[var(--hl-primary)] text-white'
                }`}
              >
                {cfg.label}
              </button>
            );
          })}
          {ret.allowedTransitions.length === 0 && (
            <p className="text-sm text-[var(--hl-muted)]">
              No further transitions available for status {ret.status.replaceAll('_', ' ')}.
            </p>
          )}
        </div>
      </section>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <div className="grid gap-6">
          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Returned items</h2>
            <div className="mt-4 divide-y divide-[var(--hl-border)]">
              {ret.items.map(item => (
                <div key={item.id} className="flex items-center gap-4 py-3.5 text-sm">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#E5D6C4]">
                    {item.image?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image.url}
                        alt={item.image.altText || item.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-xs text-[var(--hl-muted)]">
                      {item.variantName} · SKU {item.sku}
                    </p>
                  </div>
                  <strong className="tabular-nums">Qty {item.quantity}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Reason & Details</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                  Reason
                </dt>
                <dd className="mt-1 font-medium">{REASON_LABELS[ret.reason]}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                  Preferred Resolution
                </dt>
                <dd className="mt-1 font-medium">
                  {ret.preferredResolution === 'REFUND' ? 'Refund' : 'Replacement'}
                </dd>
              </div>
              {ret.description && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                    Customer Explanation
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap">{ret.description}</dd>
                </div>
              )}
              {ret.pickupDate && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                    Scheduled Pickup Date
                  </dt>
                  <dd className="mt-1 font-medium tabular-nums">{dateTime(ret.pickupDate)} IST</dd>
                </div>
              )}
              {ret.refundReference && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                    Refund Reference / UTR
                  </dt>
                  <dd className="mt-1 font-medium tabular-nums">{ret.refundReference}</dd>
                </div>
              )}
              {ret.adminNote && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                    Admin Note (Visible to Customer)
                  </dt>
                  <dd className="mt-1 rounded-xl bg-[var(--hl-page)] p-3">{ret.adminNote}</dd>
                </div>
              )}
            </dl>

            {ret.images.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--hl-muted)]">
                  Proof Photos
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  {ret.images.map((url, idx) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="block h-20 w-20 overflow-hidden rounded-xl border border-[var(--hl-border)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Proof ${idx + 1}`} className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        <div className="grid content-start gap-6">
          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Customer</h2>
            <p className="mt-3 text-sm font-semibold">{ret.customer.name}</p>
            <p className="text-sm">{ret.customer.email}</p>
            {ret.customer.phone && <p className="text-sm tabular-nums">{ret.customer.phone}</p>}
          </section>

          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Pickup Address</h2>
            {addr ? (
              <address className="mt-3 text-sm not-italic leading-6">
                {['recipient', 'line1', 'line2', 'city', 'state', 'pinCode', 'countryCode', 'phone'].map(
                  k => (addr[k] ? <span key={k} className="block">{String(addr[k])}</span> : null),
                )}
              </address>
            ) : (
              <p className="mt-2 text-sm text-[var(--hl-muted)]">No address recorded.</p>
            )}
          </section>

          <section className={card}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Milestone Timeline</h2>
            <ol className="mt-4 space-y-3 border-l-2 border-[var(--hl-border)] pl-4 text-sm">
              {milestones.map(m => (
                <li key={m.label}>
                  <strong className="block">{m.label}</strong>
                  <time className="text-xs text-[var(--hl-muted)] tabular-nums">
                    {dateTime(m.at)} IST
                  </time>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {modalAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ACTION_CONFIG[modalAction].label}
          className="fixed inset-0 z-50 grid place-items-center bg-[#19151f]/35 p-4"
        >
          <div className="w-full max-w-md rounded-[var(--hl-radius)] bg-white p-6 shadow-xl">
            <h3 className="font-[family-name:var(--font-display)] text-2xl">
              {ACTION_CONFIG[modalAction].label}
            </h3>
            <p className="mt-1 text-sm text-[var(--hl-muted)]">
              Return {ret.returnNumber} · {rupees(ret.refundAmountPaise)}
            </p>

            {(modalAction === 'APPROVED' || modalAction === 'PICKUP_SCHEDULED') && (
              <label className="mt-4 block text-sm font-semibold">
                Pickup date {modalAction === 'APPROVED' ? '(optional)' : ''}
                <input
                  type="datetime-local"
                  value={pickupDate}
                  onChange={e => setPickupDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border p-2.5 text-sm font-normal"
                />
              </label>
            )}

            {modalAction === 'ITEM_RECEIVED' && (
              <label className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--hl-border)] bg-[var(--hl-page)] p-3 text-sm">
                <input
                  type="checkbox"
                  checked={restockItems}
                  onChange={e => setRestockItems(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--hl-primary)]"
                />
                <span>
                  <strong className="block">Restock items in inventory</strong>
                  <span className="text-xs text-[var(--hl-muted)]">
                    Leave unchecked for damaged or defective items. Checking this increments variant stock immediately.
                  </span>
                </span>
              </label>
            )}

            {modalAction === 'COMPLETED' && (
              <label className="mt-4 block text-sm font-semibold">
                Refund reference / UTR (optional)
                <input
                  type="text"
                  value={refundReference}
                  onChange={e => setRefundReference(e.target.value)}
                  placeholder="e.g. UTR123456789 or rfnd_..."
                  className="mt-1.5 w-full rounded-xl border p-2.5 text-sm font-normal"
                />
              </label>
            )}

            <label className="mt-4 block text-sm font-semibold">
              {modalAction === 'REJECTED' ? 'Rejection reason (required)' : 'Note for customer (optional)'}
              <textarea
                rows={3}
                value={adminNote}
                onChange={e => setAdminNote(e.target.value)}
                placeholder={
                  modalAction === 'REJECTED'
                    ? 'Explain why this return cannot be approved...'
                    : 'Optional update note...'
                }
                className="mt-1.5 w-full rounded-xl border p-2.5 text-sm font-normal"
              />
            </label>

            {(modalAction === 'REJECTED' || modalAction === 'COMPLETED' || (modalAction === 'ITEM_RECEIVED' && restockItems)) && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Please confirm: this action updates the return state{modalAction === 'ITEM_RECEIVED' && restockItems ? ' and increments inventory stock' : ''}.
              </p>
            )}

            {actionError && (
              <p role="alert" className="mt-3 text-sm text-[var(--hl-error)]">
                {actionError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalAction(null)}
                disabled={busy}
                className="rounded-xl px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void submitAction()}
                disabled={busy || (modalAction === 'REJECTED' && adminNote.trim().length < 3)}
                className={`min-h-11 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-50 ${
                  ACTION_CONFIG[modalAction].destructive
                    ? 'bg-[var(--hl-error)]'
                    : 'bg-[var(--hl-primary)]'
                }`}
              >
                {busy ? 'Saving…' : `Confirm ${ACTION_CONFIG[modalAction].label}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
