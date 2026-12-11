import React from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Product } from '../types';
import { AppText } from './AppText';
import { HomeSectionFrame, HomeSectionHeader } from './HomeSectionLayout';
import { ProductCard } from './ProductCard';

export type FeaturedPiecesSectionProps = { products: Product[] };

export function FeaturedPiecesSection({ products }: FeaturedPiecesSectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  return <HomeSectionFrame>
    <HomeSectionHeader eyebrow="THE CURRENT EDIT" lead="Featured" emphasis="Pieces" action="Shop Featured"
      onAction={() => navigation.navigate('Main', { screen: 'Shop' })} />
    {products.length ? <FlatList horizontal data={products} keyExtractor={product => product.id}
      directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false} ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
      contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 12 }}
      renderItem={({ item }) => <ProductCard product={item} style={{ width: width * 0.46 }} />} />
      : <AppText variant="body" style={{ marginHorizontal: 16, color: theme.colors.inkSecondary }}>
        Pieces are on their way. Browse the categories above for inspiration.
      </AppText>}
  </HomeSectionFrame>;
}
