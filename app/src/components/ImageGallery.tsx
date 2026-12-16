import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Play } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { StoreImage } from '../types';
import { MutedStoreVideo, StorefrontImage } from './StorefrontVisuals';

type GalleryItem = { key: string; kind: 'image' | 'video'; image: StoreImage | null; url?: string };
export type ImageGalleryProps = { productName: string; primaryImage?: StoreImage | null;
  secondaryImage?: StoreImage | null; videoUrl?: string | null; overlay?: React.ReactNode };

export function ImageGallery({ productName, primaryImage, secondaryImage, videoUrl, overlay }: ImageGalleryProps) {
  const { width } = useWindowDimensions();
  const [active, setActive] = useState(0);
  const list = useRef<FlatList<GalleryItem>>(null);
  const items = useMemo(() => {
    const media: GalleryItem[] = [];
    if (primaryImage?.url) media.push({ key: `primary:${primaryImage.url}`, kind: 'image', image: primaryImage });
    if (secondaryImage?.url && secondaryImage.url !== primaryImage?.url)
      media.push({ key: `secondary:${secondaryImage.url}`, kind: 'image', image: secondaryImage });
    if (videoUrl?.trim()) media.push({ key: `video:${videoUrl}`, kind: 'video', image: primaryImage ?? null, url: videoUrl.trim() });
    if (!media.length) media.push({ key: 'missing', kind: 'image', image: null });
    return media;
  }, [primaryImage?.url, secondaryImage?.url, videoUrl]);
  useEffect(() => { setActive(0); list.current?.scrollToOffset({ offset: 0, animated: false }); }, [items]);
  const select = (index: number) => { setActive(index); list.current?.scrollToIndex({ index, animated: true }); };
  const settled = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setActive(Math.max(0, Math.min(items.length - 1, Math.round(event.nativeEvent.contentOffset.x / width))));
  return <View accessibilityLabel={`${productName} gallery`}>
    <View style={{ position: 'relative' }}><FlatList ref={list} horizontal pagingEnabled data={items} keyExtractor={item => item.key}
      directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false} onMomentumScrollEnd={settled}
      getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      renderItem={({ item, index }) => <View style={{ width, height: Math.min(width, 520),
        backgroundColor: theme.colors.backgroundAlt }}>
        <StorefrontImage image={item.image} alt={productName} style={{ flex: 1 }} />
        {item.kind === 'video' && item.url ? <MutedStoreVideo url={item.url} active={active === index}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} /> : null}
      </View>} />
      {overlay && items[active]?.kind === 'image' ? <View style={{ position: 'absolute', bottom: 12, right: 12, zIndex: 10 }}>{overlay}</View> : null}</View>
    {items.length > 1 ? <ScrollView horizontal directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      accessibilityLabel="Product media thumbnails" contentContainerStyle={{ gap: 9, paddingHorizontal: 16,
        paddingTop: 10, paddingBottom: 10 }}>
      {items.map((item, index) => <Pressable key={item.key} accessibilityRole="button"
        accessibilityState={{ selected: index === active }}
        accessibilityLabel={item.kind === 'video' ? 'Show product video' : `Show image ${index + 1}`}
        onPress={() => select(index)} style={{ width: 58, height: 58, borderWidth: 2,
          borderColor: index === active ? theme.colors.accent : theme.colors.borderStrong,
          borderRadius: theme.radii.sm, overflow: 'hidden' }}>
        <StorefrontImage image={item.image} alt="" style={{ flex: 1 }} />
        {item.kind === 'video' ? <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
          alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(43,37,32,0.26)' }}>
          <Play color={theme.colors.white} size={20} weight="fill" />
        </View> : null}
      </Pressable>)}
    </ScrollView> : null}
  </View>;
}
