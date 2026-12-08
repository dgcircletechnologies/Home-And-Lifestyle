import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { Play } from 'lucide-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Product } from '../types';
import { AppText } from './AppText';
import { PriceDisplay } from './PriceDisplay';
import { MutedStoreVideo, StorefrontImage, productPrice, useReducedMotion } from './StorefrontVisuals';

export type ReelVideoCardProps = {
  product: Product;
  /** Set from the parent FlatList viewability callback; offscreen reels stay on their poster. */
  active?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function ReelVideoCard({ product, active = false, style }: ReelVideoCardProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const reducedMotion = useReducedMotion();
  const image = product.primaryImage ?? product.image;
  return <Pressable accessibilityRole="link" accessibilityLabel={`View ${product.name}`}
    onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
    style={({ pressed }) => [{ borderWidth: 1, borderColor: theme.colors.border,
      borderRadius: theme.radii.lg, backgroundColor: theme.colors.surface,
      ...theme.shadows.card, opacity: pressed ? 0.9 : 1 }, style]}>
    <View style={{ aspectRatio: 0.75, borderTopLeftRadius: theme.radii.lg - 1,
      borderTopRightRadius: theme.radii.lg - 1, overflow: 'hidden', backgroundColor: theme.colors.backgroundAlt }}>
      <StorefrontImage image={image} alt={product.name} style={{ flex: 1 }} />
      {active && !reducedMotion && product.videoUrl?.trim() ? <MutedStoreVideo url={product.videoUrl.trim()} active
        style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} /> : null}
      {product.videoUrl?.trim() ? <View style={{ position: 'absolute', top: 10, right: 10, width: 26, height: 26,
        borderRadius: theme.radii.pill, backgroundColor: 'rgba(43,37,32,0.48)',
        alignItems: 'center', justifyContent: 'center' }}>
        <Play color={theme.colors.white} fill={theme.colors.white} size={12} strokeWidth={1.7} />
      </View> : null}
    </View>
    <View style={{ width: 44, height: 44, alignSelf: 'center', marginTop: -22, zIndex: 1,
      borderRadius: 10, backgroundColor: theme.colors.surface, shadowColor: theme.colors.ink,
      shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 4 }}>
      <View style={{ flex: 1, borderRadius: 10, overflow: 'hidden', borderWidth: 2, borderColor: theme.colors.white }}>
        <StorefrontImage image={image} alt={product.name} style={{ flex: 1 }} />
      </View>
    </View>
    <View style={{ alignItems: 'center', paddingHorizontal: 12, paddingTop: 5, paddingBottom: 11, gap: 2 }}>
      <AppText variant="cardTitle" numberOfLines={1} ellipsizeMode="tail" style={{ textAlign: 'center', width: '100%' }}>{product.name}</AppText>
      <PriceDisplay {...productPrice(product)} style={{ justifyContent: 'center' }} />
    </View>
  </Pressable>;
}
