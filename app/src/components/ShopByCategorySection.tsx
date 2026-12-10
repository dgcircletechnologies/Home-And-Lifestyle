import React from 'react';
import { FlatList, Pressable, View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Category, Promotion } from '../types';
import { AppText } from './AppText';
import { CategoryCard } from './CategoryCard';
import { HomeSectionFrame } from './HomeSectionLayout';

export type ShopByCategorySectionProps = { categories: Category[]; offers: Promotion[] };

export function ShopByCategorySection({ categories, offers }: ShopByCategorySectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  if (!categories.length) return null;
  const cardWidth = Math.round(width * 0.78);
  return <HomeSectionFrame>
    <View style={{ paddingHorizontal: 14, marginBottom: 14, alignItems: 'center' }}>
      <AppText variant="eyebrow" numberOfLines={1}
        style={{ fontSize: 10, lineHeight: 14, marginBottom: 3, textAlign: 'center' }}>FIND YOUR CORNER</AppText>
      <AppText variant="sectionHeading" numberOfLines={1} ellipsizeMode="tail"
        adjustsFontSizeToFit minimumFontScale={0.75}
        style={{ fontFamily: theme.fonts.manropeBold, fontSize: 25, lineHeight: 30, color: theme.colors.ink, textAlign: 'center' }}>
        Shop By Category
      </AppText>
      <Pressable accessibilityRole="link" onPress={() => navigation.navigate('Categories')}
        style={({ pressed }) => ({ marginTop: 6, paddingVertical: 4, paddingHorizontal: 8, opacity: pressed ? 0.7 : 1 })}>
        <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeBold, fontSize: 13,
          color: theme.colors.ink, textDecorationLine: 'underline' }}>Explore all categories →</AppText>
      </Pressable>
    </View>
    <FlatList horizontal data={categories} keyExtractor={category => category.id}
      directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      snapToAlignment="start" decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
      contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 8 }}
      renderItem={({ item }) => <CategoryCard category={item}
        offer={offers.find(offer => offer.targetType === 'CATEGORY' && offer.targetId === item.id)}
        style={{ width: cardWidth }} />} />
  </HomeSectionFrame>;
}
