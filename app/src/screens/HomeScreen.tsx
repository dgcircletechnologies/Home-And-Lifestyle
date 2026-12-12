import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { theme } from '../config/theme';
import { catalogApi } from '../services/catalogApi';
import { saveCachedArrivalImages } from '../services/loadingArrivalsCache';
import type { Category, Product, Promotion, ShopProduct, StoreCollection } from '../types';
import { AppHeader } from '../components/AppHeader';
import { CategoryProductRow } from '../components/CategoryProductRow';
import { FeaturedPiecesSection } from '../components/FeaturedPiecesSection';
import { HomeHeroCarousel } from '../components/HomeHeroCarousel';
import { OffersMarqueeStrip } from '../components/OffersMarqueeStrip';
import { ShopByCategorySection } from '../components/ShopByCategorySection';
import { ShopInMotionReelsSection } from '../components/ShopInMotionReelsSection';
import { ShopTheEditSection } from '../components/ShopTheEditSection';
import { ThoughtfulGestureSection } from '../components/ThoughtfulGestureSection';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { AppFooter } from '../components/AppFooter';
import { NewsletterSection } from '../components/NewsletterSection';
import { useTabBarClearance } from '../components/TabBar';
import { useInitialLoad } from '../state/InitialLoadContext';

type CategoryRow = { category: Category; products: ShopProduct[] };
type HomeContent = {
  heroProducts: Product[];
  offers: Promotion[];
  categories: Category[];
  videoProducts: Product[];
  featured: Product[];
  edit: StoreCollection | null;
  categoryRows: CategoryRow[];
  giftProducts: Product[];
  giftingCollection: StoreCollection | null;
};

export function HomeScreen() {
  const tabBarClearance = useTabBarClearance();
  const { markInitialReady } = useInitialLoad();
  const [content, setContent] = useState<HomeContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);

  const load = useCallback(async (refresh = false) => {
    const currentRequest = ++request.current;
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    // /storefront/home is the catalog-owned aggregate for hero, video, featured,
    // collections, giftable products, and curated home rows. Offers and navigation
    // are independent so their failure does not blank the storefront.
    const [homeResult, offersResult, menuResult] = await Promise.allSettled([
      catalogApi.home(), catalogApi.getActiveOffers(), catalogApi.navigation(),
    ]);
    if (currentRequest !== request.current) return;
    if (homeResult.status === 'rejected') {
      setError(homeResult.reason instanceof Error ? homeResult.reason.message : 'The shop could not load. Please try again.');
      setLoading(false);
      setRefreshing(false);
      markInitialReady();
      return;
    }

    const home = homeResult.value;
    void saveCachedArrivalImages(home.latest.length ? home.latest : home.featured);
    const offers = offersResult.status === 'fulfilled' ? offersResult.value : home.offers ?? [];
    const directory = menuResult.status === 'fulfilled' ? menuResult.value.directory : home.categories;
    const categories = directory.filter(category => category.parentId === null).slice(0, 6);
    const curated = directory.filter(category => category.showOnHomePage === true);

    // The home aggregate contains category rows, but its shop snapshot is limited
    // to the first page. Query marked categories directly so later products count.
    const rowResults = await Promise.allSettled(curated.map(category => catalogApi.getProducts({ category: category.slug })));
    if (currentRequest !== request.current) return;
    const categoryRows = curated.map((category, index) => ({
      category,
      products: rowResults[index]?.status === 'fulfilled'
        ? rowResults[index].value.items
        : home.categoryRows?.find(row => row.slug === category.slug)?.products ?? [],
    })).filter(row => row.products.length > 0);
    const collections = home.collections ?? [];
    const edit = collections.find(collection => !/gift/i.test(collection.name)
      && collection.products?.some(product => product.primaryImage ?? product.image))
      ?? collections.find(collection => !/gift/i.test(collection.name)) ?? null;
    const giftingCollection = collections.find(collection => /gift/i.test(collection.name)) ?? null;

    setContent({
      heroProducts: home.heroProducts?.length ? home.heroProducts : home.latest.filter(product => product.primaryImage ?? product.image).slice(0, 4),
      offers,
      categories,
      videoProducts: home.videoProducts ?? [],
      featured: (home.featured.length ? home.featured : home.latest).slice(0, 4),
      edit,
      categoryRows,
      giftProducts: home.giftable.length ? home.giftable : giftingCollection?.products ?? [],
      giftingCollection,
    });
    setLoading(false);
    setRefreshing(false);
    markInitialReady();
  }, [markInitialReady]);

  useEffect(() => {
    void load();
    return () => { request.current += 1; };
  }, [load]);

  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <AppHeader />
    {loading && !content ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => { void load(); }} />
      : content ? <ScrollView style={{ flex: 1 }} directionalLockEnabled={true} scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: tabBarClearance }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
          tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}>
        <HomeHeroCarousel heroProducts={content.heroProducts} />
        <OffersMarqueeStrip offers={content.offers} />
        <ShopByCategorySection categories={content.categories} offers={content.offers} />
        <ShopInMotionReelsSection products={content.videoProducts} />
        <FeaturedPiecesSection products={content.featured} />
        <ShopTheEditSection collection={content.edit} />
        {content.categoryRows.map(({ category, products }, index) => {
          const cycle: ('cream' | 'peach' | 'sage')[] = ['peach', 'cream', 'sage', 'cream'];
          return <CategoryProductRow key={category.id} category={category} products={products}
            offer={content.offers.find(offer => offer.targetType === 'CATEGORY' && offer.targetId === category.id)}
            tone={cycle[index % cycle.length]} />;
        })}
        <ThoughtfulGestureSection products={content.giftProducts} giftingCollection={content.giftingCollection} />
        <NewsletterSection />
        <AppFooter />
      </ScrollView> : <LoadingState />}
  </View>;
}
