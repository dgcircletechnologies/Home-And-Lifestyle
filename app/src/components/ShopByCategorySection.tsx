import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { StoreStackParams } from '../navigation';
import type { Category, Promotion } from '../types';
import { CategoryCard } from './CategoryCard';
import { HomeSectionFrame, HomeSectionHeader } from './HomeSectionLayout';

export type ShopByCategorySectionProps = { categories: Category[]; offers: Promotion[] };

export function ShopByCategorySection({ categories, offers }: ShopByCategorySectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  if (!categories.length) return null;
  const cardWidth = (width - 32 - 12) / 2;
  return <HomeSectionFrame topPadding={26}>
    <HomeSectionHeader eyebrow="FIND YOUR CORNER" lead="Shop by" emphasis="Category"
      action="Explore" onAction={() => navigation.navigate('Categories')} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch',
      rowGap: 18, columnGap: 12, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 }}>
      {categories.map(category => <CategoryCard key={category.id} category={category} homeGrid
        offer={offers.find(offer => offer.targetType === 'CATEGORY' && offer.targetId === category.id)}
        style={{ width: cardWidth }} />)}
    </View>
  </HomeSectionFrame>;
}
