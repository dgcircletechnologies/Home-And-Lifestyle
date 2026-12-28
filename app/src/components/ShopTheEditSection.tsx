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
  return <View style={{ backgroundColor: theme.colors.white, paddingHorizontal: 14,
    paddingVertical: homeSectionVerticalPadding(width) }}>
    <View style={{ overflow: 'hidden', borderRadius: theme.radii.xl, backgroundColor: theme.colors.white }}>
      {image ? <StorefrontImage image={image} alt={collection?.name ?? 'The current edit'}
        style={{ width: '100%', aspectRatio: 1.7 }} /> : null}
      <View style={{ width: '100%', paddingHorizontal: 0, paddingVertical: 24, alignItems: 'flex-start' }}>
        <AppText variant="eyebrow" style={{ color: theme.colors.softGrey }}>
          {collection?.name ?? 'THE CURRENT EDIT'}
        </AppText>
        <View style={{ width: '100%', minWidth: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 4 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <EditorialSectionHeading lead="Shop the" emphasis="Edit" style={{ color: theme.colors.charcoal,
              fontSize: width < 360 ? 24 : width < 400 ? 28 : 34,
              lineHeight: width < 360 ? 30 : width < 400 ? 34 : 41 }} />
          </View>
          <AppButton variant="accent" size="sm" style={{ flexShrink: 0, alignSelf: 'center' }}
            textStyle={{ fontSize: width < 360 ? 10 : 11, lineHeight: 15 }} accessibilityLabel="Explore collections"
            onPress={() => collection ? navigation.navigate('CollectionProducts', { slug: collection.slug })
              : navigation.navigate('Main', { screen: 'Shop' })}>
            Explore →
          </AppButton>
        </View>
        <AppText variant="body" style={{ width: '100%', color: theme.colors.softGrey, marginTop: 10 }}>
          Quiet shapes and vivid accents for a room that feels unmistakably yours.
        </AppText>
      </View>
    </View>
  </View>;
}
