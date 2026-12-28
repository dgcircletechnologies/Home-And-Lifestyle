'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Minus, Plus, Upload, X } from 'lucide-react';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { rupees } from '../store/catalog';
import { StorePhoto } from '../store/storefront-ui';
import {
  ordersApi,
  type ReturnReason,
  type ReturnResolution,
  type ReturnableItemDto,
} from './orders-api';

const REASONS: { value: ReturnReason; label: string }[] = [
  { value: 'DAMAGED_IN_TRANSIT', label: 'Damaged in transit' },
  { value: 'DEFECTIVE', label: 'Defective' },
  { value: 'WRONG_ITEM', label: 'Wrong item received' },
  { value: 'SIZE_OR_COLOR_MISMATCH', label: 'Size / color mismatch' },
  { value: 'NOT_AS_EXPECTED', label: 'Not as expected' },
  { value: 'OTHER', label: 'Other' },
];

export function ReturnModal({
  orderId,
  items,
  uploadsEnabled,
  onClose,
  onSubmitted,
}: {
  orderId: string;
  items: ReturnableItemDto[];
  uploadsEnabled: boolean;
  onClose: () => void;
  onSubmitted: () => Promise<void>;
}) {
  const returnable = useMemo(() => items.filter(i => i.returnableQuantity > 0), [items]);
  const [selected, setSelected] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    if (returnable.length === 1) {
      init[returnable[0].orderItemId] = returnable[0].returnableQuantity;
    }
    return init;
  });
  const [reason, setReason] = useState<ReturnReason>('DAMAGED_IN_TRANSIT');
  const [resolution, setResolution] = useState<ReturnResolution>('REFUND');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, submitting]);

  const toggleItem = (item: ReturnableItemDto) => {
    setSelected(prev => {
      const next = { ...prev };
      if (next[item.orderItemId]) delete next[item.orderItemId];
      else next[item.orderItemId] = item.returnableQuantity;
      return next;
    });
  };

  const setQty = (item: ReturnableItemDto, delta: number) => {
    setSelected(prev => {
      const current = prev[item.orderItemId] ?? 0;
      const nextQty = Math.min(item.returnableQuantity, Math.max(1, current + delta));
      return { ...prev, [item.orderItemId]: nextQty };
    });
  };

  const estimatedRefundPaise = useMemo(() => {
    let total = 0;
    for (const item of returnable) {
      const qty = selected[item.orderItemId] ?? 0;
      if (qty > 0) {
        total += Math.round((item.effectiveLinePaidPaise * qty) / Math.max(1, item.orderedQuantity));
      }
    }
    return Math.round(total / 100) * 100;
  }, [returnable, selected]);

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await ordersApi.uploadReturnPhoto(orderId, file);
      setImages(prev => [...prev, res.url].slice(0, 5));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenItems = Object.entries(selected)
      .filter(([, qty]) => qty > 0)
      .map(([orderItemId, quantity]) => ({ orderItemId, quantity }));

    if (!chosenItems.length) {
      setError('Select at least one item to return.');
      return;
    }
    if (reason === 'OTHER' && description.trim().length < 3) {
      setError('Please describe the issue when selecting Other.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await ordersApi.createReturn(orderId, {
        items: chosenItems,
        reason,
        preferredResolution: resolution,
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(images.length ? { images } : {}),
      });
      await onSubmitted();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit return request.');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#25221F]/45 p-4 backdrop-blur-[2px]"
      onClick={e => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Return Items"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#AAA093]/35 bg-[#FAF6F1] p-6 text-[#25221F] shadow-[0_24px_60px_rgba(37,34,31,0.22)] sm:p-8"
      >
        <button
          type="button"
          aria-label="Close return dialog"
          onClick={onClose}
          disabled={submitting}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-[#25221F] hover:bg-[#E5D6C4]/50"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C]">Returns</p>
        <h2 className="mt-1 font-serif text-[28px] font-semibold leading-tight text-[#25221F] sm:text-[32px]">
          <StoreItalicLastWord text="Return Items" />
        </h2>
        <p className="mt-1.5 text-sm text-[#756b64]">
          Choose the pieces you wish to return and tell us how we can make this right.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#756b64]">
              Select items
            </p>
            <div className="mt-2.5 space-y-2.5">
              {returnable.map(item => {
                const qty = selected[item.orderItemId] ?? 0;
                const checked = qty > 0;
                return (
                  <div
                    key={item.orderItemId}
                    className={`grid min-w-0 grid-cols-[auto_3rem_minmax(0,1fr)] items-center gap-3 rounded-2xl border p-3 transition-colors sm:flex ${
                      checked ? 'border-[#8B5E3C] bg-white' : 'border-[#E5D6C4] bg-[#F4EFE6]/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item)}
                      aria-label={`Select ${item.productName}`}
                      className="h-4 w-4 accent-[#8B5E3C]"
                    />
                    <div className="store-order-photo h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#E5D6C4]">
                      <StorePhoto url={item.image?.url} alt={item.image?.altText || item.productName} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#25221F]">{item.productName}</p>
                      <p className="text-xs text-[#756b64]">
                        SKU {item.sku} · Max {item.returnableQuantity}
                      </p>
                    </div>
                    {checked && (
                      <div className="col-span-3 flex items-center justify-self-end gap-1.5 rounded-full border border-[#D5BCA1] bg-[#FAF6F1] px-2 py-1 sm:col-auto">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.productName}`}
                          onClick={() => setQty(item, -1)}
                          disabled={qty <= 1}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#25221F] disabled:opacity-35"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="min-w-[1.25rem] text-center font-sans text-sm font-semibold tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.productName}`}
                          onClick={() => setQty(item, 1)}
                          disabled={qty >= item.returnableQuantity}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#25221F] disabled:opacity-35"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid min-w-0 gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#756b64]" style={{ display: 'grid' }}>
              Reason
              <div className="relative min-w-0">
                <select
                  value={reason}
                  onChange={e => setReason(e.target.value as ReturnReason)}
                  className="w-full min-w-0 appearance-none rounded-xl border border-[#D5BCA1] bg-white py-2.5 pl-4 pr-10 text-sm font-medium normal-case tracking-normal text-[#25221F]"
                >
                  {REASONS.map(r => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655B]" aria-hidden="true" />
              </div>
            </label>

            <label className="grid min-w-0 gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#756b64]" style={{ display: 'grid' }}>
              Preferred resolution
              <div className="relative min-w-0">
                <select
                  value={resolution}
                  onChange={e => setResolution(e.target.value as ReturnResolution)}
                  className="w-full min-w-0 appearance-none rounded-xl border border-[#D5BCA1] bg-white py-2.5 pl-4 pr-10 text-sm font-medium normal-case tracking-normal text-[#25221F]"
                >
                  <option value="REFUND">Refund</option>
                  <option value="REPLACEMENT">Replacement</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655B]" aria-hidden="true" />
              </div>
            </label>
          </div>

          <label className="grid min-w-0 gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#756b64]" style={{ display: 'grid' }}>
            Details / comments {reason === 'OTHER' ? '(required)' : '(optional)'}
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Tell us about the issue (e.g., packaging damage, shade difference)..."
              className="w-full min-w-0 rounded-xl border border-[#D5BCA1] bg-white px-3.5 py-2.5 text-sm font-normal normal-case tracking-normal text-[#25221F]"
            />
          </label>

          {uploadsEnabled && (
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#756b64]">
                Proof photos (optional, up to 5)
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                {images.map((url, idx) => (
                  <div key={url} className="relative h-14 w-14 overflow-hidden rounded-lg border border-[#D5BCA1]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Proof ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => setImages(prev => prev.filter(u => u !== url))}
                      className="absolute right-0.5 top-0.5 rounded-full bg-[#25221F]/80 p-0.5 text-white"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
                {images.length < 5 && (
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-[#8B5E3C] bg-white px-3 py-2 text-xs font-semibold text-[#8B5E3C] hover:bg-[#F4EFE6]">
                    <Upload size={14} aria-hidden="true" />
                    {uploading ? 'Uploading…' : 'Upload photo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={uploading}
                      onChange={e => void handlePhotoUpload(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between rounded-2xl border border-[#E5D6C4] bg-[#F4EFE6] px-4 py-3">
            <span className="text-sm font-medium text-[#554b47]">Estimated Refund</span>
            <strong className="font-sans text-lg font-bold text-[#25221F] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
              {rupees(estimatedRefundPaise)}
            </strong>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-[#a43e35]">
              {error}
            </p>
          )}

          <div className="mt-5 grid w-full grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full border border-[#D5BCA1] bg-white px-3 text-xs font-semibold text-[#25221F] hover:bg-[#F4EFE6] sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="btn-primary-gradient inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full border-0 px-3 text-xs font-semibold text-white outline-none disabled:opacity-60 sm:text-sm"
            >
              {submitting ? 'Submitting…' : 'Submit Return'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
