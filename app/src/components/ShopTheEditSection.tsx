import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { StoreCollection } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { EditorialSectionHeading, homeSectionVerticalPadding } from './HomeSectionLayout';
import { StorefrontImage } from './StorefrontVisuals';

export type ShopTheEditSectionProps = { collection?: StoreCollection | null };

export function ShopTheEditSection({ collection }: ShopTheEditSectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  const image = collection?.products?.[0]?.primaryImage ?? collection?.products?.[0]?.image;
  return <View style={{ backgroundColor: theme.colors.background, paddingHorizontal: 14,
    paddingVertical: homeSectionVerticalPadding(width) }}>
    <View style={{ overflow: 'hidden', borderRadius: theme.radii.xl, backgroundColor: theme.colors.softBeige }}>
      {image ? <StorefrontImage image={image} alt={collection?.name ?? 'The current edit'}
        style={{ width: '100%', aspectRatio: 1.7 }} /> : null}
      <View style={{ paddingHorizontal: 22, paddingVertical: 24, alignItems: 'flex-start' }}>
        <AppText variant="eyebrow" style={{ color: theme.colors.softGrey }}>
          {collection?.name ?? 'THE CURRENT EDIT'}
        </AppText>
        <EditorialSectionHeading lead="Shop the" emphasis="Edit" style={{ color: theme.colors.charcoal,
          fontSize: 34, lineHeight: 41, marginTop: 4 }} />
        <AppText variant="body" style={{ color: theme.colors.softGrey, marginTop: 8 }}>
          {collection?.description ?? 'A few pieces that feel right together.'}
        </AppText>
        <AppButton variant="accent" size="md" style={{ marginTop: 20 }} accessibilityLabel="Explore collections"
          onPress={() => collection ? navigation.navigate('CollectionProducts', { slug: collection.slug })
            : navigation.navigate('Main', { screen: 'Shop' })}>
          Explore →
        </AppButton>
      </View>
    </View>
  </View>;
}
