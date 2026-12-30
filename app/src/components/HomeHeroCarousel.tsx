import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Product } from '../types';
import { AppButton } from './AppButton';
import { AppText, FontAvailabilityContext } from './AppText';
import { PriceDisplay } from './PriceDisplay';
import { MutedStoreVideo, SplitEditorialTitle, StorefrontImage, productPrice, useReducedMotion } from './StorefrontVisuals';

const IMAGE_BEAT_MS = 2500;
const VIDEO_SLIDE_MS = 5000;
export const MAX_TITLE_WORDS = 18;
export const EDITORIAL_EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const KEN_BURNS_EASE = Easing.out(Easing.ease);

type HeroMediaPanelProps = {
  product: Product;
  width: number;
  height: number;
  active: boolean;
  revealKey: string;
  secondaryVisible: boolean;
  playVideo: boolean;
  videoActive: boolean;
  reducedMotion: boolean;
};

export function HeroPaginationDot({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  const anim = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: active ? 1 : 0,
      duration: 300,
      easing: EDITORIAL_EASE,
      useNativeDriver: false,
    }).start();
  }, [active, anim]);

  const dotWidth = anim.interpolate({ inputRange: [0, 1], outputRange: [6, 16] });
  const dotOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      hitSlop={12}
    >
      <Animated.View
        style={{
          width: dotWidth,
          height: 6,
          borderRadius: 3,
          borderWidth: 1,
          borderColor: theme.colors.creamText,
          backgroundColor: theme.colors.creamText,
          opacity: dotOpacity,
        }}
      />
    </Pressable>
  );
}

function HeroMediaPanel({
  product,
  width,
  height,
  active,
  revealKey,
  secondaryVisible,
  playVideo,
  videoActive,
  reducedMotion,
}: HeroMediaPanelProps) {
  const secondaryOpacity = useRef(new Animated.Value(0)).current;
  const bgScale = useRef(new Animated.Value(1)).current;
  const kenBurnsAnim = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    Animated.timing(secondaryOpacity, {
      toValue: secondaryVisible ? 1 : 0,
      duration: reducedMotion ? 0 : 650,
      useNativeDriver: true,
    }).start();
  }, [reducedMotion, secondaryOpacity, secondaryVisible]);

  useEffect(() => {
    kenBurnsAnim.current?.stop();
    const hasVideo = Boolean(playVideo && product.videoUrl?.trim());
    if (!active || hasVideo || reducedMotion) {
      bgScale.setValue(1);
      return;
    }
    bgScale.setValue(1.06);
    const anim = Animated.timing(bgScale, {
      toValue: 1,
      duration: 5500,
      easing: KEN_BURNS_EASE,
      useNativeDriver: true,
    });
    kenBurnsAnim.current = anim;
    anim.start();
    return () => anim.stop();
  }, [active, bgScale, playVideo, product.videoUrl, reducedMotion, revealKey]);

  const primary = product.primaryImage ?? product.image;

  return (
    <View
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      style={{ width, height, overflow: 'hidden', backgroundColor: theme.colors.backgroundAlt }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          transform: [{ scale: bgScale }],
        }}
      >
        <StorefrontImage image={primary} alt={product.name} style={{ flex: 1 }} />
        {!playVideo && product.secondaryImage?.url ? (
          <Animated.Image
            source={{ uri: product.secondaryImage.url }}
            resizeMode="cover"
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              width,
              height,
              opacity: secondaryOpacity,
            }}
          />
        ) : null}
      </Animated.View>
      {active && playVideo && product.videoUrl?.trim() ? (
        <MutedStoreVideo
          url={product.videoUrl.trim()}
          active={videoActive}
          style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
        />
      ) : null}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0.10)', 'rgba(0,0,0,0.28)', 'rgba(0,0,0,0.80)']}
        locations={[0, 0.45, 1]}
        style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0.26)', 'rgba(0,0,0,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
      />
    </View>
  );
}

function HeroCopyOverlay({
  product,
  revealKey,
  width,
  reducedMotion,
  onShop,
}: {
  product: Product;
  revealKey: string;
  width: number;
  reducedMotion: boolean;
  onShop: () => void;
}) {
  const fontsAvailable = useContext(FontAvailabilityContext);
  const revealAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const tagsOpacity = useRef(new Animated.Value(0)).current;
  const tagsY = useRef(new Animated.Value(16)).current;
  const descOpacity = useRef(new Animated.Value(0)).current;
  const descY = useRef(new Animated.Value(20)).current;
  const priceOpacity = useRef(new Animated.Value(0)).current;
  const priceY = useRef(new Animated.Value(18)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaY = useRef(new Animated.Value(16)).current;

  const wordOpacities = useRef(
    Array.from({ length: MAX_TITLE_WORDS }, () => new Animated.Value(0)),
  ).current;
  const wordYs = useRef(
    Array.from({ length: MAX_TITLE_WORDS }, () => new Animated.Value(28)),
  ).current;

  const words = useMemo(
    () => product.name.trim().split(/\s+/).filter(Boolean).slice(0, MAX_TITLE_WORDS),
    [product.name],
  );

  useEffect(() => {
    revealAnimRef.current?.stop();

    if (reducedMotion) {
      tagsOpacity.setValue(1);
      tagsY.setValue(0);
      descOpacity.setValue(1);
      descY.setValue(0);
      priceOpacity.setValue(1);
      priceY.setValue(0);
      ctaOpacity.setValue(1);
      ctaY.setValue(0);
      wordOpacities.forEach((v) => v.setValue(1));
      wordYs.forEach((v) => v.setValue(0));
      return;
    }

    // Explicitly reset all values to starting state before starting new sequence
    tagsOpacity.setValue(0);
    tagsY.setValue(16);
    descOpacity.setValue(0);
    descY.setValue(20);
    priceOpacity.setValue(0);
    priceY.setValue(18);
    ctaOpacity.setValue(0);
    ctaY.setValue(16);
    words.forEach((_, idx) => {
      wordOpacities[idx].setValue(0);
      wordYs[idx].setValue(28);
    });

    const wordAnims = words.flatMap((_, idx) => {
      const delay = 240 + Math.min(idx * 90, 540);
      return [
        Animated.timing(wordOpacities[idx], {
          toValue: 1,
          duration: 650,
          delay,
          easing: EDITORIAL_EASE,
          useNativeDriver: true,
        }),
        Animated.timing(wordYs[idx], {
          toValue: 0,
          duration: 650,
          delay,
          easing: EDITORIAL_EASE,
          useNativeDriver: true,
        }),
      ];
    });

    const anim = Animated.parallel([
      Animated.timing(tagsOpacity, { toValue: 1, duration: 550, delay: 120, easing: EDITORIAL_EASE, useNativeDriver: true }),
      Animated.timing(tagsY, { toValue: 0, duration: 550, delay: 120, easing: EDITORIAL_EASE, useNativeDriver: true }),
      ...wordAnims,
      Animated.timing(descOpacity, { toValue: 1, duration: 650, delay: 580, easing: EDITORIAL_EASE, useNativeDriver: true }),
      Animated.timing(descY, { toValue: 0, duration: 650, delay: 580, easing: EDITORIAL_EASE, useNativeDriver: true }),
      Animated.timing(priceOpacity, { toValue: 1, duration: 600, delay: 780, easing: EDITORIAL_EASE, useNativeDriver: true }),
      Animated.timing(priceY, { toValue: 0, duration: 600, delay: 780, easing: EDITORIAL_EASE, useNativeDriver: true }),
      Animated.timing(ctaOpacity, { toValue: 1, duration: 600, delay: 950, easing: EDITORIAL_EASE, useNativeDriver: true }),
      Animated.timing(ctaY, { toValue: 0, duration: 600, delay: 950, easing: EDITORIAL_EASE, useNativeDriver: true }),
    ]);

    revealAnimRef.current = anim;
    anim.start();
    return () => anim.stop();
  }, [
    ctaOpacity,
    ctaY,
    descOpacity,
    descY,
    priceOpacity,
    priceY,
    reducedMotion,
    revealKey,
    tagsOpacity,
    tagsY,
    wordOpacities,
    wordYs,
    words,
  ]);

  const titleSize = Math.min(30, Math.max(23, width * 0.064));
  const fallbackFont = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
  const uprightFont = fontsAvailable ? theme.fonts.cormorantBold : fallbackFont;
  const italicFont = fontsAvailable ? theme.fonts.cormorantBoldItalic : fallbackFont;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 18, right: 18, bottom: 38, alignItems: 'flex-start' }}
    >
      <Animated.View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 5,
          marginBottom: 8,
          opacity: tagsOpacity,
          transform: [{ translateY: tagsY }],
        }}
      >
        {(product.tags?.length ? product.tags.slice(0, 2) : ['NEW']).map((tag) => (
          <LinearGradient
            key={tag}
            colors={['#E8DBC9', '#DFCEB8', '#D5BCA1']}
            locations={[0, 0.55, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              minHeight: 20,
              paddingHorizontal: 9,
              paddingVertical: 3,
              borderRadius: theme.radii.pill,
            }}
          >
            <AppText
              variant="eyebrow"
              style={{ color: '#B91C1C', fontFamily: theme.fonts.manropeBold, fontSize: 9.5, lineHeight: 12, letterSpacing: 1 }}
            >
              {tag}
            </AppText>
          </LinearGradient>
        ))}
      </Animated.View>

      <View
        accessibilityRole="header"
        accessibilityLabel={product.name}
        style={{ flexDirection: 'row', flexWrap: 'wrap', maxWidth: 520 }}
      >
        {words.map((word, idx) => {
          const isLast = words.length > 1 && idx === words.length - 1;
          return (
            <View key={`${idx}-${word}`} style={{ overflow: 'hidden' }}>
              <Animated.View
                style={{
                  opacity: wordOpacities[idx],
                  transform: [{ translateY: wordYs[idx] }],
                }}
              >
                <Text
                  style={{
                    color: theme.colors.white,
                    fontSize: titleSize,
                    lineHeight: titleSize * 1.12,
                    fontFamily: isLast ? italicFont : uprightFont,
                    fontStyle: isLast && !fontsAvailable ? 'italic' : 'normal',
                  }}
                >
                  {word}
                  {idx < words.length - 1 ? ' ' : ''}
                </Text>
              </Animated.View>
            </View>
          );
        })}
      </View>

      <Animated.View style={{ opacity: descOpacity, transform: [{ translateY: descY }] }}>
        <AppText
          variant="bodyMedium"
          numberOfLines={2}
          style={{
            color: 'rgba(255,255,255,0.92)',
            fontSize: 12,
            lineHeight: 15,
            marginTop: 5,
            marginBottom: 0,
            maxWidth: 500,
          }}
        >
          {product.description}
        </AppText>
      </Animated.View>

      <Animated.View style={{ opacity: priceOpacity, transform: [{ translateY: priceY }], marginTop: 8 }}>
        <PriceDisplay {...productPrice(product)} color="hero" compact style={{ marginBottom: 10 }} />
      </Animated.View>

      <Animated.View style={{ opacity: ctaOpacity, transform: [{ translateY: ctaY }] }}>
        <AppButton
          variant="hero"
          size="sm"
          style={{ shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 12, elevation: 5 }}
          onPress={onShop}
          accessibilityLabel={`Shop ${product.name}`}
        >
          Shop Now →
        </AppButton>
      </Animated.View>
    </View>
  );
}

export type HomeHeroCarouselProps = { heroProducts: Product[] };

export function HomeHeroCarousel({ heroProducts }: HomeHeroCarouselProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const { width, height: screenHeight } = useWindowDimensions();
  const heroHeight = Math.round(Math.min(387, Math.max(351, screenHeight * 0.44165)));
  const slides = useMemo(() => {
    const pictured = heroProducts.filter((product) => (product.primaryImage ?? product.image)?.url);
    const curated = pictured.filter((product) => product.showInHeroCarousel);
    return curated.length ? curated : pictured;
  }, [heroProducts]);
  const count = slides.length;
  const panels = count > 1 ? [slides[count - 1], ...slides, slides[0]] : slides;
  const list = useRef<FlatList<Product>>(null);
  const scrollFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  useEffect(() => {
    if (reducedMotion) setSecondary(false);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (scrollFallbackRef.current) clearTimeout(scrollFallbackRef.current);
    };
  }, []);

  useEffect(() => {
    const start = count > 1 ? 1 : 0;
    setPhysicalIndex(start);
    setSecondary(false);
    setCycle((value) => value + 1);
    list.current?.scrollToIndex({ index: start, animated: false });
  }, [count, slides]);

  const settleAt = useCallback(
    (rawTarget: number) => {
      if (scrollFallbackRef.current) {
        clearTimeout(scrollFallbackRef.current);
        scrollFallbackRef.current = null;
      }
      let target = rawTarget;
      if (count > 1 && (target === 0 || target === count + 1)) {
        target = target === 0 ? count : 1;
        list.current?.scrollToIndex({ index: target, animated: false });
      }
      setPhysicalIndex(target);
      setSecondary(false);
      setMoving(false);
      setCycle((value) => value + 1);
    },
    [count],
  );

  const goTo = useCallback(
    (target: number) => {
      if (!count) return;
      if (count === 1) {
        setSecondary(false);
        setCycle((value) => value + 1);
        return;
      }
      setMoving(true);
      list.current?.scrollToIndex({ index: target, animated: true });
      if (scrollFallbackRef.current) clearTimeout(scrollFallbackRef.current);
      // Fallback in case scrollToIndex does not emit onMomentumScrollEnd on some devices
      scrollFallbackRef.current = setTimeout(() => {
        settleAt(target);
      }, 450);
    },
    [count, settleAt],
  );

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
    const timer = setTimeout(() => {
      fired = true;
      onBeat();
    }, remaining.current);
    return () => {
      clearTimeout(timer);
      if (!fired && previousBeat.current === beatKey) {
        remaining.current = Math.max(0, remaining.current - (Date.now() - started));
      }
    };
  }, [beatKey, count, current, duration, onBeat, paused]);

  const finishScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const target = Math.round(event.nativeEvent.contentOffset.x / width);
    settleAt(target);
  };

  if (!count) {
    return (
      <View
        style={{
          height: heroHeight,
          backgroundColor: theme.colors.backgroundAlt,
          justifyContent: 'flex-end',
          padding: 24,
        }}
      >
        <AppText variant="eyebrow">THE HOME &amp; LIFESTYLE EDIT</AppText>
        <SplitEditorialTitle
          title="A little more you in every room."
          color={theme.colors.ink}
          weight="bold"
          size={26}
          style={{ marginVertical: 12 }}
        />
        <AppText variant="body">Color, character, and useful details for the spaces you make your own.</AppText>
        <AppButton
          variant="primary"
          style={{ alignSelf: 'flex-start', marginTop: 18 }}
          onPress={() => navigation.navigate('Main', { screen: 'Shop' })}
        >
          Shop Now →
        </AppButton>
      </View>
    );
  }

  return (
    <View
      style={{ height: heroHeight, width, borderBottomWidth: 0, backgroundColor: theme.colors.backgroundAlt }}
      accessibilityLabel="Featured products"
    >
      <FlatList
        ref={list}
        data={panels}
        horizontal
        pagingEnabled
        directionalLockEnabled={true}
        nestedScrollEnabled={true}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(product, index) => `${product.id}-${index}`}
        initialScrollIndex={count > 1 ? 1 : 0}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onScrollBeginDrag={() => setMoving(true)}
        onScrollEndDrag={() => setMoving(false)}
        onMomentumScrollBegin={() => setMoving(true)}
        onMomentumScrollEnd={finishScroll}
        renderItem={({ item, index }) => (
          <HeroMediaPanel
            product={item}
            width={width}
            height={heroHeight}
            active={index === physicalIndex}
            revealKey={`${logicalIndex}-${cycle}`}
            secondaryVisible={index === physicalIndex && secondary}
            playVideo={!reducedMotion && index === physicalIndex}
            videoActive={!paused}
            reducedMotion={reducedMotion}
          />
        )}
        extraData={{ physicalIndex, secondary, moving, reducedMotion, cycle }}
      />
      {current ? (
        <HeroCopyOverlay
          product={current}
          revealKey={`${current.id}-${logicalIndex}`}
          width={width}
          reducedMotion={reducedMotion}
          onShop={() => navigation.navigate('ProductDetail', { slug: current.slug })}
        />
      ) : null}
      {count > 1 ? (
        <View
          style={{
            position: 'absolute',
            bottom: 10,
            left: 0,
            right: 0,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
          }}
        >
          {slides.map((product, index) => (
            <HeroPaginationDot
              key={product.id}
              active={index === logicalIndex}
              label={`Show ${product.name}, slide ${index + 1} of ${count}`}
              onPress={() => {
                if (index === logicalIndex) {
                  setSecondary(false);
                  setCycle((value) => value + 1);
                } else {
                  goTo(index + 1);
                }
              }}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
