import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { catalogApi } from '../services/catalogApi';
import { useCart } from '../state/CartContext';
import type { Product, StoreReviews } from '../types';
import { AddedToCartModal } from '../components/AddedToCartModal';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { ErrorState } from '../components/ErrorState';
import { ImageGallery } from '../components/ImageGallery';
import { LoadingState } from '../components/LoadingState';
import { PriceDisplay } from '../components/PriceDisplay';
import { ProductCard } from '../components/ProductCard';
import { WishlistHeart } from '../components/WishlistHeart';
import { ProductAboutTab } from '../components/ProductAboutTab';
import { ProductOfferCallout } from '../components/ProductOfferCallout';
import { ProductReviewsTab } from '../components/ProductReviewsTab';
import { StarRating } from '../components/StarRating';
import { preferredVariant, VariantPriceSelector } from '../components/VariantPriceSelector';
import { TAB_BAR_PILL_HEIGHT, useTabBarClearance } from '../components/TabBar';

type Tab = 'about' | 'reviews';
export function ProductDetailScreen() {
  const tabBarClearance = useTabBarClearance();
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const bottomBarOffset = Math.max(insets.bottom, 12) + TAB_BAR_PILL_HEIGHT + 8;
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'ProductDetail'>>();
  const { slug } = route.params;
  const cart = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('about');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<StoreReviews | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsMoreLoading, setReviewsMoreLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [addedOpen, setAddedOpen] = useState(false);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const scroll = useRef<ScrollViewInstance>(null);
  const tabsY = useRef(0);
  const summaryY = useRef(0);
  const productRequest = useRef(0);
  const reviewRequest = useRef(0);

  const loadProduct = useCallback(async () => {
    const current = ++productRequest.current;
    setLoading(true); setError(null);
    try {
      const next = await catalogApi.product(slug);
      if (current !== productRequest.current) return;
      setProduct(next);
      setVariantId(preferredVariant(next.variants)?.id ?? null);
    } catch (cause) {
      if (current === productRequest.current) setError(cause instanceof Error ? cause.message : 'This piece is unavailable right now.');
    } finally { if (current === productRequest.current) setLoading(false); }
  }, [slug]);
  const loadReviews = useCallback(async (page = 1) => {
    const current = ++reviewRequest.current;
    if (page === 1) setReviewsLoading(true); else setReviewsMoreLoading(true);
    setReviewsError(null);
    try {
      const next = await catalogApi.reviews(slug, page);
      if (current !== reviewRequest.current) return;
      setReviews(previous => page === 1 || !previous ? next : { ...next,
        items: [...previous.items, ...next.items.filter(item => !previous.items.some(old => old.id === item.id))] });
    } catch (cause) {
      if (current === reviewRequest.current) setReviewsError(cause instanceof Error ? cause.message : 'Reviews could not be loaded.');
    } finally {
      if (current === reviewRequest.current) { setReviewsLoading(false); setReviewsMoreLoading(false); }
    }
  }, [slug]);
  useEffect(() => {
    setProduct(null); setVariantId(null); setTab('about'); setNotice(null); setAddedOpen(false); setSimilarProducts([]);
    void loadProduct();
    return () => { productRequest.current += 1; };
  }, [loadProduct]);
  useEffect(() => {
    let live = true;
    const categorySlug = product?.categories?.[0]?.slug;
    if (!product || !categorySlug) {
      setSimilarProducts([]);
      return () => { live = false; };
    }
    catalogApi.products({ category: categorySlug, page: 1 })
      .then(res => {
        if (!live) return;
        setSimilarProducts(res.items.filter(item => item.id !== product.id).slice(0, 10));
      })
      .catch(() => {
        if (live) setSimilarProducts([]);
      });
    return () => { live = false; };
  }, [product]);
  useEffect(() => {
    setReviews(null); void loadReviews();
    return () => { reviewRequest.current += 1; };
  }, [loadReviews]);
  const selected = useMemo(() => product?.variants.find(variant => variant.id === variantId) ?? null,
    [product, variantId]);
  const chooseReviews = () => {
    setTab('reviews');
    requestAnimationFrame(() => scroll.current?.scrollTo({ y: Math.max(0, tabsY.current - 10), animated: true }));
  };
  const addToCart = async () => {
    if (!selected || selected.stockQuantity <= 0) return;
    setAdding(true); setNotice(null);
    try { await cart.addItem(selected.id, 1); setAddedOpen(true); }
    catch (cause) { setNotice(cause instanceof Error ? cause.message : 'Could not add this piece. Please try again.'); }
    finally { setAdding(false); }
  };
  const crumbs = product ? [
    ...(product.categories[0] ? [{ label: product.categories[0].name,
      onPress: () => navigation.navigate('CategoryProducts', { slug: product.categories[0].slug }) }] : []),
    { label: product.name },
  ] : [{ label: 'Product' }];
  const count = reviews?.summary.reviewCount ?? 0;
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title={product?.name ?? 'Product Details'} items={crumbs} showTitle={false} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {loading && !product ? <LoadingState label="Opening the piece…" />
        : error && !product ? <ErrorState title="Piece unavailable" message={error} onRetry={() => { void loadProduct(); }} />
          : product ? <ScrollView ref={scroll} showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: tabBarClearance + 80 }}>
            <ImageGallery productName={product.name} primaryImage={product.primaryImage ?? product.image}
              secondaryImage={product.secondaryImage} videoUrl={product.videoUrl} resetKey={variantId}
              overlay={<WishlistHeart productId={product.id} name={product.name} size={34} />} />
            <View onLayout={event => { summaryY.current = event.nativeEvent.layout.y; }}
              style={{ paddingHorizontal: 16, paddingTop: 8 }}>
              {(product.tags?.length || count > 0) ? <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8,
                minHeight: 28, marginTop: 4, marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5, flexShrink: 1 }}>
                  {(product.tags ?? []).map(tag => <View key={tag} style={{ borderRadius: theme.radii.pill,
                    paddingHorizontal: 8, paddingVertical: 4, backgroundColor: theme.colors.surfaceMuted }}>
                    <AppText variant="navLabel" style={{ color: theme.colors.charcoal,
                      fontSize: 10, lineHeight: 13 }}>{tag}</AppText>
                  </View>)}
                </View>
                {count > 0 ? <Pressable onPress={chooseReviews} accessibilityRole="button"
                  accessibilityLabel={`Rated ${reviews?.summary.averageRating?.toFixed(1) ?? '0'} out of 5 from ${count} reviews. Read reviews.`}>
                  <StarRating rating={reviews?.summary.averageRating ?? 0} count={count} size={15} />
                </Pressable> : null}
              </View> : null}
              <AppText variant="pageHeading" accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBold,
                fontSize: 32, lineHeight: 36 }}>{product.name}</AppText>
              <View style={{ marginTop: 6 }}><PriceDisplay price={selected?.effectivePricePaise ?? product.minPricePaise}
                originalPrice={selected?.compareAtPricePaise ?? null} /></View>
              <ProductOfferCallout offer={selected?.offer ?? (selected ? null : product.offer)} />
              <VariantPriceSelector variants={product.variants} selectedId={variantId}
                onSelect={id => { setVariantId(id); setNotice(null); }} />
              {selected ? (() => {
                const attrs = Array.isArray(selected.attributes)
                  ? selected.attributes.filter(item => item.title && item.value)
                  : [];
                const stock = selected.stockQuantity;
                const stockColor = stock <= 0 ? '#DC2626' : stock <= 5 ? '#B84A39' : '#3F6A4A';
                const stockLabel = stock <= 0 ? 'Out of Stock' : stock <= 5 ? 'Low Stock' : 'In Stock';
                return (
                  <View style={{ marginTop: 14 }}>
                    {attrs.length > 0 ? (
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 8 }}>
                        {attrs.map((item, index) => (
                          <AppText key={`${item.title}-${index}`} variant="navLabel" style={{ fontSize: 13, color: theme.colors.inkSecondary }}>
                            <AppText variant="navLabel" style={{ fontSize: 13, fontFamily: theme.fonts.manropeBold, color: theme.colors.ink }}>
                              {item.title}:{' '}
                            </AppText>
                            {item.value}
                          </AppText>
                        ))}
                      </View>
                    ) : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }} accessibilityLiveRegion="polite">
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: stockColor }} />
                      <AppText variant="navLabel" style={{ fontSize: 13, fontFamily: theme.fonts.manropeMedium, color: stockColor }}>
                        {stockLabel}
                      </AppText>
                    </View>
                  </View>
                );
              })() : null}
              {notice ? <AppText variant="navLabel" style={{ color: theme.colors.error, marginTop: 9 }}>{notice}</AppText> : null}
              <View onLayout={event => { tabsY.current = summaryY.current + event.nativeEvent.layout.y; }} style={{ marginTop: 18 }}>
                <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: theme.colors.borderStrong }}>
                  {(['about', 'reviews'] as const).map(value => <Pressable key={value} accessibilityRole="tab"
                    accessibilityState={{ selected: tab === value }} onPress={() => setTab(value)}
                    style={{ minHeight: 44, marginRight: 22, justifyContent: 'center', borderBottomWidth: 2,
                      borderBottomColor: tab === value ? theme.colors.accent : 'transparent' }}>
                    <AppText variant="cardTitle" style={{ color: tab === value ? theme.colors.ink : theme.colors.inkMuted }}>
                      {value === 'about' ? 'About' : `Reviews (${count})`}
                    </AppText>
                  </Pressable>)}
                </View>
                {tab === 'about' ? <ProductAboutTab product={product} variant={selected} />
                  : <ProductReviewsTab slug={slug} reviews={reviews} loading={reviewsLoading}
                    loadingMore={reviewsMoreLoading} error={reviewsError}
                    onRetry={() => { void loadReviews(); }}
                    onLoadMore={() => { if (reviews) void loadReviews(reviews.page + 1); }} />}
              </View>
              {similarProducts.length > 0 && product.categories?.[0] ? (
                <View style={{ marginTop: 32, paddingTop: 24, borderTopWidth: 1, borderTopColor: theme.colors.borderSubtle }}>
                  <AppText variant="eyebrow" style={{ fontSize: 11, letterSpacing: 2, color: theme.colors.inkMuted, marginBottom: 4 }}>
                    FROM THIS COLLECTION
                  </AppText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                    <AppText variant="sectionHeading" style={{ flexGrow: 1, flexShrink: 1, fontFamily: theme.fonts.cormorantBold, fontStyle: 'normal', fontSize: 22, lineHeight: 26, color: theme.colors.ink }}>
                      Similar <AppText variant="sectionHeading" style={{ fontFamily: theme.fonts.cormorantBoldItalic, fontSize: 22, lineHeight: 26, color: theme.colors.ink }}>Pieces</AppText>
                    </AppText>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => navigation.navigate('CategoryProducts', {
                        slug: product.categories[0].slug,
                      })}
                      style={({ pressed }) => ({
                        flexShrink: 0,
                        backgroundColor: pressed ? theme.colors.caramelPressed : theme.colors.caramelBrown,
                        borderRadius: theme.radii.pill,
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                      })}
                    >
                      <AppText variant="button" style={{ fontSize: 12, lineHeight: 16 }}>View All</AppText>
                    </Pressable>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    directionalLockEnabled
                    nestedScrollEnabled
                    contentContainerStyle={{ gap: 12, paddingHorizontal: 2, paddingVertical: 10 }}
                  >
                    {similarProducts.map(item => (
                      <ProductCard
                        key={item.id}
                        product={item}
                        similar
                        style={{ width: Math.min(Math.round(windowWidth * 0.46), 210) }}
                      />
                    ))}
                  </ScrollView>
                </View>
              ) : null}
            </View>
          </ScrollView> : <LoadingState label="Opening the piece…" />}
    </View>
    {product ? (
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: bottomBarOffset,
          backgroundColor: theme.colors.background,
          borderTopWidth: 1,
          borderTopColor: theme.colors.borderSubtle,
          shadowColor: theme.colors.ink,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 8,
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <AppButton variant="secondary" size="md" disabled={!selected || selected.stockQuantity <= 0}
              loading={adding} onPress={() => { void addToCart(); }}>Add to Cart</AppButton>
          </View>
          <View style={{ flex: 1 }}>
            <AppButton variant="primary" size="md"
              disabled={!selected || selected.stockQuantity <= 0}
              onPress={() => selected && navigation.navigate('Checkout', { mode: 'DIRECT',
                variantId: selected.id, quantity: 1 })}>Order Now</AppButton>
          </View>
        </View>
      </View>
    ) : null}
    {product ? <AddedToCartModal visible={addedOpen} onClose={() => setAddedOpen(false)}
      productName={product.name} sku={selected?.sku}
      variantSummary={selected?.attributes?.filter(item => item.title && item.value).map(item => item.value).join(' · ')}
      onViewCart={() => navigation.navigate('Main', { screen: 'Cart' })} /> : null}
  </View>;
}
