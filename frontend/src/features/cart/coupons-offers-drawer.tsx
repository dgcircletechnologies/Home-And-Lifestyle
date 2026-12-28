'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, BadgePercent, Check, ChevronRight, Lock, Sparkles } from 'lucide-react';
import type { AutoOffer, AvailableCoupon } from './coupons-offers-types';

const formatInr = (amount: number) => `₹${new Intl.NumberFormat('en-IN').format(Math.round(amount))}`;

export function TicketCouponCard({
  coupon,
  appliedCode,
  appliedSavingsRupees,
  busyCode,
  notchBgClass = 'bg-[#FAF6F1]',
  onApply,
  onRemove,
}: {
  coupon: AvailableCoupon;
  appliedCode?: string | null;
  appliedSavingsRupees?: number;
  busyCode?: string;
  notchBgClass?: string;
  onApply: (code: string) => void;
  onRemove: () => void;
}) {
  const isApplied = Boolean(appliedCode && appliedCode.toUpperCase() === coupon.code.toUpperCase());
  const isBusy = busyCode === coupon.code;
  const locked = !isApplied && !coupon.eligible;

  return (
    <div
      className={`relative rounded-2xl border border-[#E5D6C4] px-4 py-3.5 transition-colors ${
        locked ? 'bg-[#FAF6F1]/80 opacity-85' : 'bg-white'
      }`}
    >
      {/* Left & right semicircular ticket notches */}
      <span
        aria-hidden="true"
        className={`absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-r border-[#E5D6C4] ${notchBgClass}`}
      />
      <span
        aria-hidden="true"
        className={`absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-l border-[#E5D6C4] ${notchBgClass}`}
      />

      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF6F1] text-[#25221F]">
          <BadgePercent size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          {isApplied ? (
            <p className="font-sans text-[15px] font-semibold text-[#4A6343] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
              Applied — You saved {formatInr(appliedSavingsRupees ?? coupon.estimatedSavings)}
            </p>
          ) : coupon.eligible ? (
            <p className="font-sans text-[15px] font-semibold text-[#4A6343] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
              Save {formatInr(coupon.estimatedSavings)}
            </p>
          ) : (
            <p className="font-sans text-[14px] font-semibold text-[#25221F] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
              {coupon.lockedReason || `Add ${formatInr(coupon.shortfallAmount)} more to unlock`}
            </p>
          )}
          <p className="mt-0.5 text-xs leading-relaxed text-[#756b64]">{coupon.subtitle}</p>
        </div>
        {locked && (
          <span className="mt-0.5 text-[#887D70]" aria-label="Locked coupon">
            <Lock size={15} aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-[#E5D6C4] pt-2.5">
        <code className="font-sans text-xs font-bold tracking-[0.08em] text-[#25221F] uppercase">
          {coupon.code}
        </code>

        {isApplied ? (
          <div className="flex shrink-0 items-center gap-3">
            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-medium text-[#4A6343]">
              <Check size={13} aria-hidden="true" /> Applied
            </span>
                <button
                  type="button"
                  onClick={onRemove}
                  className="!border-0 !bg-transparent !p-0 !text-[13px] !font-medium !leading-none !text-[#A63D32] underline underline-offset-2 whitespace-nowrap transition-colors hover:!text-[#7F2A21]"
                >
                  Remove
                </button>
          </div>
        ) : coupon.eligible ? (
          <button
            type="button"
            disabled={Boolean(busyCode)}
            onClick={() => onApply(coupon.code)}
            className="!border-0 !bg-transparent !p-0 text-sm font-bold !text-[#8B5E3C] hover:underline disabled:opacity-50"
          >
            {isBusy ? 'Applying…' : 'Apply'}
          </button>
        ) : (
          <Link
            href="/shop"
            className="inline-flex items-center gap-0.5 text-xs font-bold text-[#8B5E3C] hover:underline"
          >
            {coupon.lockedReason ? 'Browse pieces' : `Add ${formatInr(coupon.shortfallAmount)} more`} <ChevronRight size={13} aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function CouponsOffersDrawer({
  open,
  coupons,
  autoOffers,
  appliedCode,
  appliedSavingsRupees,
  busyCode,
  onClose,
  onApplyCode,
  onRemoveCoupon,
  returnLabel = 'View Cart',
  backLabel = 'Back to cart',
}: {
  open: boolean;
  coupons: AvailableCoupon[];
  autoOffers: AutoOffer[];
  appliedCode: string | null;
  appliedSavingsRupees: number;
  busyCode: string;
  onClose: () => void;
  onApplyCode: (code: string) => Promise<{ ok: boolean; message?: string }>;
  onRemoveCoupon: () => void;
  returnLabel?: string;
  backLabel?: string;
}) {
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');
  const [tab, setTab] = useState<'ALL' | 'COUPONS' | 'OFFERS'>('ALL');

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualCode.trim().toUpperCase();
    if (!trimmed) return;
    setManualError('');
    const res = await onApplyCode(trimmed);
    if (!res.ok) {
      setManualError(res.message || 'This coupon code could not be applied.');
    } else {
      setManualCode('');
    }
  };

  const handleCardApply = async (code: string) => {
    setManualError('');
    const res = await onApplyCode(code);
    if (!res.ok) {
      setManualError(res.message || 'This coupon code could not be applied.');
    }
  };

  const showCoupons = tab === 'ALL' || tab === 'COUPONS';
  const showOffers = (tab === 'ALL' || tab === 'OFFERS') && autoOffers.length > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-[#25221F]/40 backdrop-blur-[2px]"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Coupons & Offers"
        className="flex h-full w-full flex-col bg-[#FAF6F1] text-[#25221F] shadow-[-16px_0_48px_rgba(37,34,31,0.18)] md:max-w-[460px]"
      >
        {/* Sticky Header */}
        <header className="flex items-center gap-3 border-b border-[#E5D6C4] bg-[#FAF6F1] px-5 py-4">
          <button
            type="button"
            aria-label={backLabel}
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full !border-0 !bg-transparent !p-0 text-[#25221F] hover:!bg-[#E5D6C4]/50"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <h2 className="font-serif text-2xl font-semibold text-[#25221F]">
            Coupons &amp; <em className="store-heading-emphasis">Offers</em>
          </h2>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Manual Coupon Code Input */}
          <div>
            <form
              onSubmit={submitManual}
              className="flex items-center gap-3 rounded-xl border border-[#D5BCA1] bg-white px-4 py-2.5 transition-colors focus-within:border-[#8B5E3C] focus-within:ring-2 focus-within:ring-[#8B5E3C]/20"
            >
              <input
                type="text"
                value={manualCode}
                onChange={e => {
                  setManualCode(e.target.value.toUpperCase());
                  if (manualError) setManualError('');
                }}
                placeholder="Enter Coupon Code"
                maxLength={40}
                autoComplete="off"
                aria-label="Enter Coupon Code"
                className="min-w-0 flex-1 !border-0 bg-transparent text-sm font-medium text-[#25221F] placeholder:text-[#887D70] !outline-none !ring-0 focus:!border-0 focus:!outline-none focus:!ring-0 focus-visible:!outline-none focus-visible:!ring-0"
              />
              <button
                type="submit"
                disabled={Boolean(busyCode) || !manualCode.trim()}
                className="!border-0 !bg-transparent !p-0 text-sm font-bold text-[#8B5E3C] hover:underline disabled:opacity-45"
              >
                {busyCode === manualCode.trim().toUpperCase() ? 'Checking…' : 'Apply'}
              </button>
            </form>
            {manualError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#A63D32]">
                {manualError}
              </p>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter coupons and offers">
            {[
              { key: 'ALL' as const, label: 'All' },
              { key: 'COUPONS' as const, label: 'Coupons' },
              ...(autoOffers.length > 0 ? [{ key: 'OFFERS' as const, label: 'Offers' }] : []),
            ].map(pill => {
              const active = tab === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(pill.key)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? '!border-[#8B5E3C] !bg-[#EFE5D8] !text-[#25221F]'
                      : '!border-[#E5D6C4] !bg-white !text-[#554b47]'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Available Coupons */}
          {showCoupons && (
            <section aria-label="Available coupons">
              <h3 className="font-sans text-base font-bold text-[#25221F]">Available Coupons</h3>
              <p className="mt-0.5 text-xs text-[#756b64]">
                Apply a coupon to save on your order.
              </p>
              {coupons.length > 0 ? (
                <div className="mt-3.5 space-y-3">
                  {coupons.map(coupon => (
                    <TicketCouponCard
                      key={coupon.id}
                      coupon={coupon}
                      appliedCode={appliedCode}
                      appliedSavingsRupees={appliedSavingsRupees}
                      busyCode={busyCode}
                      notchBgClass="bg-[#FAF6F1]"
                      onApply={c => void handleCardApply(c)}
                      onRemove={onRemoveCoupon}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-3.5 rounded-2xl border border-dashed border-[#D5BCA1] bg-white/70 p-5 text-center text-xs text-[#756b64]">
                  No public coupons are listed right now. If you have a promo code, enter it above.
                </div>
              )}
            </section>
          )}

          {/* Active Auto-Applied Offers */}
          {showOffers && (
            <section aria-label="Active offers">
              <h3 className="font-sans text-base font-bold text-[#25221F]">Active Offers</h3>
              <p className="mt-0.5 text-xs text-[#756b64]">Automatically applied at checkout.</p>
              <div className="mt-3.5 space-y-2.5">
                {autoOffers.map(offer => (
                  <div
                    key={offer.id}
                    className="flex items-center gap-3.5 rounded-xl border border-[#E5D6C4] bg-white px-4 py-3.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e5f1e7] text-[#4A6343]">
                      <Sparkles size={15} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#4A6343]">{offer.headline}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#25221F]">{offer.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Bottom Summary Bar */}
        <footer className="flex items-center justify-between gap-4 border-t border-[#E5D6C4] bg-white px-5 py-3.5">
          <div>
            <strong className="block font-sans text-lg font-bold text-[#4A6343] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
              {formatInr(appliedSavingsRupees)}
            </strong>
            <span className="block text-xs text-[#756b64]">Coupon savings</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-primary-gradient inline-flex items-center justify-center rounded-full px-7 py-2.5 text-sm font-semibold"
          >
            {returnLabel}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
