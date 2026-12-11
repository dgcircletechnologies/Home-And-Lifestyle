import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import type { Category, Promotion } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { CategoryCard } from '../components/CategoryCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { useTabBarClearance } from '../components/TabBar';

function uniqueRoots(categories: Category[]) {
  const ids = new Set<string>();
  const slugs = new Set<string>();
  return categories.filter(category => {
    if (category.parentId !== null || ids.has(category.id) || slugs.has(category.slug)) return false;
    ids.add(category.id);
    slugs.add(category.slug);
    return true;
  });
}

export function CategoriesScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  const [categories, setCategories] = useState<Category[]>([]);
  const [offers, setOffers] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);

  const load = useCallback(async (refresh = false) => {
    const current = ++request.current;
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    const [categoryResult, offerResult] = await Promise.allSettled([
      catalogApi.categories(), catalogApi.getActiveOffers(),
    ]);
    if (current !== request.current) return;
    if (categoryResult.status === 'rejected') {
      setError(categoryResult.reason instanceof Error ? categoryResult.reason.message : 'We could not load categories right now.');
    } else {
      setCategories(uniqueRoots(categoryResult.value));
      setOffers(offerResult.status === 'fulfilled' ? offerResult.value : []);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { void load(); return () => { request.current += 1; }; }, [load]);
  const cardWidth = (width - 44) / 2;

  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="Categories" items={[{ label: 'Categories' }]} />
    <View style={{ flex: 1, position: 'relative' }}>
      <AmbientBackdrop variant="quiet" />
      {loading && !categories.length ? <LoadingState label="Finding categories…" />
        : error ? <ErrorState title="Unable to load categories" message={error} onRetry={() => { void load(); }} />
          : <FlatList data={categories} keyExtractor={category => category.id} numColumns={2}
            showsVerticalScrollIndicator={false} columnWrapperStyle={{ gap: 12 }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: tabBarClearance, flexGrow: 1 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
              tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
            ListHeaderComponent={<View style={{ paddingTop: 7, paddingBottom: 16 }}>
              <AppText variant="pageHeading" accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBoldItalic }}>
                Categories
              </AppText>
              <AppText variant="body" numberOfLines={1} style={{ fontSize: 14, lineHeight: 21, marginTop: 2 }}>
                Explore curated collections for every room and corner of your home.
              </AppText>
            </View>}
            ListEmptyComponent={<EmptyState title="No categories available yet."
              message="Check back soon or browse everything currently in the shop."
              actionLabel="Browse Shop All" onAction={() => navigation.navigate('Main', { screen: 'Shop' })} />}
            renderItem={({ item }) => <CategoryCard category={item} showCta={false}
              offer={offers.find(offer => offer.targetType === 'CATEGORY' && offer.targetId === item.id)}
              titleSize={width < 390 ? 23 : width < 768 ? 27 : 32}
              style={{ width: cardWidth, aspectRatio: width >= 768 ? 1.25 : 0.9 }} />} />}
    </View>
  </View>;
}
