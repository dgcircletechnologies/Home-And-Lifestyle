import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, View, useWindowDimensions } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreTabParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import { usePagedShop } from '../hooks/usePagedShop';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { BrowseBottomBar, BrowseToolbar } from '../components/BrowseToolbar';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { FilterModal } from '../components/FilterModal';
import { LoadingState } from '../components/LoadingState';
import { ProductGridSkeleton } from '../components/Skeletons';
import { PaginationControls } from '../components/PaginationControls';
import { ProductCard } from '../components/ProductCard';
import { SortModal } from '../components/SortModal';
import { useTabBarClearance } from '../components/TabBar';
import { removeBrowseFilter, titleCase } from '../components/browseFilters';

export function ShopAllScreen() {
  const tabBarClearance = useTabBarClearance();
  const route = useRoute<RouteProp<StoreTabParams, 'Shop'>>();
  const { width } = useWindowDimensions();
  const scope = { category: route.params?.category, collection: route.params?.collection,
    featured: route.params?.featured };
  const browse = usePagedShop(scope);
  const [collectionName, setCollectionName] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  useEffect(() => {
    let live = true;
    setCollectionName(null); setCategoryName(null);
    if (scope.collection && scope.collection !== 'new-arrivals')
      void catalogApi.getCollectionBySlug(scope.collection).then(value => { if (live) setCollectionName(value.name); }).catch(() => {});
    if (scope.category)
      void catalogApi.getCategoryBySlug(scope.category).then(value => { if (live) setCategoryName(value.name); }).catch(() => {});
    return () => { live = false; };
  }, [scope.collection, scope.category]);
  const title = route.params?.title ?? collectionName ?? categoryName ??
    (scope.collection ? titleCase(scope.collection) : scope.category ? titleCase(scope.category) : scope.featured ? 'Featured Pieces' : 'Shop All');
  const cardWidth = (width - 44) / 2;
  const active = Object.values(browse.filters).some(value => value !== undefined && value !== false && value !== '');
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title={title} items={[{ label: title }]} compact />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 2 }}>
        <AppText variant="pageHeading" accessibilityRole="header" style={{ lineHeight: 44 }}>{title}</AppText>
      </View>
      <BrowseToolbar filters={browse.filters} sort={browse.sort} facets={browse.page?.filters}
        shown={browse.items.length} total={browse.page?.total ?? 0} onOpenFilters={() => setFilterOpen(true)}
        onOpenSort={() => setSortOpen(true)} scopeLabel={scope.collection ? `Collection: ${title}` : undefined}
        onRemoveFilter={(key, value) => browse.setFilters(previous => removeBrowseFilter(previous, key, value))}
        onClearAll={() => browse.setFilters({})} />
      {browse.loading && !browse.refreshing ? <ProductGridSkeleton count={6} />
        : browse.error && !browse.page ? <ErrorState title="Couldn’t load the catalogue" message={browse.error}
          onRetry={() => { void browse.reload(); }} />
          : <FlatList data={browse.items} keyExtractor={item => item.id} numColumns={2}
            columnWrapperStyle={{ gap: 12 }} ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: tabBarClearance + 64, flexGrow: 1 }}
            refreshControl={<RefreshControl refreshing={browse.refreshing} onRefresh={() => { void browse.reload(true); }}
              tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
            ListEmptyComponent={<EmptyState title={active ? 'No products match these filters' : 'No pieces here yet.'}
              message={active ? 'Try clearing a filter to see more pieces.' : 'The public catalogue is empty right now.'}
              actionLabel={active ? 'Clear Filters' : undefined}
              onAction={active ? () => browse.setFilters({}) : undefined} />}
            ListFooterComponent={<PaginationControls page={browse.page?.page ?? 1} totalPages={browse.page?.totalPages ?? 0}
              loading={browse.loadingMore} error={browse.moreError} onLoadMore={() => { void browse.loadMore(); }} />}
            renderItem={({ item }) => <ProductCard product={item} style={{ width: cardWidth }} />} />}
    </View>
    <BrowseBottomBar filters={browse.filters} sort={browse.sort} onOpenFilters={() => setFilterOpen(true)} onOpenSort={() => setSortOpen(true)} />
    <FilterModal visible={filterOpen} value={browse.filters} facets={browse.page?.filters} highestPricePaise={browse.page?.highestPricePaise}
      lockedCollection={scope.collection} lockedCategory={scope.category}
      onApply={browse.setFilters} onClose={() => setFilterOpen(false)} />
    <SortModal visible={sortOpen} value={browse.sort} onSelect={browse.setSort} onClose={() => setSortOpen(false)} />
  </View>;
}
