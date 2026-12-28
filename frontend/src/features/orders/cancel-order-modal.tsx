'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X } from 'lucide-react';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { rupees } from '../store/catalog';
import { ordersApi, type CancelReason } from './orders-api';

export const cancelReasons: { value: CancelReason; label: string }[] = [
  { value: 'ORDERED_BY_MISTAKE', label: 'Ordered by mistake' },
  { value: 'CHANGED_MY_MIND', label: 'Changed my mind' },
  { value: 'FOUND_BETTER_PRICE', label: 'Found a better price' },
  { value: 'DELIVERY_TAKING_TOO_LONG', label: 'Delivery taking too long' },
  { value: 'WRONG_ADDRESS_OR_ITEM', label: 'Wrong address or item' },
  { value: 'OTHER', label: 'Other' },
];

export function CancelOrderModal({ orderId, paidPaise, onClose, onCancelled }: { orderId: string; paidPaise: number; onClose: () => void; onCancelled: () => Promise<void> }) {
  const [reason, setReason] = useState<CancelReason>('ORDERED_BY_MISTAKE');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); };
  }, [busy, onClose]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError('');
    try { await ordersApi.cancel(orderId, { reason, ...(note.trim() ? { note: note.trim() } : {}) }); await onCancelled(); onClose(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not cancel this order. Please refresh and try again.'); }
    finally { setBusy(false); }
  };
  return createPortal(<div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#25221F]/45 p-4" onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-label="Cancel Order" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E5D6C4] bg-[#FAF6F1] p-6 text-[#25221F] shadow-xl sm:p-8">
      <button type="button" aria-label="Close cancellation dialog" onClick={onClose} disabled={busy} className="absolute right-4 top-4 rounded-full p-2 hover:bg-[#E5D6C4]/60"><X size={18}/></button>
      <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#8B5E3C]">Order help</p>
      <h2 className="mt-1 font-serif text-[30px] leading-tight"><StoreItalicLastWord text="Cancel Order"/></h2>
      <p className="mt-2 text-sm text-[#756b64]">This action cannot be undone.</p>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="grid gap-2 text-sm font-semibold" style={{ display: 'grid' }}>Reason for cancellation<div className="relative min-w-0"><select required value={reason} onChange={event => setReason(event.target.value as CancelReason)} className="w-full appearance-none rounded-xl border border-[#D5BCA1] bg-white py-3 pl-4 pr-10 text-[#25221F]">{cancelReasons.map(item => <option value={item.value} key={item.value}>{item.label}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655B]" aria-hidden="true" /></div></label>
        <label className="grid gap-2 text-sm font-semibold" style={{ display: 'grid' }}>Additional note (optional)<textarea value={note} maxLength={500} onChange={event => setNote(event.target.value)} rows={3} className="w-full rounded-xl border border-[#D5BCA1] bg-white p-3 text-[#25221F]"/></label>
        <p className="rounded-xl bg-[#E5D6C4]/50 p-3 text-sm">{paidPaise > 0 ? `Refund of ${rupees(paidPaise)} will be marked pending for processing to your original payment method.` : 'No payment charge applies to this order.'}</p>
        {error && <p role="alert" className="text-sm text-[#A63D32]">{error}</p>}
        <div className="mt-5 grid w-full grid-cols-2 gap-2.5 sm:gap-3"><button type="button" onClick={onClose} disabled={busy} className="inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full border border-[#D5BCA1] bg-white px-3 text-xs font-semibold text-[#25221F] hover:bg-[#F4EFE6] sm:text-sm">Keep Order</button><button type="submit" disabled={busy} className="btn-primary-gradient inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full border-0 px-3 font-sans text-xs font-semibold text-white outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm">{busy ? 'Cancelling…' : 'Confirm Cancel'}</button></div>
      </form>
    </div>
  </div>, document.body);
}
