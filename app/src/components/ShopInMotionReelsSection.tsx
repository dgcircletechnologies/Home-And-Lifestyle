import React, { useRef, useState } from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { StoreStackParams } from '../navigation';
import type { Product } from '../types';
import { HomeSectionFrame, HomeSectionHeader } from './HomeSectionLayout';
import { ReelVideoCard } from './ReelVideoCard';

export type ShopInMotionReelsSectionProps = { products: Product[] };

export function ShopInMotionReelsSection({ products }: ShopInMotionReelsSectionProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { width } = useWindowDimensions();
  const [activeId, setActiveId] = useState<string | null>(null);
  const viewability = useRef({ itemVisiblePercentThreshold: 65 });
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: { item: Product }[] }) => {
    setActiveId(viewableItems[0]?.item.id ?? null);
  });
  if (!products.length) return null;
  return <HomeSectionFrame alternate>
    <HomeSectionHeader eyebrow="SEE IT IN YOUR SPACE" lead="Shop in" emphasis="motion"
      action="Shop All" onAction={() => navigation.navigate('Main', { screen: 'Shop' })} />
    <FlatList horizontal data={products} keyExtractor={product => product.id}
      directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false} onViewableItemsChanged={onViewableItemsChanged.current}
      viewabilityConfig={viewability.current} extraData={activeId}
      ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
      contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 12 }}
      renderItem={({ item }) => <ReelVideoCard product={item} active={item.id === activeId}
        style={{ width: (width - 44) / 1.5 }} />} />
  </HomeSectionFrame>;
}
