import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { theme } from '../config/theme';
import type { StoreImage } from '../types';
import { AppText } from './AppText';
import { MutedStoreVideo, StorefrontImage, useReducedMotion } from './StorefrontVisuals';

type GalleryItem = { key: string; kind: 'image' | 'video'; image: StoreImage | null; url?: string };
export type ImageGalleryProps = {
  productName: string;
  primaryImage?: StoreImage | null;
  secondaryImage?: StoreImage | null;
  videoUrl?: string | null;
  resetKey?: string | null;
  overlay?: React.ReactNode;
};

export function ImageGallery({ productName, primaryImage, secondaryImage, videoUrl, resetKey, overlay }: ImageGalleryProps) {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const list = useRef<FlatList<GalleryItem>>(null);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const items = useMemo(() => {
    const media: GalleryItem[] = [];
    if (primaryImage?.url) media.push({ key: `primary:${primaryImage.url}`, kind: 'image', image: primaryImage });
    if (secondaryImage?.url && secondaryImage.url !== primaryImage?.url)
      media.push({ key: `secondary:${secondaryImage.url}`, kind: 'image', image: secondaryImage });
    if (videoUrl?.trim()) media.push({ key: `video:${videoUrl}`, kind: 'video', image: primaryImage ?? null, url: videoUrl.trim() });
    if (!media.length) media.push({ key: 'missing', kind: 'image', image: null });
    return media;
  }, [primaryImage?.url, secondaryImage?.url, videoUrl]);

  useEffect(() => {
    setActive(0);
    setPaused(false);
    if (resumeTimer.current) { clearTimeout(resumeTimer.current); resumeTimer.current = null; }
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [items, resetKey]);

  useEffect(() => {
    if (items.length <= 1 || paused || reducedMotion) return;
    const id = setInterval(() => {
      setActive(current => {
        const next = (current + 1) % items.length;
        list.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3500);
    return () => clearInterval(id);
  }, [items.length, paused, reducedMotion]);

  useEffect(() => () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  }, []);

  const pauseAuto = () => {
    setPaused(true);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  };
  const scheduleResume = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), 4000);
  };
  const settled = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActive(Math.max(0, Math.min(items.length - 1, Math.round(event.nativeEvent.contentOffset.x / width))));
    scheduleResume();
  };

  return (
    <View accessibilityLabel={`${productName} gallery`} style={{ position: 'relative' }}>
      <FlatList
        ref={list}
        horizontal
        pagingEnabled
        data={items}
        keyExtractor={item => item.key}
        directionalLockEnabled={true}
        nestedScrollEnabled={true}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        onTouchStart={pauseAuto}
        onScrollBeginDrag={pauseAuto}
        onMomentumScrollEnd={settled}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        renderItem={({ item, index }) => (
          <View style={{ width, height: Math.round(Math.min(width * 0.72, height * 0.44, 380)), backgroundColor: theme.colors.warmIvory }}>
            <StorefrontImage image={item.image} alt={productName} resizeMode="contain" style={{ flex: 1, backgroundColor: theme.colors.warmIvory }} />
            {item.kind === 'video' && item.url ? (
              <MutedStoreVideo
                url={item.url}
                active={active === index}
                style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
              />
            ) : null}
          </View>
        )}
      />
      {items.length > 1 ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 14,
            bottom: 14,
            zIndex: 10,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: theme.radii.pill,
            backgroundColor: 'rgba(36, 34, 31, 0.73)',
          }}
        >
          <AppText variant="navLabel" style={{ color: '#FFFFFF', fontSize: 11, lineHeight: 13, fontWeight: '700' }}>
            {active + 1} / {items.length}
          </AppText>
        </View>
      ) : null}
      {overlay && items[active]?.kind === 'image' ? (
        <View style={{ position: 'absolute', top: 14, right: 14, zIndex: 10 }}>{overlay}</View>
      ) : null}
    </View>
  );
}
