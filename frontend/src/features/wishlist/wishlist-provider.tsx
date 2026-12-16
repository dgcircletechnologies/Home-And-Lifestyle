'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { catalog, type StoreProduct } from '../store/catalog';
import { useAuth } from '../auth/provider';

const KEY = 'hl_guest_wishlist_v1';
const idsFrom = (raw: string | null): string[] => { try { const value: unknown = JSON.parse(raw ?? '[]'); return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id)))].slice(0, 100) : []; } catch { return []; } };
type Item = { productId: string; product: StoreProduct };
type Response = { items: Item[] };
type Value = { ids: string[]; items: Item[]; count: number; loading: boolean; error: string; has: (id: string) => boolean; toggle: (id: string) => Promise<void>; remove: (id: string) => Promise<void>; refresh: () => Promise<void> };
const Context = createContext<Value | null>(null);
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const account = auth.status === 'authenticated' && auth.user?.role === 'CUSTOMER';
  const [ids, setIds] = useState<string[]>([]); const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const generation = useRef(0); const pending = useRef(new Set<string>());
  const refresh = useCallback(async () => {
    if (auth.status === 'initializing') return;
    const current = ++generation.current; setLoading(true);
    try {
      if (account) {
        const guest = idsFrom(localStorage.getItem(KEY));
        if (guest.length) { await api<Response>('wishlist/merge', { method: 'POST', body: { productIds: guest } }); localStorage.removeItem(KEY); }
        const next = await api<Response>('wishlist');
        if (current === generation.current) { setItems(next.items); setIds(next.items.map(item => item.productId)); }
      } else {
        const guest = idsFrom(localStorage.getItem(KEY));
        const products = await Promise.all(guest.map(async productId => { try { const product = await catalog.productById(productId); return product ? { productId, product } : null; } catch { return null; } }));
        if (current === generation.current) { setIds(guest); setItems(products.filter((item): item is Item => item !== null)); }
      }
      if (current === generation.current) setError('');
    } catch (cause) { if (current === generation.current) setError(cause instanceof Error ? cause.message : 'Wishlist could not be loaded.'); }
    finally { if (current === generation.current) setLoading(false); }
  }, [account, auth.status, auth.user?.id]);
  useEffect(() => { void refresh(); }, [refresh]);
  const setSaved = async (id: string, save: boolean) => {
    if (pending.current.has(id)) return;
    pending.current.add(id);
    const before = ids; const next = save ? [...ids, id] : ids.filter(value => value !== id);
    setIds(next); setError('');
    try {
      if (account) {
        const response = save ? await api<Response>('wishlist', { method: 'POST', body: { productId: id } }) : await api<Response>(`wishlist/${id}`, { method: 'DELETE' });
        setItems(response.items); setIds(response.items.map(item => item.productId));
      } else {
        localStorage.setItem(KEY, JSON.stringify(next));
        if (save) { const product = await catalog.productById(id); if (product) setItems(current => [{ productId: id, product }, ...current.filter(item => item.productId !== id)]); }
        else setItems(current => current.filter(item => item.productId !== id));
      }
    } catch (cause) { setIds(before); setError(cause instanceof Error ? cause.message : 'Could not update wishlist.'); throw cause; }
    finally { pending.current.delete(id); }
  };
  return <Context.Provider value={{ ids, items, count: ids.length, loading, error, has: id => ids.includes(id), toggle: id => setSaved(id, !ids.includes(id)), remove: id => setSaved(id, false), refresh }}>{children}</Context.Provider>;
}
export function useWishlist() { const value = useContext(Context); if (!value) throw Error('WishlistProvider is missing'); return value; }
