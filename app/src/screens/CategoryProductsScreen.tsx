import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, View, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import type { Category, CategoryDetail, Promotion, ShopPage, ShopProduct } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { ProductGridSkeleton } from '../components/Skeletons';
import { ProductCard } from '../components/ProductCard';
import { BrowseBottomBar, BrowseToolbar } from '../components/BrowseToolbar';
import { FilterModal } from '../components/FilterModal';
import { SortModal } from '../components/SortModal';
import { PaginationControls } from '../components/PaginationControls';
import { removeBrowseFilter, type BrowseFilters, type BrowseSort } from '../components/browseFilters';
import { useTabBarClearance } from '../components/TabBar';

type PageState = Pick<ShopPage, 'page' | 'pageSize' | 'total' | 'totalPages' | 'highestPricePaise'>;
const numberFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

function offerLabel(offer: Promotion) {
  return offer.discountType === 'PERCENTAGE'
    ? `${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(offer.discountValue)}% OFF`
    : `₹${numberFormat.format(Math.round(offer.discountValue))} OFF`;
}

function directChildren(directory: Category[], slug: string) {
  const parent = directory.find(category => category.slug === slug);
  if (!parent) return [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  return directory.filter(category => {
    if (category.parentId !== parent.id || ids.has(category.id) || slugs.has(category.slug)) return false;
    ids.add(category.id);
    slugs.add(category.slug);
    return true;
  });
}

export function CategoryProductsScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'CategoryProducts'>>();
  const { slug } = route.params;
  const { width } = useWindowDimensions();
  const [detail, setDetail] = useState<CategoryDetail | null>(null);
  const [children, setChildren] = useState<Category[]>([]);
  const [offer, setOffer] = useState<Promotion | null>(null);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [page, setPage] = useState<PageState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [facets, setFacets] = useState<ShopPage['filters']>({});
  const [filters, setFilters] = useState<BrowseFilters>({});
  const [sort, setSort] = useState<BrowseSort>('newest');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const request = useRef(0);
  const morePending = useRef(false);
  const childScope = useRef<{ slug: string; items: Category[] }>({ slug, items: [] });
  const previousSlug = useRef(slug);

  useEffect(() => {
    if (previousSlug.current === slug) return;
    previousSlug.current = slug;
    childScope.current = { slug, items: [] };
    setChildren([]);
    setFilters({});
    setSort('newest');
  }, [slug]);

  const load = useCallback(async (refresh = false) => {
    const current = ++request.current;
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    setMoreError(null);
    const [detailResult, productResult, categoryResult, offerResult] = await Promise.allSettled([
      catalogApi.getCategoryBySlug(slug),
      catalogApi.getProducts({ ...filters, category: filters.category?.split(',').filter(value =>
        childScope.current.slug === slug && childScope.current.items.some(child => child.slug === value)).join(',') || slug, sort, page: 1 }),
      catalogApi.categories(),
      catalogApi.getActiveOffers(),
    ]);
    if (current !== request.current) return;
    if (detailResult.status === 'rejected' || productResult.status === 'rejected') {
      const reason = detailResult.status === 'rejected' ? detailResult.reason
        : productResult.status === 'rejected' ? productResult.reason : null;
      setError(reason instanceof Error ? reason.message : 'We could not load this category. Please try again.');
    } else {
      const result = productResult.value;
      setDetail(detailResult.value);
      setProducts(result.items);
      setPage({ page: result.page, pageSize: result.pageSize, total: result.total, totalPages: result.totalPages, highestPricePaise: result.highestPricePaise });
      setFacets(result.filters);
      const nextChildren = categoryResult.status === 'fulfilled' ? directChildren(categoryResult.value, slug) : [];
      childScope.current = { slug, items: nextChildren };
      setChildren(nextChildren);
      setOffer(offerResult.status === 'fulfilled'
        ? offerResult.value.find(item => item.targetType === 'CATEGORY' && item.targetSlug === slug) ?? null
        : null);
    }
    setLoading(false);
    setRefreshing(false);
  }, [slug, filters, sort]);

  useEffect(() => {
    setDetail(null);
    setProducts([]);
    setPage(null);
    void load();
    return () => { request.current += 1; };
  }, [load]);

  const loadMore = useCallback(async () => {
    if (!page || page.page >= page.totalPages || morePending.current) return;
    const current = request.current;
    morePending.current = true;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const next = await catalogApi.getProducts({ ...filters, category: filters.category?.split(',').filter(value =>
        childScope.current.slug === slug && childScope.current.items.some(child => child.slug === value)).join(',') || slug, sort, page: page.page + 1 });
      if (current !== request.current) return;
      if (next.page > page.page) {
        setProducts(previous => {
          const seen = new Set(previous.map(product => product.id));
          return [...previous, ...next.items.filter(product => !seen.has(product.id))];
        });
        setPage({ page: next.page, pageSize: next.pageSize, total: next.total, totalPages: next.totalPages, highestPricePaise: next.highestPricePaise });
      }
    } catch (cause) {
      if (current === request.current) setMoreError(cause instanceof Error ? cause.message : 'Could not load more pieces.');
    } finally {
      morePending.current = false;
      if (current === request.current) setLoadingMore(false);
    }
  }, [page, slug, filters, sort]);

  const cardWidth = (width - 44) / 2;
  const crumbs = detail ? [
    ...(detail.parent ? [{ label: detail.parent.name,
      onPress: () => navigation.navigate('CategoryProducts', { slug: detail.parent!.slug }) }] : []),
    { label: detail.name },
  ] : [{ label: 'Category' }];

  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title={detail?.name ?? 'Category'} items={crumbs} compact />
    <View style={{ flex: 1, position: 'relative' }}>
      <AmbientBackdrop variant="quiet" />
      {detail && !error ? <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 2 }}>
        <AppText variant="pageHeading" accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBoldItalic, lineHeight: 44 }}>{detail.name}</AppText>
        {detail.description ? <AppText variant="body" numberOfLines={2}
          style={{ fontSize: 14, lineHeight: 21, marginTop: 2 }}>{detail.description}</AppText> : null}
        {offer ? <AppText variant="navLabel" style={{ alignSelf: 'flex-start', marginTop: 9, paddingHorizontal: 9,
          paddingVertical: 4, borderRadius: theme.radii.pill, backgroundColor: theme.colors.accent,
          color: theme.colors.white, fontFamily: theme.fonts.manropeSemiBold, fontSize: 11 }}>{offerLabel(offer)}</AppText> : null}
        {children.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ alignItems: 'center', gap: 8, paddingVertical: 4 }}
          style={{ marginTop: 12 }} accessibilityLabel="Subcategories">
          <View style={{ borderRadius: theme.radii.pill, paddingHorizontal: 13, paddingVertical: 8, backgroundColor: theme.colors.caramelBrown }}>
            <AppText variant="navLabel" style={{ color: theme.colors.white, fontFamily: theme.fonts.manropeSemiBold }}>All {detail.name}</AppText>
          </View>
          {children.map(child => <Pressable key={child.id} accessibilityRole="link" accessibilityLabel={`Shop ${child.name}`}
            onPress={() => navigation.navigate('CategoryProducts', { slug: child.slug })}
            style={({ pressed }) => ({ borderRadius: theme.radii.pill, borderWidth: 1, borderColor: theme.colors.border,
              backgroundColor: pressed ? theme.colors.surfaceMuted : theme.colors.surface, paddingHorizontal: 13, paddingVertical: 8 })}>
            <AppText variant="navLabel" numberOfLines={1}>{child.name}</AppText>
          </Pressable>)}
        </ScrollView> : null}
      </View> : null}
      {detail && !error ? <BrowseToolbar filters={filters} sort={sort} facets={facets}
        shown={products.length} total={page?.total ?? 0} onOpenFilters={() => setFilterOpen(true)}
        onOpenSort={() => setSortOpen(true)}
        onRemoveFilter={(key, value) => setFilters(previous => removeBrowseFilter(previous, key, value))}
        onClearAll={() => setFilters({})} /> : null}
      {loading && !refreshing ? <ProductGridSkeleton count={6} />
        : error ? <ErrorState title="Unable to load category" message={error} onRetry={() => { void load(); }} />
          : detail ? <FlatList data={products} keyExtractor={product => product.id} numColumns={2}
            showsVerticalScrollIndicator={false} columnWrapperStyle={{ gap: 12 }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: tabBarClearance + 64, flexGrow: 1 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
              tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
            ListEmptyComponent={<EmptyState title={Object.values(filters).some(Boolean) ? 'No products match these filters' : 'No pieces here yet.'}
              message={Object.values(filters).some(Boolean) ? 'Try clearing a filter to see more pieces.' : 'Try another category or explore everything currently available.'}
              actionLabel={Object.values(filters).some(Boolean) ? 'Clear Filters' : 'Browse all pieces'}
              onAction={Object.values(filters).some(Boolean) ? () => setFilters({}) : () => navigation.navigate('Main', { screen: 'Shop' })} />}
            ListFooterComponent={<PaginationControls page={page?.page ?? 1} totalPages={page?.totalPages ?? 0}
              loading={loadingMore} error={moreError} onLoadMore={() => { void loadMore(); }} />}
            renderItem={({ item }) => <ProductCard product={item} style={{ width: cardWidth }} />} />
            : <ProductGridSkeleton count={6} />}
    </View>
    {detail && !error ? <BrowseBottomBar filters={filters} sort={sort} onOpenFilters={() => setFilterOpen(true)} onOpenSort={() => setSortOpen(true)} /> : null}
    <FilterModal visible={filterOpen} value={filters} facets={facets} highestPricePaise={page?.highestPricePaise} lockedCategory={slug}
      categoryOptions={children.map(child => ({ value: child.slug, label: child.name }))}
      onApply={setFilters} onClose={() => setFilterOpen(false)} />
    <SortModal visible={sortOpen} value={sort} onSelect={setSort} onClose={() => setSortOpen(false)} />
  </View>;
}
