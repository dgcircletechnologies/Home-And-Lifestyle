'use client';

import { Check, ChevronRight, TicketPercent } from 'lucide-react';
import type { AvailableCoupon } from './coupons-offers-types';
import { TicketCouponCard } from './coupons-offers-drawer';

const formatInr = (amount: number) => `₹${new Intl.NumberFormat('en-IN').format(Math.round(amount))}`;

export function CouponsOffersCard({
  coupons,
  appliedCode,
  appliedSavingsRupees,
  busyCode,
  couponMessage,
  onApplyCode,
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
  const appliedPublicCoupon = appliedCode
    ? coupons.find(c => c.code.toUpperCase() === appliedCode.toUpperCase())
    : null;
  const featuredCoupon = appliedPublicCoupon ?? coupons[0] ?? null;
  const isAppliedSecret = Boolean(appliedCode && !appliedPublicCoupon);

  return (
    <div className="my-4 rounded-2xl border border-[#E5D6C4]/80 bg-[#FAF6F1] p-4">
      <h3 className="font-serif text-lg font-semibold text-[#25221F]">Coupons &amp; Offers</h3>

      <div className="mt-3">
        {isAppliedSecret && appliedCode ? (
          <div className="relative rounded-2xl border border-[#E5D6C4] bg-white px-4 py-3.5">
            <span
              aria-hidden="true"
              className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-r border-[#E5D6C4] bg-[#FAF6F1]"
            />
            <span
              aria-hidden="true"
              className="absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-l border-[#E5D6C4] bg-[#FAF6F1]"
            />
            <p className="font-sans text-[15px] font-semibold text-[#4A6343] tabular-nums lining-nums [font-variant-numeric:lining-nums_tabular-nums]">
              Applied — You saved {formatInr(appliedSavingsRupees)}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#E5D6C4] pt-2.5">
              <code className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-[#25221F]">
                {appliedCode}
              </code>
              <div className="flex shrink-0 items-center gap-3">
                <span className="inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-medium text-[#4A6343]">
                  <Check size={13} aria-hidden="true" /> Applied
                </span>
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  className="!border-0 !bg-transparent !p-0 !text-[13px] !font-medium !leading-none !text-[#A63D32] underline underline-offset-2 whitespace-nowrap transition-colors hover:!text-[#7F2A21]"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : featuredCoupon ? (
          <TicketCouponCard
            coupon={featuredCoupon}
            appliedCode={appliedCode}
            appliedSavingsRupees={appliedSavingsRupees}
            busyCode={busyCode}
            notchBgClass="bg-[#FAF6F1]"
            onApply={onApplyCode}
            onRemove={onRemoveCoupon}
          />
        ) : (
          <button
            type="button"
            onClick={onOpenDrawer}
            className="flex w-full items-center justify-between rounded-2xl border border-dashed border-[#D5BCA1] !bg-[#FAF6F1]/70 px-4 py-3 text-left text-xs font-medium !text-[#554b47] hover:!border-[#8B5E3C]"
          >
            <span className="inline-flex items-center gap-2">
              <TicketPercent size={16} className="text-[#8B5E3C]" aria-hidden="true" />
              Have a coupon code? Apply it here
            </span>
            <ChevronRight size={15} className="text-[#8B5E3C]" aria-hidden="true" />
          </button>
        )}
      </div>

      {couponMessage && !appliedCode && (
        <p className="store-cart-warning mt-2" role="status">
          {couponMessage}
        </p>
      )}

      <div className="my-3.5 flex justify-center">
        <button
          type="button"
          onClick={onOpenDrawer}
          className="mx-auto !inline-flex !min-h-0 items-center justify-center gap-1 whitespace-nowrap !border-0 !bg-transparent !py-1.5 !px-0 !text-[13px] font-medium !text-[#8B5E3C] hover:!text-[#734D30] hover:underline"
        >
          <span>View all</span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
