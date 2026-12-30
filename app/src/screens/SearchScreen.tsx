import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { ArrowRight, MagnifyingGlass } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams, StoreTabParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import type { Category, ShopProduct, ShopPage } from '../types';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { PaginationControls } from '../components/PaginationControls';
import { ProductCard } from '../components/ProductCard';
import { StorefrontImage } from '../components/StorefrontVisuals';
import { formatInr } from '../components/PriceDisplay';
import { SearchBar } from '../components/SearchBar';
import { BrowseBottomBar, BrowseToolbar } from '../components/BrowseToolbar';
import { FilterModal } from '../components/FilterModal';
import { SortModal } from '../components/SortModal';
import { removeBrowseFilter, type BrowseFilters, type BrowseSort } from '../components/browseFilters';
import { useTabBarClearance } from '../components/TabBar';
import { useCart } from '../state/CartContext';
import { LinearGradient } from 'expo-linear-gradient';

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
  const cart = useCart();
  const [cartMessage, setCartMessage] = useState('');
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
  const [suggestions, setSuggestions] = useState<ShopProduct[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState(false);
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const morePending = useRef(false);
  const suggestionsController = useRef<AbortController | null>(null);

  const clearSearch = useCallback(() => {
    generation.current += 1;
    controller.current?.abort();
    suggestionsController.current?.abort();
    setSuggestions([]); setSuggestionsLoading(false); setSuggestionsError(false);
    setQuery(''); setSearched(''); setProducts([]); setPage(null); setFilters({}); setSort('newest');
    setError(null); setMoreError(null); setLoading(false); setLoadingMore(false);
  }, []);
  const updateQuery = useCallback((value: string) => {
    if (!value) { clearSearch(); return; }
    setQuery(value);
    if (searched) { generation.current += 1; controller.current?.abort(); setSearched(''); setProducts([]); setPage(null); setLoading(false); }
  }, [clearSearch, searched]);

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
    suggestionsController.current?.abort();
  }, []);

  const liveTerm = query.trim().replace(/\s+/gu, ' ');
  useEffect(() => {
    suggestionsController.current?.abort();
    if (searched || liveTerm.length < 2) return;
    const nextController = new AbortController();
    suggestionsController.current = nextController;
    setSuggestions([]); setSuggestionsLoading(true); setSuggestionsError(false);
    const timer = setTimeout(() => {
      void catalogApi.shop({ search: liveTerm, page: 1, pageSize: 6 }, nextController.signal)
        .then(result => { if (!nextController.signal.aborted) setSuggestions(result.items.slice(0, 6)); })
        .catch(() => { if (!nextController.signal.aborted) { setSuggestions([]); setSuggestionsError(true); } })
        .finally(() => { if (!nextController.signal.aborted) setSuggestionsLoading(false); });
    }, 250);
    return () => { clearTimeout(timer); nextController.abort(); };
  }, [liveTerm, searched]);

  const keywords = [...new Set(suggestions.flatMap(product => [product.name, ...product.categories.map(category => category.name)]))]
    .filter(value => value.toLocaleLowerCase().includes(liveTerm.toLocaleLowerCase())).slice(0, 5);

  const submit = () => {
    const term = query.trim().replace(/\s+/gu, ' ');
    if (!term) return;
    suggestionsController.current?.abort();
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
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.cream }}>
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8,
        borderBottomWidth: 1, borderBottomColor: theme.colors.softBeige, backgroundColor: theme.colors.cream }}>
        <AppText variant="pageHeading" accessibilityRole="header" style={{ marginBottom: 8, lineHeight: 44 }}>Search</AppText>
        <SearchBar value={query} onChangeText={updateQuery} onClear={clearSearch}
          onSubmitEditing={submit} onSearch={submit} testID="storefront-search-input" />
      </View>
      {searched ? <BrowseToolbar filters={filters} sort={sort} facets={page?.filters}
        shown={products.length} total={page?.total ?? 0} onOpenFilters={() => setFilterOpen(true)}
        onOpenSort={() => setSortOpen(true)} onRemoveFilter={(key, value) => {
          const next = removeBrowseFilter(filters, key, value); setFilters(next); void search(searched, next, sort);
        }} onClearAll={() => { setFilters({}); void search(searched, {}, sort); }} /> : null}
      {!searched ? <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingTop: 24, paddingBottom: tabBarClearance }}>
        {liveTerm.length >= 2 ? <>
          <AppText variant="bodyMedium" style={{ color: theme.colors.ink, marginBottom: 10 }}>Keyword Suggestions</AppText>
          {keywords.map((value, index) => <Pressable key={value} onPress={() => { setQuery(value); void search(value, {}, 'newest'); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 999, backgroundColor: index === 0 ? '#EFE5D8' : 'transparent' }}><MagnifyingGlass size={16} color={theme.colors.inkSecondary} weight="regular"/><AppText variant="body" style={{ color: theme.colors.inkSecondary }}>{value}</AppText></Pressable>)}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, marginBottom: 10 }}>
            <AppText variant="bodyMedium" style={{ color: theme.colors.ink }}>Suggested Products</AppText>
            {suggestionsLoading ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ActivityIndicator size="small" color={theme.colors.caramelBrown} />
                <AppText variant="navLabel" style={{ color: theme.colors.caramelBrown }}>Searching…</AppText>
              </View>
            ) : null}
          </View>
          <View style={{ minHeight: 248 }}>
            {suggestionsLoading ? [0, 1, 2].map(idx => (
              <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 12, backgroundColor: theme.colors.surface, marginBottom: 8 }}>
                <View style={{ width: 64, height: 64, borderRadius: 12, backgroundColor: '#EFE5D8' }} />
                <View style={{ flex: 1, gap: 6 }}>
                  <View style={{ height: 14, width: '75%', borderRadius: 6, backgroundColor: '#EFE5D8' }} />
                  <View style={{ height: 11, width: '48%', borderRadius: 6, backgroundColor: '#F4EFE6' }} />
                  <View style={{ height: 13, width: '32%', borderRadius: 6, backgroundColor: '#EFE5D8' }} />
                </View>
                <View style={{ width: 84, height: 32, borderRadius: 999, backgroundColor: '#EFE5D8' }} />
              </View>
            )) : suggestionsError ? (
              <View style={{ minHeight: 240, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 }}>
                <AppText variant="body" style={{ color: theme.colors.inkSecondary, textAlign: 'center' }}>Suggestions are unavailable. Try the full search.</AppText>
              </View>
            ) : suggestions.length ? suggestions.map(product => <Pressable key={product.id} accessibilityRole="link" onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 12, backgroundColor: pressed ? theme.colors.softBeige : theme.colors.surface, marginBottom: 8 })}>
              <StorefrontImage image={product.primaryImage ?? product.image} alt={product.name} style={{ width: 64, height: 64, borderRadius: 12, backgroundColor: '#EFE5D8' }} />
              <View style={{ flex: 1 }}><AppText variant="bodyMedium" numberOfLines={1} style={{ color: theme.colors.ink }}>{product.name}</AppText><AppText variant="navLabel" numberOfLines={1} style={{ color: theme.colors.inkSecondary }}>{product.categories[0]?.name ?? 'Home & Lifestyle'}</AppText><AppText variant="bodyMedium" style={{ color: theme.colors.accent, fontVariant: ['tabular-nums', 'lining-nums'] }}>{product.minPricePaise !== null ? formatInr(product.minPricePaise) : 'View piece'}</AppText></View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Add ${product.name} to cart`} onPress={event => {
                event.stopPropagation();
                const variants = product.variants.filter(item => item.available);
                if (variants.length !== 1) { navigation.navigate('ProductDetail', { slug: product.slug }); return; }
                void cart.addItem(variants[0].id).then(() => setCartMessage(`${product.name} added to cart.`))
                  .catch(cause => setCartMessage(cause instanceof Error ? cause.message : 'Could not add this piece.'));
              }} style={{ borderRadius: 999, overflow: 'hidden' }}>
                <LinearGradient colors={['#25221F', '#5A3B24', '#8B5E3C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={{ paddingHorizontal: 10, paddingVertical: 9, borderRadius: 999 }}><AppText style={{ color: theme.colors.white, fontSize: 11, fontFamily: theme.fonts.manropeBold }}>Add to Cart</AppText></LinearGradient>
              </Pressable>
            </Pressable>) : (
              <View style={{ minHeight: 240, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 }}>
                <AppText variant="body" style={{ color: theme.colors.inkSecondary, textAlign: 'center' }}>No pieces found for “{liveTerm}”.</AppText>
              </View>
            )}
          </View>
          {cartMessage ? <AppText accessibilityRole="alert" style={{ color: theme.colors.eucalyptus, marginTop: 6 }}>{cartMessage}</AppText> : null}
          <AppButton variant="primary" style={{ marginTop: 12 }} onPress={submit}>See all products</AppButton>
        </> : null}
        <Pressable accessibilityRole="link" onPress={() => navigation.navigate('ShopAll')} style={{ borderRadius: 18, overflow: 'hidden', marginTop: 24, marginBottom: 22 }}>
          <LinearGradient colors={['#8B5E3C', '#D5BCA1']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText style={{ color: theme.colors.white, fontFamily: theme.fonts.cormorantBold, fontSize: 26 }}>Find Your Perfect Decor</AppText>
            <View style={{ backgroundColor: theme.colors.white, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' }}><ArrowRight size={19} color={theme.colors.caramelBrown} /></View>
          </LinearGradient>
        </Pressable>
        <AppText variant="bodyMedium" style={{ color: theme.colors.ink, marginBottom: 10 }}>Quick Links</AppText>
        {[
          { label: 'Browse by category', onPress: () => navigation.navigate('Categories') },
          { label: 'Shop All', onPress: () => navigation.navigate('ShopAll') },
          { label: 'My Wishlist', onPress: () => navigation.navigate('Wishlist') },
          { label: 'My Orders', onPress: () => navigation.navigate('OrderList') },
          { label: 'About Us', onPress: () => navigation.navigate('About') },
        ].map(link => <Pressable key={link.label} accessibilityRole="link" onPress={link.onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11 }}><ArrowRight size={16} color={theme.colors.accent} weight="regular"/><AppText variant="body" style={{ color: theme.colors.inkSecondary }}>{link.label}</AppText></Pressable>)}
        {!liveTerm && categories.length > 0 ? <><AppText variant="sectionHeading" style={{ marginTop: 24, marginBottom: 14 }}>Browse Categories</AppText><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>{categories.map(category => <Pressable key={category.id} accessibilityRole="link" onPress={() => navigation.navigate('CategoryProducts', { slug: category.slug })} style={{ paddingHorizontal: 14, paddingVertical: 10, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.borderStrong, borderRadius: theme.radii.pill }}><AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>{category.name}</AppText></Pressable>)}</View></> : null}
      </ScrollView> : loading && !page ? <LoadingState label="Searching pieces…" />
        : error && !page ? <ErrorState title="Search is unavailable" message={error} onRetry={() => { void search(searched, filters, sort); }} />
          : <View style={{ flex: 1 }}>
            <FlatList data={products} keyExtractor={product => product.id} numColumns={2}
              columnWrapperStyle={{ gap: 12 }} ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: tabBarClearance + 64, flexGrow: 1 }}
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
    {searched ? <BrowseBottomBar filters={filters} sort={sort} onOpenFilters={() => setFilterOpen(true)} onOpenSort={() => setSortOpen(true)} /> : null}
    <FilterModal visible={filterOpen} value={filters} facets={page?.filters} highestPricePaise={page?.highestPricePaise}
      onApply={next => { setFilters(next); void search(searched, next, sort); }} onClose={() => setFilterOpen(false)} />
    <SortModal visible={sortOpen} value={sort} onSelect={next => { setSort(next); void search(searched, filters, next); }} onClose={() => setSortOpen(false)} />
  </SafeAreaView>;
}
