import type { Prisma } from '../../generated/prisma/client';

/** The same publication window used for public catalogue prices and offer messaging. */
export const activeAutomaticPromotionWhere = (now: Date): Prisma.PromotionWhereInput => ({
  lifecycle: 'PUBLISHED',
  enabled: true,
  AND: [
    { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
    { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
  ],
});

const inrNumber = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** Format an active promotion rule into its public offer badge label (e.g. "15% OFF" or "₹200 OFF"). */
export const promotionDiscountLabel = (rule: {
  kind: string;
  amountPaise: number | null;
  percentBasisPoints: number | null;
}): string | null => {
  if (rule.kind === 'FIXED' && rule.amountPaise && rule.amountPaise > 0) {
    return `₹${inrNumber.format(Math.round(rule.amountPaise / 100))} OFF`;
  }
  if (rule.kind === 'PERCENTAGE' && rule.percentBasisPoints && rule.percentBasisPoints > 0) {
    return `${inrNumber.format(rule.percentBasisPoints / 100)}% OFF`;
  }
  return null;
};
