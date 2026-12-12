import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { StoreCollection } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { EditorialSectionHeading } from './HomeSectionLayout';
import { StorefrontImage } from './StorefrontVisuals';

export type ShopTheEditSectionProps = { collection?: StoreCollection | null };

export function ShopTheEditSection({ collection }: ShopTheEditSectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  const image = collection?.products?.[0]?.primaryImage ?? collection?.products?.[0]?.image;
  return <View style={{ backgroundColor: theme.colors.sectionSage, paddingHorizontal: 14,
    paddingVertical: Math.round(width * 0.075) }}>
    <View style={{ overflow: 'hidden', borderRadius: theme.radii.xl, backgroundColor: theme.colors.ink }}>
      {image ? <StorefrontImage image={image} alt={collection?.name ?? 'The current edit'}
        style={{ width: '100%', aspectRatio: 1.7 }} /> : null}
      <View style={{ paddingHorizontal: 22, paddingVertical: 24, alignItems: 'flex-start' }}>
        <AppText variant="eyebrow" style={{ color: theme.colors.surfaceMuted }}>
          {collection?.name ?? 'THE CURRENT EDIT'}
        </AppText>
        <View style={{ width: '100%', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
          justifyContent: 'space-between', columnGap: 12, rowGap: 8, marginTop: 4 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <EditorialSectionHeading lead="Shop the" emphasis="Edit" style={{ color: theme.colors.creamText,
              fontSize: 34, lineHeight: 41 }} />
          </View>
          <AppButton variant="accent" size="md" style={{ flexShrink: 0 }} accessibilityLabel="Explore collections"
            onPress={() => collection ? navigation.navigate('CollectionProducts', { slug: collection.slug })
              : navigation.navigate('Main', { screen: 'Shop' })}>
            Explore →
          </AppButton>
        </View>
        <AppText variant="body" style={{ color: 'rgba(250,246,240,0.85)', marginTop: 8, marginBottom: 18 }}>
          {collection?.description ?? 'A few pieces that feel right together.'}
        </AppText>
      </View>
    </View>
  </View>;
}
