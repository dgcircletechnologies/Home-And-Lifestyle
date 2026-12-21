import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ApiError } from '../services/apiClient';
import { cartApi, guestCart } from '../services/cartApi';
import { useAuth } from './AuthContext';
import type { Cart, GuestCartItem } from '../types';

type CartValue = {
  items: Cart['items'];
  guestItems: GuestCartItem[];
  summary: Cart | null;
  isLoading: boolean;
  error: string | null;
  couponError: string | null;
  couponCode: string | null;
  mergeNotes: string[];
  refresh: () => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemIdOrVariantId: string, quantity: number) => Promise<void>;
  removeItem: (itemIdOrVariantId: string) => Promise<void>;
  setGiftWrap: (itemIdOrVariantId: string, enabled: boolean, message?: string | null) => Promise<void>;
  applyCoupon: (code: string) => Promise<Cart>;
  removeCoupon: () => Promise<void>;
  clearLocalCart: () => Promise<void>;
  totalCount: number;
  subtotal: number;
  discountTotal: number;
  couponDiscount: number;
  giftWrapTotal: number;
  grandTotal: number;
  hasStockIssues: boolean;
};

const Context = createContext<CartValue | null>(null);
const EMPTY_CART: Cart = {
  currency: 'INR',
  items: [],
  itemCount: 0,
  subtotalPaise: 0,
  automaticDiscountPaise: 0,
  couponDiscountPaise: 0,
  giftWrapTotalPaise: 0,
  estimatedTotalPaise: 0,
  coupon: null,
  canCheckout: false,
  note: 'Prices and stock are rechecked at checkout.',
};
const messageFor = (error: unknown) => error instanceof Error ? error.message : 'Could not update the cart.';
const logCartError = (context: string, cause: unknown) => {
  if (__DEV__) {
    if (cause instanceof ApiError) {
      console.warn(`[Cart] ${context} failed (${cause.status} ${cause.code}): ${cause.message}`);
    } else {
      console.warn(`[Cart] ${context} failed:`, cause);
    }
  }
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isRestoring, registerPostLoginHandler } = useAuth();
  const account = user?.role === 'CUSTOMER';
  const [guestItems, setGuestItems] = useState<GuestCartItem[]>([]);
  const [summary, setSummary] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [mergeNotes, setMergeNotes] = useState<string[]>([]);
  const couponRef = useRef<string | null>(null);
  const accountRef = useRef(account);
  accountRef.current = account;
  const identityRef = useRef(user?.id ?? null);
  identityRef.current = user?.id ?? null;
  const operation = useRef<Promise<unknown>>(Promise.resolve());
  const queue = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const pending = operation.current.then(task, task);
    operation.current = pending.catch(() => undefined);
    return pending;
  }, []);

  const receive = useCallback((cart: Cart, requestedCoupon = couponRef.current) => {
    setSummary(cart);
    if (requestedCoupon && cart.coupon?.valid === false) {
      setCouponError(cart.coupon.message || 'This coupon cannot be applied.');
    } else {
      setCouponError(null);
    }
  }, []);

  const receiveAccountMutation = useCallback(async (cart: Cart) => {
    receive(cart);
    if (couponRef.current) receive(await cartApi.getCart(couponRef.current));
  }, [receive]);

  const mergeStored = useCallback(() => queue(async () => {
    const stored = await guestCart.read();
    if (!stored.length) return;
    const merged = await cartApi.mergeCart(stored);
    await guestCart.clear();
    setGuestItems([]);
    setMergeNotes(merged.notes ?? []);
    receive(merged);
  }), [queue, receive]);

  useEffect(() => registerPostLoginHandler(async () => {
    try { await mergeStored(); }
    catch (cause) { logCartError('mergeStored', cause); setError(messageFor(cause)); throw cause; }
  }), [registerPostLoginHandler, mergeStored]);

  const refresh = useCallback(() => queue(async () => {
    const identity = identityRef.current;
    setIsLoading(true);
    try {
      if (accountRef.current) {
        const stored = await guestCart.read();
        if (stored.length) {
          const merged = await cartApi.mergeCart(stored);
          await guestCart.clear();
          setGuestItems([]);
          setMergeNotes(merged.notes ?? []);
        }
        const cart = await cartApi.getCart(couponRef.current ?? undefined);
        if (identityRef.current === identity) receive(cart);
      } else {
        const stored = await guestCart.read();
        if (!stored.length) {
          if (identityRef.current === identity) {
            setGuestItems([]);
            couponRef.current = null;
            setCouponCode(null);
            receive(EMPTY_CART, null);
          }
        } else {
          const cart = await cartApi.previewCart(stored, couponRef.current ?? undefined);
          if (identityRef.current === identity) { setGuestItems(stored); receive(cart); }
        }
      }
      setError(null);
    } catch (cause) { logCartError('refresh', cause); setError(messageFor(cause)); }
    finally { setIsLoading(false); }
  }), [queue, receive]);

  useEffect(() => {
    if (!isRestoring) {
      setSummary(null);
      void refresh();
    }
  }, [account, isRestoring, refresh]);

  const mutateGuest = useCallback(async (change: (items: GuestCartItem[]) => GuestCartItem[], validate?: (cart: Cart) => void) => {
    const current = await guestCart.read();
    const next = change(current);
    if (!next.length) {
      await guestCart.write([]);
      setGuestItems([]);
      couponRef.current = null;
      setCouponCode(null);
      receive(EMPTY_CART, null);
      return;
    }
    const preview = await cartApi.previewCart(next, couponRef.current ?? undefined);
    validate?.(preview);
    await guestCart.write(next);
    setGuestItems(next);
    receive(preview);
  }, [receive]);

  const perform = useCallback(<T,>(task: () => Promise<T>) => queue(async () => {
    try { const result = await task(); setError(null); return result; }
    catch (cause) { logCartError('mutation', cause); setError(messageFor(cause)); throw cause; }
  }), [queue]);

  const resolveLine = useCallback((key: string) => summary?.items.find(line => line.itemId === key || line.variantId === key), [summary]);
  const addItem = (variantId: string, quantity = 1) => perform(async () => {
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Quantity must be a positive whole number.');
    if (accountRef.current) await receiveAccountMutation(await cartApi.addCartItem({ variantId, quantity }));
    else await mutateGuest(items => {
      const existing = items.find(item => item.variantId === variantId);
      return existing ? items.map(item => item.variantId === variantId ? { ...item, quantity: item.quantity + quantity } : item)
        : [...items, { variantId, quantity }];
    }, preview => {
      const line = preview.items.find(item => item.variantId === variantId);
      if (!line || line.warning || !line.variant) throw new Error(line?.warning || 'This piece is unavailable right now.');
    });
  });

  const updateQuantity = (key: string, quantity: number) => perform(async () => {
    if (!Number.isInteger(quantity) || quantity < 0) throw new Error('Quantity must be a whole number.');
    const line = resolveLine(key);
    if (accountRef.current) {
      if (!line?.itemId) throw new Error('Cart item was not found.');
      await receiveAccountMutation(quantity === 0 ? await cartApi.removeCartItem(line.itemId) : await cartApi.updateCartItem(line.itemId, quantity));
    } else {
      if (!line) throw new Error('Cart item was not found.');
      await mutateGuest(items => quantity === 0 ? items.filter(item => item.variantId !== key)
      : items.map(item => item.variantId === key ? { ...item, quantity } : item));
    }
  });

  const removeItem = (key: string) => updateQuantity(key, 0);
  const setGiftWrap = (key: string, enabled: boolean, message: string | null = null) => perform(async () => {
    const line = resolveLine(key);
    if (!line) throw new Error('Cart item was not found.');
    if (enabled && !line.isGiftWrapEligible) throw new Error('Gift wrapping is unavailable for this item.');
    const cleanMessage = enabled && message ? message.trim() : null;
    if (cleanMessage && cleanMessage.length > 250) throw new Error('Gift message must be 250 characters or fewer.');
    if (cleanMessage && !line.allowGiftMessage) throw new Error('Gift messages are unavailable for this item.');
    if (accountRef.current) {
      if (!line.itemId) throw new Error('Cart item was not found.');
      await receiveAccountMutation(await cartApi.setGift(line.itemId, enabled, cleanMessage));
    } else await mutateGuest(items => items.map(item => item.variantId === line.variantId
      ? { ...item, giftWrapSelected: enabled, giftMessage: cleanMessage } : item));
  });

  const applyCoupon = (code: string) => perform(async () => {
    const clean = code.trim();
    if (!clean) throw new Error('Enter a coupon code.');
    let cart: Cart;
    if (accountRef.current) {
      cart = await cartApi.getCart(clean);
    } else {
      const stored = await guestCart.read();
      if (!stored.length) throw new Error('Add an item to your cart before applying a coupon.');
      cart = await cartApi.previewCart(stored, clean);
    }
    receive(cart, clean);
    if (!cart.coupon?.valid) throw new Error(cart.coupon?.message || 'This coupon cannot be applied.');
    couponRef.current = clean;
    setCouponCode(clean);
    return cart;
  });

  const removeCoupon = () => perform(async () => {
    couponRef.current = null;
    setCouponCode(null);
    setCouponError(null);
    if (accountRef.current) {
      receive(await cartApi.getCart(), null);
    } else {
      const stored = await guestCart.read();
      receive(stored.length ? await cartApi.previewCart(stored) : EMPTY_CART, null);
    }
  });

  const clearLocalCart = () => perform(async () => {
    await guestCart.clear();
    setGuestItems([]);
    if (!accountRef.current) {
      couponRef.current = null;
      setCouponCode(null);
      receive(EMPTY_CART, null);
    }
  });

  const totalCount = account ? (summary?.itemCount ?? 0) : guestItems.reduce((sum, item) => sum + item.quantity, 0);
  const value: CartValue = { items: summary?.items ?? [], guestItems, summary, isLoading, error, couponError,
    couponCode, mergeNotes, refresh, addItem, updateQuantity, removeItem, setGiftWrap, applyCoupon,
    removeCoupon, clearLocalCart, totalCount, subtotal: summary?.subtotalPaise ?? 0,
    discountTotal: (summary?.automaticDiscountPaise ?? 0) + (summary?.couponDiscountPaise ?? 0),
    couponDiscount: summary?.couponDiscountPaise ?? 0, giftWrapTotal: summary?.giftWrapTotalPaise ?? 0,
    grandTotal: summary?.estimatedTotalPaise ?? 0,
    hasStockIssues: summary?.items.some(item => !!item.warning) ?? false };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCart() {
  const value = useContext(Context);
  if (!value) throw new Error('CartProvider is missing');
  return value;
}
