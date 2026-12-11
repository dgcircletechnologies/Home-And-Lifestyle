import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, View, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import { usePagedShop } from '../hooks/usePagedShop';
import type { StoreCollection } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { BrowseToolbar } from '../components/BrowseToolbar';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { FilterModal } from '../components/FilterModal';
import { LoadingState } from '../components/LoadingState';
import { PaginationControls } from '../components/PaginationControls';
import { ProductCard } from '../components/ProductCard';
import { SortModal } from '../components/SortModal';
import { titleCase } from '../components/browseFilters';
import { useTabBarClearance } from '../components/TabBar';

export function CollectionProductsScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'CollectionProducts'>>();
  const { slug } = route.params;
  const { width } = useWindowDimensions();
  const browse = usePagedShop({ collection: slug });
  const [detail, setDetail] = useState<StoreCollection | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (slug === 'new-arrivals') { setDetail({ name: 'New Arrivals', slug, description: null }); setDetailError(null); return; }
    let live = true;
    setDetail(null); setDetailError(null);
    void catalogApi.getCollectionBySlug(slug).then(value => { if (live) setDetail(value); })
      .catch(cause => { if (live) setDetailError(cause instanceof Error ? cause.message : 'Could not load this collection.'); });
    return () => { live = false; };
  }, [slug, revision]);
  const title = detail?.name ?? titleCase(slug);
  const cardWidth = (width - 44) / 2;
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title={title} items={[{ label: title }]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {detailError ? <ErrorState title="Unable to load collection" message={detailError}
        onRetry={() => setRevision(value => value + 1)} /> : <>
        <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 }}>
          <AppText variant="pageHeading" accessibilityRole="header">{title}</AppText>
          {detail?.description ? <AppText variant="body" numberOfLines={3} style={{ fontSize: 14, lineHeight: 21 }}>
            {detail.description}</AppText> : null}
          <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary,
            fontVariant: ['tabular-nums'], marginTop: 4 }}>
            {browse.page?.total ?? 0} {(browse.page?.total ?? 0) === 1 ? 'piece' : 'pieces'}
          </AppText>
        </View>
        <BrowseToolbar filters={browse.filters} sort={browse.sort} facets={browse.page?.filters}
          shown={browse.items.length} total={browse.page?.total ?? 0} scopeLabel={`Collection: ${title}`}
          onOpenFilters={() => setFilterOpen(true)} onOpenSort={() => setSortOpen(true)}
          onRemoveFilter={key => browse.setFilters(previous => ({ ...previous, [key]: undefined }))}
          onClearAll={() => browse.setFilters({})} />
        {browse.loading && !browse.page ? <LoadingState label="Finding pieces…" />
          : browse.error && !browse.page ? <ErrorState title="Unable to load pieces" message={browse.error}
            onRetry={() => { void browse.reload(); }} />
            : <FlatList data={browse.items} keyExtractor={item => item.id} numColumns={2}
              columnWrapperStyle={{ gap: 12 }} ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: tabBarClearance, flexGrow: 1 }}
              refreshControl={<RefreshControl refreshing={browse.refreshing} onRefresh={() => {
                void browse.reload(true); setRevision(value => value + 1);
              }} tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
              ListEmptyComponent={<EmptyState title={Object.values(browse.filters).some(Boolean) ? 'No products match these filters' : 'No pieces here yet.'}
                message={Object.values(browse.filters).some(Boolean) ? 'Try clearing a filter to see more pieces.' : 'Try another collection or explore everything currently available.'}
                actionLabel={Object.values(browse.filters).some(Boolean) ? 'Clear Filters' : 'Browse all pieces'}
                onAction={Object.values(browse.filters).some(Boolean) ? () => browse.setFilters({}) : () => navigation.navigate('Main', { screen: 'Shop' })} />}
              ListFooterComponent={<PaginationControls page={browse.page?.page ?? 1} totalPages={browse.page?.totalPages ?? 0}
                loading={browse.loadingMore} error={browse.moreError} onLoadMore={() => { void browse.loadMore(); }} />}
              renderItem={({ item }) => <ProductCard product={item} style={{ width: cardWidth, marginVertical: 8 }} />} />}
      </>}
    </View>
    <FilterModal visible={filterOpen} value={browse.filters} facets={browse.page?.filters} highestPricePaise={browse.page?.highestPricePaise}
      lockedCollection={slug} onApply={browse.setFilters} onClose={() => setFilterOpen(false)} />
    <SortModal visible={sortOpen} value={browse.sort} onSelect={browse.setSort} onClose={() => setSortOpen(false)} />
  </View>;
}
