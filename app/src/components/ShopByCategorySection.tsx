import React from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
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
  return <HomeSectionFrame>
    <HomeSectionHeader eyebrow="FIND YOUR CORNER" title="Shop By Category"
      action="Explore All Categories" onAction={() => navigation.navigate('Categories')} />
    <FlatList horizontal data={categories} keyExtractor={category => category.id}
      directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
      renderItem={({ item }) => <CategoryCard category={item}
        offer={offers.find(offer => offer.targetType === 'CATEGORY' && offer.targetId === item.id)}
        style={{ width: width * 0.54 }} />} />
  </HomeSectionFrame>;
}
