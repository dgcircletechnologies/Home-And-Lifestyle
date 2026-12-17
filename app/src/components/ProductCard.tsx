import React from 'react';
import { Pressable, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AppText } from './AppText';
import { PriceDisplay } from './PriceDisplay';
import { WishlistHeart } from './WishlistHeart';
import { StorefrontImage, productOfferLabel, productPrice, type CardProduct } from './StorefrontVisuals';

export type ProductCardProps = { product: CardProduct; style?: StyleProp<ViewStyle> };

export function ProductOfferRibbon({ label }: { label: string }) {
  const { width: windowWidth } = useWindowDimensions();
  const ribbonWidth = windowWidth <= 370 ? 132 : 144;
  return <View pointerEvents="none" style={{ position: 'absolute', top: 17, left: -37, zIndex: 3,
    width: ribbonWidth, paddingHorizontal: 2, paddingVertical: 6, backgroundColor: theme.colors.sand,
    transform: [{ rotate: '-45deg' }] }}>
    <AppText variant="navLabel" numberOfLines={1} adjustsFontSizeToFit style={{ color: theme.colors.charcoal,
      textAlign: 'center', fontSize: 10, lineHeight: 15, fontFamily: theme.fonts.manropeBold,
      fontVariant: ['tabular-nums'] }}>{label}</AppText>
  </View>;
}

export function ProductCard({ product, style }: ProductCardProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const offerLabel = productOfferLabel(product);
  return <Pressable accessibilityRole="link" accessibilityLabel={`View ${product.name}`}
    onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
    style={({ pressed }) => [{ backgroundColor: theme.colors.surface, borderRadius: theme.radii.lg,
      borderWidth: 1, borderColor: theme.colors.borderSubtle, opacity: pressed ? 0.92 : 1,
      ...theme.shadows.card }, style]}>
    <View style={{ aspectRatio: 4 / 5, position: 'relative', borderTopLeftRadius: theme.radii.lg - 1,
      borderTopRightRadius: theme.radii.lg - 1, overflow: 'hidden', backgroundColor: theme.colors.background }}>
      <StorefrontImage image={product.primaryImage ?? product.image} alt={product.name} style={{ flex: 1 }} />
      <View style={{ position: 'absolute', top: 10, right: 10, zIndex: 4 }}><WishlistHeart productId={product.id} name={product.name} /></View>
      {offerLabel ? <ProductOfferRibbon label={offerLabel} /> : null}
    </View>
    <View style={{ paddingHorizontal: 12, paddingTop: 11, paddingBottom: 12, minHeight: 88, gap: 4 }}>
      <AppText variant="cardTitle" numberOfLines={1} ellipsizeMode="tail">{product.name}</AppText>
      <PriceDisplay {...productPrice(product)} />
    </View>
  </Pressable>;
}
