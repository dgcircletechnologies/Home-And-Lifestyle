import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../services/apiClient';
import { catalogApi } from '../services/catalogApi';
import type { Product } from '../types';
import { useAuth } from './AuthContext';

const KEY = 'hl_guest_wishlist_v1';
type Item = { productId: string; product: Product };
type Response = { items: Item[] };
type Value = { ids: string[]; items: Item[]; count: number; loading: boolean; error: string | null; has: (id: string) => boolean; toggle: (id: string) => Promise<void>; remove: (id: string) => Promise<void>; refresh: () => Promise<void> };
const Context = createContext<Value | null>(null);
const readGuest = async (): Promise<string[]> => { try { const raw = JSON.parse(await AsyncStorage.getItem(KEY) ?? '[]'); return Array.isArray(raw) ? [...new Set(raw.filter((id): id is string => typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id)))].slice(0, 100) as string[] : []; } catch { return []; } };
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth(); const account = auth.user?.role === 'CUSTOMER';
  const [ids, setIds] = useState<string[]>([]); const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState<string | null>(null);
  const epoch = useRef(0); const pending = useRef(new Set<string>());
  const refresh = useCallback(async () => {
    if (auth.isRestoring) return;
    const current = ++epoch.current; setLoading(true);
    try {
      if (account) {
        const guest = await readGuest();
        if (guest.length) { await apiClient<Response>('wishlist/merge', { method: 'POST', body: { productIds: guest } }); await AsyncStorage.removeItem(KEY); }
        const result = await apiClient<Response>('wishlist');
        if (current === epoch.current) { setItems(result.items); setIds(result.items.map(item => item.productId)); }
      } else {
        const guest = await readGuest();
        const found = await Promise.all(guest.map(async productId => { try { return { productId, product: await catalogApi.productById(productId) }; } catch { return null; } }));
        if (current === epoch.current) { setIds(guest); setItems(found.filter((item): item is Item => item !== null)); }
      }
      if (current === epoch.current) setError(null);
    } catch (cause) { if (current === epoch.current) setError(cause instanceof Error ? cause.message : 'Could not load wishlist.'); }
    finally { if (current === epoch.current) setLoading(false); }
  }, [account, auth.isRestoring, auth.user?.id]);
  useEffect(() => { void refresh(); }, [refresh]);
  const change = async (id: string, save: boolean) => {
    if (pending.current.has(id)) return;
    pending.current.add(id); const previous = ids; const next = save ? [...ids, id] : ids.filter(value => value !== id);
    setIds(next); setError(null);
    try {
      if (account) {
        const result = save ? await apiClient<Response>('wishlist', { method: 'POST', body: { productId: id } }) : await apiClient<Response>(`wishlist/${id}`, { method: 'DELETE' });
        setIds(result.items.map(item => item.productId)); setItems(result.items);
      } else {
        await AsyncStorage.setItem(KEY, JSON.stringify(next));
        if (save) { const product = await catalogApi.productById(id); setItems(current => [{ productId: id, product }, ...current.filter(item => item.productId !== id)]); }
        else setItems(current => current.filter(item => item.productId !== id));
      }
    } catch (cause) { setIds(previous); if (!account) await AsyncStorage.setItem(KEY, JSON.stringify(previous)); setError(cause instanceof Error ? cause.message : 'Could not update wishlist.'); throw cause; }
    finally { pending.current.delete(id); }
  };
  return <Context.Provider value={{ ids, items, count: ids.length, loading, error, has: id => ids.includes(id), toggle: id => change(id, !ids.includes(id)), remove: id => change(id, false), refresh }}>{children}</Context.Provider>;
}
export function useWishlist() { const value = useContext(Context); if (!value) throw Error('WishlistProvider is missing'); return value; }
