import { useCallback, useEffect, useRef, useState } from 'react';
import { catalogApi } from '../services/catalogApi';
import type { ShopFilters, ShopPage, ShopProduct } from '../types';
import type { BrowseFilters, BrowseSort } from '../components/browseFilters';

export function usePagedShop(scope: Pick<ShopFilters, 'category' | 'collection' | 'featured'>) {
  const [filters, setFilters] = useState<BrowseFilters>({});
  const [sort, setSort] = useState<BrowseSort>('newest');
  const [items, setItems] = useState<ShopProduct[]>([]);
  const [page, setPage] = useState<ShopPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const generation = useRef(0);
  const morePending = useRef(false);
  const reload = useCallback(async (refresh = false) => {
    const current = ++generation.current;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError(null); setMoreError(null);
    try {
      const result = await catalogApi.getProducts({ ...filters, ...scope, sort, page: 1 });
      if (current !== generation.current) return;
      setItems(result.items); setPage(result);
    } catch (cause) {
      if (current === generation.current) setError(cause instanceof Error ? cause.message : 'Could not load products.');
    } finally {
      if (current === generation.current) { setLoading(false); setRefreshing(false); }
    }
  }, [filters, scope.category, scope.collection, scope.featured, sort]);
  useEffect(() => { setPage(null); setItems([]); void reload(); return () => { generation.current += 1; }; }, [reload]);
  const loadMore = useCallback(async () => {
    if (!page || page.page >= page.totalPages || morePending.current) return;
    const current = generation.current;
    morePending.current = true; setLoadingMore(true); setMoreError(null);
    try {
      const result = await catalogApi.getProducts({ ...filters, ...scope, sort, page: page.page + 1 });
      if (current !== generation.current) return;
      setItems(previous => { const seen = new Set(previous.map(item => item.id));
        return [...previous, ...result.items.filter(item => !seen.has(item.id))]; });
      setPage(result);
    } catch (cause) {
      if (current === generation.current) setMoreError(cause instanceof Error ? cause.message : 'Could not load more products.');
    } finally {
      morePending.current = false;
      if (current === generation.current) setLoadingMore(false);
    }
  }, [filters, scope.category, scope.collection, scope.featured, sort, page]);
  return { filters, setFilters, sort, setSort, items, page, loading, refreshing, loadingMore,
    error, moreError, reload, loadMore };
}
