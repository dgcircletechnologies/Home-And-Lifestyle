import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Product } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { PriceDisplay } from './PriceDisplay';
import { MutedStoreVideo, SplitEditorialTitle, StorefrontImage, productPrice, useReducedMotion } from './StorefrontVisuals';

const IMAGE_BEAT_MS = 2500;
const VIDEO_SLIDE_MS = 5000;

type HeroPanelProps = {
  product: Product;
  width: number;
  height: number;
  active: boolean;
  secondaryVisible: boolean;
  playVideo: boolean;
  videoActive: boolean;
  reducedMotion: boolean;
  onShop: () => void;
};

function HeroPanel({ product, width, height, active, secondaryVisible, playVideo, videoActive, reducedMotion, onShop }: HeroPanelProps) {
  const secondaryOpacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(secondaryOpacity, { toValue: secondaryVisible ? 1 : 0,
      duration: reducedMotion ? 0 : 650, useNativeDriver: true }).start();
  }, [reducedMotion, secondaryOpacity, secondaryVisible]);
  const primary = product.primaryImage ?? product.image;
  return <View accessibilityElementsHidden={!active} importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
    style={{ width, height, overflow: 'hidden', backgroundColor: theme.colors.backgroundAlt }}>
    <StorefrontImage image={primary} alt={product.name} style={{ flex: 1 }} />
    {active && playVideo && product.videoUrl?.trim() ? <MutedStoreVideo url={product.videoUrl.trim()} active={videoActive}
      style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} /> : null}
    {!playVideo && product.secondaryImage?.url ? <Animated.Image source={{ uri: product.secondaryImage.url }}
      resizeMode="cover" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0,
        width, height, opacity: secondaryOpacity }} /> : null}
    <LinearGradient pointerEvents="none"
      colors={['rgba(0,0,0,0.10)', 'rgba(0,0,0,0.28)', 'rgba(0,0,0,0.80)']}
      locations={[0, 0.45, 1]} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
    <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.26)', 'rgba(0,0,0,0)']}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
    <View style={{ position: 'absolute', left: 22, right: 22, bottom: 54, alignItems: 'flex-start' }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 9 }}>
        {(product.tags?.length ? product.tags.slice(0, 2) : ['NEW']).map(tag =>
          <View key={tag} style={{ minHeight: 24, paddingHorizontal: 10, paddingVertical: 5,
            borderRadius: theme.radii.pill, backgroundColor: theme.colors.ink,
            borderWidth: 1, borderColor: 'rgba(250,246,240,0.18)' }}>
            <AppText variant="eyebrow" style={{ color: theme.colors.creamText, fontSize: 10, lineHeight: 13,
              letterSpacing: 1 }}>{tag}</AppText>
          </View>)}
      </View>
      <SplitEditorialTitle title={product.name} size={Math.min(42, Math.max(32, width * 0.095))}
        weight="bold" style={{ maxWidth: 520 }} />
      <AppText variant="bodyMedium" numberOfLines={2} style={{ color: 'rgba(255,255,255,0.92)',
        fontSize: 14, lineHeight: 19, marginTop: 8, marginBottom: 10, maxWidth: 500 }}>{product.description}</AppText>
      <PriceDisplay {...productPrice(product)} color="hero" style={{ marginBottom: 14 }} />
      <AppButton variant="accent" size="md" onPress={onShop} accessibilityLabel={`Shop ${product.name}`}>
        Shop Now →
      </AppButton>
    </View>
  </View>;
}

export type HomeHeroCarouselProps = { heroProducts: Product[] };

export function HomeHeroCarousel({ heroProducts }: HomeHeroCarouselProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const { width, height: screenHeight } = useWindowDimensions();
  const heroHeight = Math.min(680, Math.max(420, screenHeight * 0.74));
  const slides = useMemo(() => {
    const pictured = heroProducts.filter(product => (product.primaryImage ?? product.image)?.url);
    const curated = pictured.filter(product => product.showInHeroCarousel);
    return curated.length ? curated : pictured;
  }, [heroProducts]);
  const count = slides.length;
  const panels = count > 1 ? [slides[count - 1], ...slides, slides[0]] : slides;
  const list = useRef<FlatList<Product>>(null);
  const [physicalIndex, setPhysicalIndex] = useState(count > 1 ? 1 : 0);
  const [secondary, setSecondary] = useState(false);
  const [touching, setTouching] = useState(false);
  const [moving, setMoving] = useState(false);
  const [cycle, setCycle] = useState(0);
  const remaining = useRef(IMAGE_BEAT_MS);
  const previousBeat = useRef('');
  const logicalIndex = count > 1 ? (physicalIndex - 1 + count) % count : 0;
  const current = slides[logicalIndex];
  const paused = touching || moving || reducedMotion || !focused;

  useEffect(() => { if (reducedMotion) setSecondary(false); }, [reducedMotion]);

  useEffect(() => {
    const start = count > 1 ? 1 : 0;
    setPhysicalIndex(start);
    setSecondary(false);
    setCycle(value => value + 1);
    list.current?.scrollToIndex({ index: start, animated: false });
  }, [count, slides]);

  const goTo = useCallback((target: number) => {
    if (!count) return;
    if (count === 1) {
      setSecondary(false);
      setCycle(value => value + 1);
      return;
    }
    setMoving(true);
    list.current?.scrollToIndex({ index: target, animated: true });
  }, [count]);

  const onBeat = useCallback(() => {
    if (!current) return;
    if (!current.videoUrl?.trim() && !secondary && current.secondaryImage?.url) {
      setSecondary(true);
      return;
    }
    goTo(physicalIndex + 1);
  }, [current, goTo, physicalIndex, secondary]);

  const beatKey = `${current?.id ?? 'empty'}:${secondary}:${cycle}`;
  const duration = current?.videoUrl?.trim() ? VIDEO_SLIDE_MS : IMAGE_BEAT_MS;
  useEffect(() => {
    if (previousBeat.current !== beatKey) {
      previousBeat.current = beatKey;
      remaining.current = duration;
    }
    if (!current || paused || (count === 1 && !current.videoUrl?.trim() && !current.secondaryImage?.url)) return;
    const started = Date.now();
    let fired = false;
    const timer = setTimeout(() => { fired = true; onBeat(); }, remaining.current);
    return () => {
      clearTimeout(timer);
      if (!fired && previousBeat.current === beatKey) remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [beatKey, count, current, duration, onBeat, paused]);

  const finishScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    let target = Math.round(event.nativeEvent.contentOffset.x / width);
    if (count > 1 && (target === 0 || target === count + 1)) {
      target = target === 0 ? count : 1;
      list.current?.scrollToIndex({ index: target, animated: false });
    }
    setPhysicalIndex(target);
    setSecondary(false);
    setMoving(false);
    setCycle(value => value + 1);
  };

  if (!count) return <View style={{ height: heroHeight, backgroundColor: theme.colors.backgroundAlt,
    justifyContent: 'flex-end', padding: 24 }}>
    <AppText variant="eyebrow">THE HOME &amp; LIFESTYLE EDIT</AppText>
    <SplitEditorialTitle title="A little more you in every room." color={theme.colors.ink} weight="bold"
      size={40} style={{ marginVertical: 12 }} />
    <AppText variant="body">Color, character, and useful details for the spaces you make your own.</AppText>
    <AppButton variant="accent" style={{ alignSelf: 'flex-start', marginTop: 18 }}
      onPress={() => navigation.navigate('Main', { screen: 'Shop' })}>Shop Now →</AppButton>
  </View>;

  return <View style={{ height: heroHeight, width, backgroundColor: theme.colors.backgroundAlt }}
    accessibilityLabel="Featured products">
    <FlatList ref={list} data={panels} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
      keyExtractor={(product, index) => `${product.id}-${index}`}
      initialScrollIndex={count > 1 ? 1 : 0}
      getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      onTouchStart={() => setTouching(true)} onTouchEnd={() => setTouching(false)}
      onScrollBeginDrag={() => setMoving(true)} onScrollEndDrag={() => setMoving(false)}
      onMomentumScrollBegin={() => setMoving(true)} onMomentumScrollEnd={finishScroll}
      renderItem={({ item, index }) => <HeroPanel product={item} width={width} height={heroHeight}
        active={index === physicalIndex} secondaryVisible={index === physicalIndex && secondary}
        playVideo={!reducedMotion && index === physicalIndex}
        videoActive={!paused}
        reducedMotion={reducedMotion}
        onShop={() => navigation.navigate('ProductDetail', { slug: item.slug })} />}
      extraData={{ physicalIndex, secondary, moving, reducedMotion }} />
    {count > 1 ? <View style={{ position: 'absolute', bottom: 16, left: 0, right: 0,
      alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
      {slides.map((product, index) => <Pressable key={product.id} accessibilityRole="button"
        accessibilityLabel={`Show ${product.name}, slide ${index + 1} of ${count}`}
        accessibilityState={{ selected: index === logicalIndex }}
        onPress={() => { if (index === logicalIndex) { setSecondary(false); setCycle(value => value + 1); }
          else goTo(index + 1); }}
        hitSlop={12} style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1,
          borderColor: theme.colors.creamText, backgroundColor: index === logicalIndex
            ? theme.colors.creamText : 'rgba(250,246,240,0.42)' }} />)}
    </View> : null}
  </View>;
}
