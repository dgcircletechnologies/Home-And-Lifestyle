import React from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Product, StoreCollection } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { EditorialSectionHeading, HomeSectionFrame } from './HomeSectionLayout';
import { StorefrontImage } from './StorefrontVisuals';

export type ThoughtfulGestureSectionProps = { products: Product[]; giftingCollection?: StoreCollection | null };

export function ThoughtfulGestureSection({ products, giftingCollection }: ThoughtfulGestureSectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  if (!products.length) return null;
  const photoWidth = Math.min((width - 40) / 2, 240);
  return <HomeSectionFrame alternate>
    <View style={{ marginHorizontal: 14 }}>
      <AppText variant="eyebrow" style={{ fontSize: 10, lineHeight: 14, marginBottom: 5 }}>
        GIFTABLE FINDS
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
        rowGap: 10, columnGap: 12 }}>
        <View style={{ flex: 1, flexShrink: 1, minWidth: 190 }}>
          <EditorialSectionHeading lead="A Thoughtful" emphasis="Gesture" style={{ fontSize: 26, lineHeight: 32 }} />
        </View>
        <AppButton variant="primary" size="sm" style={{ flexShrink: 0 }}
          textStyle={{ fontSize: 11, lineHeight: 15 }}
          onPress={() => giftingCollection ? navigation.navigate('CollectionProducts', { slug: giftingCollection.slug })
            : navigation.navigate('Main', { screen: 'Shop' })}>
          Shop Gifts →
        </AppButton>
      </View>
      <AppText variant="body" style={{ marginTop: 9, marginBottom: 16, fontSize: 14, lineHeight: 21 }}>
        A good gift feels personal. Discover pieces selected for giving, from small accents to everyday favorites.
      </AppText>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        {products.slice(0, 2).map(product => <Pressable key={product.id} accessibilityRole="link"
          accessibilityLabel={`View ${product.name}`}
          onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
          style={({ pressed }) => ({ width: photoWidth, aspectRatio: 0.9, borderRadius: theme.radii.lg,
            overflow: 'hidden', opacity: pressed ? 0.9 : 1, backgroundColor: theme.colors.surfaceMuted })}>
          <StorefrontImage image={product.primaryImage ?? product.image} alt={product.name} style={{ flex: 1 }} />
          <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.62)']}
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '46%' }} />
          <AppText variant="cardTitle" numberOfLines={1} style={{ position: 'absolute', bottom: 12,
            left: 12, right: 12, color: theme.colors.white, fontSize: 13 }}>
            {product.name}
          </AppText>
        </Pressable>)}
      </View>
    </View>
  </HomeSectionFrame>;
}
