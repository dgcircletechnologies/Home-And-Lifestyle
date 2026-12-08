import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from './apiClient';
import type { Cart, GuestCartItem } from '../types';

const KEY = 'guest-cart-v1';
export type GuestLine = GuestCartItem;
export const guestCart = {
  read: async (): Promise<GuestCartItem[]> => {
    let value: unknown;
    try { value = JSON.parse(await AsyncStorage.getItem(KEY) ?? '[]'); } catch { return []; }
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is GuestCartItem =>
      !!item && typeof item === 'object' && typeof item.variantId === 'string' &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 1_000_000,
    ).slice(0, 100).map(item => {
      const cleanMessage = typeof item.giftMessage === 'string' ? item.giftMessage.trim().slice(0, 250) : '';
      return {
        variantId: item.variantId,
        quantity: item.quantity,
        ...(item.giftWrapSelected ? { giftWrapSelected: true } : {}),
        ...(item.giftWrapSelected && cleanMessage ? { giftMessage: cleanMessage } : {}),
      };
    });
  },
  write: (items: GuestCartItem[]) => AsyncStorage.setItem(KEY, JSON.stringify(items)),
  clear: () => AsyncStorage.removeItem(KEY),
};
const couponQuery = (code?: string) => {
  const clean = code?.trim();
  return clean ? `?couponCode=${encodeURIComponent(clean)}` : '';
};
export const cartApi = {
  get: (couponCode?: string) => apiClient<Cart>(`cart${couponQuery(couponCode)}`),
  merge: (items: GuestCartItem[]) => apiClient<Cart>('cart/merge', { method: 'POST', body: { items } }),
  preview: (items: GuestCartItem[], couponCode?: string) => {
    const clean = couponCode?.trim();
    return apiClient<Cart>('cart/preview', { method: 'POST', body: { items, ...(clean ? { couponCode: clean } : {}) }, auth: false });
  },
  add: (variantId: string, quantity = 1) => apiClient<Cart>('cart/items', { method: 'POST', body: { variantId, quantity } }),
  update: (itemId: string, quantity: number) => apiClient<Cart>(`cart/items/${encodeURIComponent(itemId)}`, { method: 'PATCH', body: { quantity } }),
  setGift: (itemId: string, giftWrapSelected: boolean, giftMessage: string | null) =>
    apiClient<Cart>(`cart/items/${encodeURIComponent(itemId)}/gift`, {
      method: 'PATCH',
      body: { giftWrapSelected, giftMessage: giftWrapSelected ? (giftMessage?.trim().slice(0, 250) || null) : null },
    }),
  remove: (itemId: string) => apiClient<Cart>(`cart/items/${encodeURIComponent(itemId)}`, { method: 'DELETE' }),
  getCart: (couponCode?: string) => cartApi.get(couponCode),
  addCartItem: (item: GuestCartItem) => apiClient<Cart>('cart/items', { method: 'POST', body: item }),
  updateCartItem: (itemId: string, quantity: number) => cartApi.update(itemId, quantity),
  removeCartItem: (itemId: string) => cartApi.remove(itemId),
  mergeCart: (items: GuestCartItem[]) => cartApi.merge(items),
  previewCart: (items: GuestCartItem[], couponCode?: string) => cartApi.preview(items, couponCode),
};
