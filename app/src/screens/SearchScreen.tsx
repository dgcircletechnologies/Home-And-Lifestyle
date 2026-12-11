import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams, StoreTabParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import type { Category, ShopProduct, ShopPage } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { PaginationControls } from '../components/PaginationControls';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { BrowseToolbar } from '../components/BrowseToolbar';
import { FilterModal } from '../components/FilterModal';
import { SortModal } from '../components/SortModal';
import { removeBrowseFilter, type BrowseFilters, type BrowseSort } from '../components/browseFilters';
import { useTabBarClearance } from '../components/TabBar';

function rootCategories(categories: Category[]) {
  const ids = new Set<string>();
  const slugs = new Set<string>();
  return categories.filter(category => {
    if (category.parentId !== null || ids.has(category.id) || slugs.has(category.slug)) return false;
    ids.add(category.id); slugs.add(category.slug);
    return true;
  });
}

export function SearchScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreTabParams, 'Search'>>();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState(route.params?.query ?? '');
  const [searched, setSearched] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [page, setPage] = useState<ShopPage | null>(null);
  const [filters, setFilters] = useState<BrowseFilters>({});
  const [sort, setSort] = useState<BrowseSort>('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const morePending = useRef(false);

  const clearSearch = useCallback(() => {
    generation.current += 1;
    controller.current?.abort();
    setQuery(''); setSearched(''); setProducts([]); setPage(null); setFilters({}); setSort('newest');
    setError(null); setMoreError(null); setLoading(false); setLoadingMore(false);
  }, []);
  const updateQuery = useCallback((value: string) => {
    if (!value) { clearSearch(); return; }
    setQuery(value);
  }, [clearSearch]);

  const search = useCallback(async (term: string, nextFilters: BrowseFilters, nextSort: BrowseSort) => {
    const normalized = term.trim().replace(/\s+/gu, ' ');
    if (!normalized) return;
    controller.current?.abort();
    const nextController = new AbortController();
    controller.current = nextController;
    const current = ++generation.current;
    setSearched(normalized); setProducts([]); setPage(null);
    setLoading(true); setError(null); setMoreError(null); setLoadingMore(false);
    try {
      const result = await catalogApi.shop({ search: normalized, ...nextFilters, sort: nextSort, page: 1 }, nextController.signal);
      if (current !== generation.current) return;
      setProducts(result.items); setPage(result);
    } catch (cause) {
      if (current !== generation.current || nextController.signal.aborted) return;
      setError(cause instanceof Error ? cause.message : 'Could not search right now.');
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let live = true;
    void catalogApi.categories().then(value => { if (live) setCategories(rootCategories(value)); }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (route.params?.query !== undefined) updateQuery(route.params.query);
  }, [route.params?.query, updateQuery]);
  useEffect(() => () => {
    generation.current += 1;
    controller.current?.abort();
  }, []);

  const submit = () => {
    const term = query.trim().replace(/\s+/gu, ' ');
    if (!term) return;
    setFilters({}); setSort('newest');
    void search(term, {}, 'newest');
  };
  const loadMore = async () => {
    if (!page || morePending.current || page.page * page.pageSize >= page.total) return;
    const current = generation.current;
    const nextController = new AbortController();
    controller.current = nextController;
    morePending.current = true; setLoadingMore(true); setMoreError(null);
    try {
      const result = await catalogApi.shop({ search: searched, ...filters, sort, page: page.page + 1 }, nextController.signal);
      if (current !== generation.current) return;
      setProducts(previous => {
        const seen = new Set(previous.map(product => product.id));
        return [...previous, ...result.items.filter(product => !seen.has(product.id))];
      });
      setPage(result);
    } catch (cause) {
      if (current === generation.current && !nextController.signal.aborted)
        setMoreError(cause instanceof Error ? cause.message : 'Could not load more pieces.');
    } finally {
      morePending.current = false;
      if (current === generation.current) setLoadingMore(false);
    }
  };
  const cardWidth = (width - 44) / 2;
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      <View style={{ paddingHorizontal: 16, paddingTop: 17, paddingBottom: 14,
        borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
        <AppText variant="pageHeading" accessibilityRole="header" style={{ marginBottom: 12 }}>Search</AppText>
        <SearchBar value={query} onChangeText={updateQuery} onClear={clearSearch}
          onSubmitEditing={submit} onSearch={submit} testID="storefront-search-input" />
      </View>
      {searched ? <BrowseToolbar filters={filters} sort={sort} facets={page?.filters}
        shown={products.length} total={page?.total ?? 0} onOpenFilters={() => setFilterOpen(true)}
        onOpenSort={() => setSortOpen(true)} onRemoveFilter={(key, value) => {
          const next = removeBrowseFilter(filters, key, value); setFilters(next); void search(searched, next, sort);
        }} onClearAll={() => { setFilters({}); void search(searched, {}, sort); }} /> : null}
      {!searched ? <View style={{ paddingHorizontal: 16, paddingTop: 24, flex: 1 }}>
        <AppText variant="eyebrow">FIND YOUR NEXT FAVOURITE</AppText>
        <AppText variant="sectionHeading" style={{ marginTop: 3, marginBottom: 18 }}>Browse Categories</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
          {categories.map(category => <Pressable key={category.id} accessibilityRole="link"
            onPress={() => navigation.navigate('CategoryProducts', { slug: category.slug })}
            style={({ pressed }) => ({ paddingHorizontal: 14, paddingVertical: 10,
              backgroundColor: pressed ? theme.colors.surfaceMuted : theme.colors.surface,
              borderWidth: 1, borderColor: theme.colors.borderStrong, borderRadius: theme.radii.pill })}>
            <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>{category.name}</AppText>
          </Pressable>)}
        </View>
        <AppButton variant="primary" style={{ alignSelf: 'flex-start', marginTop: 25 }}
          onPress={() => navigation.navigate('Main', { screen: 'Shop' })}>Explore Shop All →</AppButton>
      </View> : loading && !page ? <LoadingState label="Searching pieces…" />
        : error && !page ? <ErrorState title="Search is unavailable" message={error} onRetry={() => { void search(searched, filters, sort); }} />
          : <View style={{ flex: 1 }}>
            <FlatList data={products} keyExtractor={product => product.id} numColumns={2}
              columnWrapperStyle={{ gap: 12 }} ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: tabBarClearance, flexGrow: 1 }}
              keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
              ListEmptyComponent={page ? <EmptyState title={`No pieces found for “${searched}”`}
                message="Try another name, category, tag, or SKU, or browse the full shop."
                actionLabel={Object.values(filters).some(Boolean) ? 'Clear Filters' : 'Clear Search'}
                onAction={Object.values(filters).some(Boolean) ? () => { setFilters({}); void search(searched, {}, sort); } : clearSearch} /> : undefined}
              ListFooterComponent={<PaginationControls page={page?.page ?? 1}
                totalPages={page ? Math.ceil(page.total / page.pageSize) : 0}
                loading={loadingMore} error={moreError} onLoadMore={() => { void loadMore(); }} />}
              renderItem={({ item }) => <ProductCard product={item} style={{ width: cardWidth }} />} />
          </View>}
    </View>
    <FilterModal visible={filterOpen} value={filters} facets={page?.filters} highestPricePaise={page?.highestPricePaise}
      onApply={next => { setFilters(next); void search(searched, next, sort); }} onClose={() => setFilterOpen(false)} />
    <SortModal visible={sortOpen} value={sort} onSelect={next => { setSort(next); void search(searched, filters, next); }} onClose={() => setSortOpen(false)} />
  </SafeAreaView>;
}
