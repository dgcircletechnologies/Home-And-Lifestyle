import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AppText } from './AppText';
import { PriceDisplay } from './PriceDisplay';
import { StorefrontImage, productOfferLabel, productPrice, type CardProduct } from './StorefrontVisuals';

export type ProductCardProps = { product: CardProduct; style?: StyleProp<ViewStyle> };

export function ProductCard({ product, style }: ProductCardProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const offerLabel = productOfferLabel(product);
  return <Pressable accessibilityRole="link" accessibilityLabel={`View ${product.name}`}
    onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
    style={({ pressed }) => [{ backgroundColor: theme.colors.surface, borderRadius: theme.radii.lg,
      borderWidth: 1, borderColor: theme.colors.border, opacity: pressed ? 0.9 : 1,
      ...theme.shadows.card }, style]}>
    <View style={{ aspectRatio: 1, position: 'relative', borderTopLeftRadius: theme.radii.lg - 1,
      borderTopRightRadius: theme.radii.lg - 1, overflow: 'hidden' }}>
      <StorefrontImage image={product.primaryImage ?? product.image} alt={product.name} style={{ flex: 1 }} />
      {offerLabel ? <View style={{ position: 'absolute', top: 10, right: 10, maxWidth: '80%', paddingHorizontal: 10,
        paddingVertical: 5, borderRadius: theme.radii.pill, backgroundColor: theme.colors.ink }}>
        <AppText variant="navLabel" numberOfLines={1} style={{ color: theme.colors.creamText, fontSize: 11, lineHeight: 15,
          fontFamily: theme.fonts.manropeSemiBold, fontVariant: ['tabular-nums'] }}>{offerLabel}</AppText>
      </View> : null}
    </View>
    <View style={{ paddingHorizontal: 12, paddingTop: 11, paddingBottom: 12, minHeight: 88, gap: 4 }}>
      <AppText variant="cardTitle" numberOfLines={1} ellipsizeMode="tail">{product.name}</AppText>
      <PriceDisplay {...productPrice(product)} />
    </View>
  </Pressable>;
}
