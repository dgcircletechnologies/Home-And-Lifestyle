import React from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { StoreStackParams } from '../navigation';
import type { Category, Promotion, ShopProduct } from '../types';
import { CategoryOfferSunburst } from './CategoryOfferSunburst';
import { HomeSectionFrame, HomeSectionHeader, type HomeSectionTone } from './HomeSectionLayout';
import { ProductCard } from './ProductCard';

export type CategoryProductRowProps = { category: Category; products: ShopProduct[]; offer?: Promotion | null; alternate?: boolean; tone?: HomeSectionTone };

export function CategoryProductRow({ category, products, offer, alternate = false, tone }: CategoryProductRowProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  if (!category.showOnHomePage || !products.length) return null;
  return <HomeSectionFrame alternate={alternate} tone={tone}>
    <HomeSectionHeader eyebrow="EXPLORE THE COLLECTION" lead="Shop" emphasis={category.name}
      badge={offer ? <CategoryOfferSunburst offer={offer} /> : undefined}
      action="Shop All" onAction={() => navigation.navigate('CategoryProducts', { slug: category.slug })} />
    <FlatList horizontal data={products} keyExtractor={product => product.id}
      directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false} ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
      contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 12 }}
      renderItem={({ item }) => <ProductCard product={item} style={{ width: width * 0.46 }} />} />
  </HomeSectionFrame>;
}
