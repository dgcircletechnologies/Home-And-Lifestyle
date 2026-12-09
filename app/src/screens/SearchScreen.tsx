import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams, StoreTabParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import type { Category, Product, ProductPage } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { PaginationControls } from '../components/PaginationControls';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { useTabBarClearance } from '../components/TabBar';

const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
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
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState<ProductPage | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const morePending = useRef(false);

  const updateQuery = useCallback((value: string) => {
    generation.current += 1;
    controller.current?.abort();
    if (timer.current) clearTimeout(timer.current);
    setQuery(value); setSearched(''); setProducts([]); setPage(null);
    setError(null); setMoreError(null); setLoading(false); setLoadingMore(false);
  }, []);

  const search = useCallback(async (term: string) => {
    if (!term) return;
    controller.current?.abort();
    const nextController = new AbortController();
    controller.current = nextController;
    const current = ++generation.current;
    setSearched(term); setLoading(true); setError(null); setMoreError(null);
    try {
      const result = await catalogApi.searchProducts(term, 1, nextController.signal);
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
  useEffect(() => {
    const term = query.trim();
    if (!term) return;
    timer.current = setTimeout(() => { timer.current = null; void search(term); }, 380);
    return () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  }, [query, search]);
  useEffect(() => () => {
    generation.current += 1;
    controller.current?.abort();
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const submit = () => {
    const term = query.trim();
    if (!term) return;
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    void search(term);
  };
  const loadMore = async () => {
    if (!page || morePending.current || page.page * page.pageSize >= page.total) return;
    const current = generation.current;
    const nextController = new AbortController();
    controller.current = nextController;
    morePending.current = true; setLoadingMore(true); setMoreError(null);
    try {
      const result = await catalogApi.searchProducts(searched, page.page + 1, nextController.signal);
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
  const term = query.trim();
  const cardWidth = (width - 44) / 2;
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      <View style={{ paddingHorizontal: 16, paddingTop: 17, paddingBottom: 14,
        borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
        <AppText variant="pageHeading" accessibilityRole="header" style={{ marginBottom: 12 }}>Search</AppText>
        <SearchBar value={query} onChangeText={updateQuery} onClear={() => updateQuery('')}
          onSubmitEditing={submit} testID="storefront-search-input" />
      </View>
      {!term ? <View style={{ paddingHorizontal: 16, paddingTop: 24, flex: 1 }}>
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
        : error && !page ? <ErrorState title="Search is unavailable" message={error} onRetry={() => { void search(term); }} />
          : <View style={{ flex: 1 }}>
            <AppText variant="navLabel" style={{ paddingHorizontal: 16, paddingTop: 13, paddingBottom: 7,
              color: theme.colors.inkSecondary, fontVariant: ['tabular-nums'] }}>
              {page ? `${number.format(page.total)} ${page.total === 1 ? 'result' : 'results'} for “${searched}”` : 'Searching pieces…'}
            </AppText>
            <FlatList data={products} keyExtractor={product => product.id} numColumns={2}
              columnWrapperStyle={{ gap: 12 }} ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: tabBarClearance, flexGrow: 1 }}
              keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
              ListEmptyComponent={page ? <EmptyState title={`No pieces found for “${searched}”`}
                message="Try another product name or browse the full shop."
                actionLabel="Clear Search" onAction={() => updateQuery('')} /> : undefined}
              ListFooterComponent={<PaginationControls page={page?.page ?? 1}
                totalPages={page ? Math.ceil(page.total / page.pageSize) : 0}
                loading={loadingMore} error={moreError} onLoadMore={() => { void loadMore(); }} />}
              renderItem={({ item }) => <ProductCard product={item} style={{ width: cardWidth, marginVertical: 8 }} />} />
          </View>}
    </View>
  </SafeAreaView>;
}
