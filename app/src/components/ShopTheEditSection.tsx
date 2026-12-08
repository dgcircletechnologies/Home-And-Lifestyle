import React from 'react';
import { View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { StoreCollection } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { StorefrontImage } from './StorefrontVisuals';

export type ShopTheEditSectionProps = { collection?: StoreCollection | null };

export function ShopTheEditSection({ collection }: ShopTheEditSectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const image = collection?.products?.[0]?.primaryImage ?? collection?.products?.[0]?.image;
  return <View style={{ backgroundColor: theme.colors.backgroundAlt, paddingHorizontal: 16, paddingVertical: 22 }}>
    <View style={{ overflow: 'hidden', borderRadius: theme.radii.xl, backgroundColor: theme.colors.ink }}>
      {image ? <StorefrontImage image={image} alt={collection?.name ?? 'The current edit'}
        style={{ width: '100%', aspectRatio: 1.7 }} /> : null}
      <View style={{ paddingHorizontal: 22, paddingVertical: 24, alignItems: 'flex-start' }}>
        <AppText variant="eyebrow" style={{ color: theme.colors.surfaceMuted }}>SHOP THE EDIT</AppText>
        <AppText variant="sectionHeading" numberOfLines={2} style={{ color: theme.colors.creamText,
          fontFamily: theme.fonts.cormorantBoldItalic, marginTop: 5 }}>
          {collection?.name ?? 'The current edit'}
        </AppText>
        <AppText variant="body" style={{ color: 'rgba(250,246,240,0.85)', marginTop: 8, marginBottom: 18 }}>
          {collection?.description ?? 'A few pieces that feel right together.'}
        </AppText>
        <AppButton variant="accent" size="md"
          onPress={() => collection ? navigation.navigate('CollectionProducts', { slug: collection.slug })
            : navigation.navigate('Main', { screen: 'Shop' })}>
          Explore Collections →
        </AppButton>
      </View>
    </View>
  </View>;
}
