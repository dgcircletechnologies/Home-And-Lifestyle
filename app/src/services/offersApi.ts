import { apiClient } from './apiClient';

export type AvailableCoupon = {
  id: string; code: string; name: string; subtitle: string;
  scope: 'CART' | 'SELECTED'; appliesTo: 'ALL' | 'CATEGORIES' | 'PRODUCTS';
  discountType: 'FIXED' | 'PERCENTAGE'; discountValue: number;
  eligible: boolean; estimatedSavings: number; shortfallAmount: number;
};
export type AutoOffer = { id: string; name: string; headline: string; discountType: 'FIXED' | 'PERCENTAGE'; discountValue: number };
export type AvailableOffers = { coupons: AvailableCoupon[]; autoOffers: AutoOffer[] };
export const offersApi = {
  available: (cartTotalPaise: number) => apiClient<AvailableOffers>(`coupons/available?cartTotal=${encodeURIComponent(String(Math.round(cartTotalPaise / 100)))}`, { auth: false }),
};
