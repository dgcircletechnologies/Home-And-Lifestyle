import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Star } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';
import { WishlistHeart } from './WishlistHeart';
import { StorefrontImage, productOfferLabel, productPrice, useReducedMotion, type CardProduct } from './StorefrontVisuals';

export type ProductCardProps = { product: CardProduct; style?: StyleProp<ViewStyle>; similar?: boolean };

export function ProductCardPriceRow({ price, originalPrice }: { price: number | null; originalPrice?: number | null }) {
  if (price === null) return <AppText variant="bodyMedium" style={{ fontSize: 12, color: theme.colors.inkSecondary }}>Price on request</AppText>;
  return <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'nowrap', gap: 8, minWidth: 0 }}>
    <AppText numberOfLines={1} style={{ flexShrink: 0, fontSize: 15, lineHeight: 18, fontFamily: theme.fonts.manropeBold, fontWeight: '700', color: '#4C341E', fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatInr(price)}</AppText>
    {originalPrice !== null && originalPrice !== undefined && originalPrice > price && <AppText numberOfLines={1} style={{ flexShrink: 0, fontSize: 11.5, lineHeight: 15, fontFamily: theme.fonts.manropeMedium, fontWeight: '500', color: '#DC2626', textDecorationLine: 'line-through', opacity: 0.85, fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatInr(originalPrice)}</AppText>}
  </View>;
}

export function formatProductRating(product: Pick<CardProduct, 'averageRating' | 'rating' | 'avgRating' | 'reviewCount'>): string | null {
  const raw = product.averageRating ?? product.avgRating ?? product.rating;
  if (raw === null || raw === undefined) return null;
  const numeric = Number(raw);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  if (product.reviewCount !== null && product.reviewCount !== undefined && Number(product.reviewCount) <= 0) return null;
  return numeric.toFixed(1);
}

export function ProductRatingBadge({ product }: { product: Pick<CardProduct, 'averageRating' | 'rating' | 'avgRating' | 'reviewCount'> }) {
  const label = formatProductRating(product);
  if (!label) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityLabel={`Rated ${label} out of 5`}
      style={{
        position: 'absolute',
        left: 10,
        bottom: -10,
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        backgroundColor: '#008900',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 3,
        shadowColor: '#25221F',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.16,
        shadowRadius: 3,
        elevation: 3,
      }}
    >
      <AppText
        variant="navLabel"
        style={{
          color: '#FFFFFF',
          fontSize: 11,
          lineHeight: 13,
          fontFamily: theme.fonts.manropeBold,
          fontWeight: '700',
          fontVariant: ['tabular-nums', 'lining-nums'],
        }}
      >
        {label}
      </AppText>
      <Star size={10} color="#FFFFFF" weight="fill" />
    </View>
  );
}

export function ProductOfferRibbon({ label }: { label: string }) {
  const { width: windowWidth } = useWindowDimensions();
  const ribbonWidth = windowWidth <= 370 ? 132 : 144;
  const reducedMotion = useReducedMotion();
  const sheenProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      sheenProgress.stopAnimation();
      sheenProgress.setValue(0);
      return;
    }
    const sheen = Animated.loop(Animated.timing(sheenProgress, {
      toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true,
    }));
    sheen.start();
    return () => sheen.stop();
  }, [reducedMotion, sheenProgress]);

  const sheenX = sheenProgress.interpolate({ inputRange: [0, 1], outputRange: [-40, ribbonWidth + 40] });
  return <View pointerEvents="none" style={{ position: 'absolute', top: 17, left: -37, zIndex: 3,
    width: ribbonWidth, backgroundColor: '#D5BCA1', transform: [{ rotate: '-45deg' }],
    shadowColor: '#25221F', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3,
    shadowRadius: 5, elevation: 5 }}>
    <LinearGradient colors={['#E5D6C4', '#D5BCA1', '#C6A989']} locations={[0, 0.55, 1]}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: '100%', paddingHorizontal: 2, paddingVertical: 6, overflow: 'hidden',
        borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}>
      {!reducedMotion && <Animated.View style={{ position: 'absolute', top: -12, bottom: -12, left: 0,
        width: 20, backgroundColor: 'rgba(255,255,255,0.22)',
        transform: [{ translateX: sheenX }, { rotate: '20deg' }] }} />}
      <AppText variant="navLabel" numberOfLines={1} adjustsFontSizeToFit style={{ position: 'relative', color: '#25221F',
        textAlign: 'center', textTransform: 'uppercase', fontSize: 10, lineHeight: 12,
        fontFamily: theme.fonts.manropeBold, fontWeight: '700', letterSpacing: 0.4,
        textShadowColor: 'rgba(37,34,31,0.28)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2,
        fontVariant: ['tabular-nums', 'lining-nums'] }}>{label}</AppText>
    </LinearGradient>
  </View>;
}

export function ProductCard({ product, style, similar = false }: ProductCardProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const offerLabel = productOfferLabel(product);
  return <Pressable accessibilityRole="link" accessibilityLabel={`View ${product.name}`}
    onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
    style={({ pressed }) => [{ backgroundColor: theme.colors.surface, borderRadius: theme.radii.lg,
      borderWidth: 0, opacity: pressed ? 0.92 : 1,
      ...theme.shadows.card }, style]}>
    <View style={{ position: 'relative' }}>
      <View style={{ aspectRatio: similar ? 3 / 2 : 4 / 3, width: '100%', position: 'relative', overflow: 'hidden',
        borderTopLeftRadius: theme.radii.lg, borderTopRightRadius: theme.radii.lg, backgroundColor: theme.colors.backgroundAlt }}>
        <StorefrontImage image={product.primaryImage ?? product.image} alt={product.name}
          style={{ flex: 1, borderTopLeftRadius: theme.radii.lg, borderTopRightRadius: theme.radii.lg }} />
        <View style={{ position: 'absolute', top: 10, right: 10, zIndex: 4 }}><WishlistHeart productId={product.id} name={product.name} size={25} /></View>
        {offerLabel ? <ProductOfferRibbon label={offerLabel} /> : null}
      </View>
      <ProductRatingBadge product={product} />
    </View>
    <View style={{ paddingHorizontal: 10, paddingTop: similar ? 10 : 14, paddingBottom: similar ? 8 : 10, minHeight: similar ? 0 : 62, gap: 4, borderBottomLeftRadius: theme.radii.lg, borderBottomRightRadius: theme.radii.lg }}>
      <AppText variant="cardTitle" numberOfLines={1} ellipsizeMode="tail" style={{ fontSize: similar ? 12 : 13, lineHeight: similar ? 15 : 17, fontFamily: similar ? theme.fonts.manropeMedium : theme.fonts.manropeSemiBold }}>{product.name}</AppText>
      <View style={{ marginTop: similar ? 4 : 8, marginBottom: similar ? 0 : 8 }}><ProductCardPriceRow {...productPrice(product)} /></View>
    </View>
  </Pressable>;
}
