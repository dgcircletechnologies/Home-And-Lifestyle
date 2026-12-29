'use client';

import { Check, ChevronRight, TicketPercent } from 'lucide-react';
import type { AvailableCoupon } from './coupons-offers-types';

const formatInr = (amount: number) => `₹${new Intl.NumberFormat('en-IN').format(Math.round(amount))}`;

export function CouponsOffersCard({
  appliedCode,
  appliedSavingsRupees,
  couponMessage,
  onRemoveCoupon,
  onOpenDrawer,
}: {
  coupons: AvailableCoupon[];
  appliedCode: string | null;
  appliedSavingsRupees: number;
  busyCode: string;
  couponMessage: string;
  onApplyCode: (code: string) => void;
  onRemoveCoupon: () => void;
  onOpenDrawer: () => void;
}) {
  return (
    <div className="my-3 w-full">
      {appliedCode ? (
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenDrawer}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onOpenDrawer();
            }
          }}
          className="flex w-full cursor-pointer flex-row items-center justify-between gap-3 rounded-xl border border-[#8B5E3C]/40 bg-[#F2F6F0] px-3.5 py-3 text-left transition-colors hover:bg-[#E7EFE4] active:bg-[#E7EFE4]"
        >
          <span className="flex min-w-0 flex-1 flex-row items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2ECE0] text-[#15803D]"
              aria-hidden="true"
            >
              <Check className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold leading-tight text-[#25221F]">
                {appliedCode} applied
              </span>
              <span className="mt-0.5 block truncate text-[11px] font-medium leading-tight text-[#15803D] tabular-nums">
                You saved {formatInr(appliedSavingsRupees)}
              </span>
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onRemoveCoupon();
              }}
              className="!min-h-0 !border-0 !bg-transparent !p-0 !text-xs !font-semibold !leading-none !text-[#A63D32] underline underline-offset-2 whitespace-nowrap hover:!text-[#7F2A21]"
            >
              Remove
            </button>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B5E3C]" aria-hidden="true" />
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenDrawer}
          className="store-coupons-trigger flex w-full flex-row items-center justify-between gap-3 rounded-xl border border-[#E5D6C4] bg-[#FAF6F1] px-3.5 py-3 text-left transition-colors hover:bg-[#EFE5D8] active:bg-[#EFE5D8]"
        >
          <span className="flex min-w-0 flex-1 flex-row items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFE5D8] text-[#4C341E]"
              aria-hidden="true"
            >
              <TicketPercent className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold leading-tight text-[#25221F]">
                Coupons &amp; Offers
              </span>
              <span className="mt-0.5 block truncate text-[11px] leading-tight text-[#887D70]">
                View available offers
              </span>
            </span>
          </span>
          <span className="flex shrink-0 items-center" data-coupon-chevron="true">
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B5E3C]" aria-hidden="true" />
          </span>
        </button>
      )}
      {couponMessage && !appliedCode && (
        <p className="store-cart-warning mt-1.5" role="status">
          {couponMessage}
        </p>
      )}
    </div>
  );
}
