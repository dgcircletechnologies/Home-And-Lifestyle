export type AvailableCoupon = {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  scope: string;
  discountType: 'FIXED' | 'PERCENTAGE';
  discountValue: number;
  minOrderValue: number | null;
  maxDiscount: number | null;
  expiresAt: string | null;
  eligible: boolean;
  estimatedSavings: number;
  shortfallAmount: number;
  lockedReason?: string;
};

export type AutoOffer = {
  id: string;
  name: string;
  discountType: 'FIXED' | 'PERCENTAGE';
  discountValue: number;
  headline: string;
  endsAt: string | null;
};

export type AvailableCouponsResponse = {
  coupons: AvailableCoupon[];
  autoOffers: AutoOffer[];
};
