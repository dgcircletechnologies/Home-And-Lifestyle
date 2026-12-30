import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  Linking,
  Platform,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import type { StoreStackParams } from '../navigation';
import type { HeroSlide } from '../types';
import { env } from '../config/env';
import { theme } from '../config/theme';
import { AppButton } from './AppButton';
import { AppText, FontAvailabilityContext } from './AppText';
import { EDITORIAL_EASE, HeroPaginationDot, KEN_BURNS_EASE, MAX_TITLE_WORDS } from './HomeHeroCarousel';
import { formatInr } from './PriceDisplay';
import { useReducedMotion } from './StorefrontVisuals';

const SLIDE_INTERVAL_MS = 5000;

function EditorialMediaPanel({
  slide,
  width,
  height,
  active,
  revealKey,
  reducedMotion,
}: {
  slide: HeroSlide;
  width: number;
  height: number;
  active: boolean;
  revealKey: string;
  reducedMotion: boolean;
}) {
  const bgScale = useRef(new Animated.Value(1)).current;
  const kenBurnsAnim = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    kenBurnsAnim.current?.stop();
    if (!active || reducedMotion) {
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
  }, [active, bgScale, reducedMotion, revealKey]);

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
        <Image
          source={{ uri: new URL(slide.mobileImageUrl || slide.imageUrl, env.webBaseUrl || env.apiBaseUrl).toString() }}
          resizeMode="cover"
          accessibilityLabel={slide.title}
          style={{ width, height }}
        />
      </Animated.View>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0.08)', 'rgba(0,0,0,0.48)', 'rgba(0,0,0,0.88)']}
        locations={[0, 0.5, 1]}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />
    </View>
  );
}

function EditorialCopyOverlay({
  slide,
  revealKey,
  width,
  reducedMotion,
  onPress,
}: {
  slide: HeroSlide;
  revealKey: string;
  width: number;
  reducedMotion: boolean;
  onPress: () => void;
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

  const wordOpacities = useRef(Array.from({ length: MAX_TITLE_WORDS }, () => new Animated.Value(0))).current;
  const wordYs = useRef(Array.from({ length: MAX_TITLE_WORDS }, () => new Animated.Value(28))).current;

  const words = useMemo(
    () => slide.title.trim().split(/\s+/).filter(Boolean).slice(0, MAX_TITLE_WORDS),
    [slide.title],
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
        <LinearGradient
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
            {slide.tag || 'THE HOME & LIFESTYLE EDIT'}
          </AppText>
        </LinearGradient>
      </Animated.View>

      <View
        accessibilityRole="header"
        accessibilityLabel={slide.title}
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

      {slide.description ? (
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
            {slide.description}
          </AppText>
        </Animated.View>
      ) : null}

      {slide.pricePaise !== null ? (
        <Animated.View style={{ opacity: priceOpacity, transform: [{ translateY: priceY }], marginTop: 8 }}>
          <AppText variant="price" style={{ color: theme.colors.creamText, fontFamily: theme.fonts.manropeBold, fontSize: 18, lineHeight: 22, marginBottom: 10 }}>
            {formatInr(slide.pricePaise)}
          </AppText>
        </Animated.View>
      ) : null}

      <Animated.View style={{ opacity: ctaOpacity, transform: [{ translateY: ctaY }], marginTop: slide.pricePaise === null ? 10 : 0 }}>
        <AppButton
          variant="hero"
          size="sm"
          style={{ shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 12, elevation: 5 }}
          textStyle={{ fontSize: 12 }}
          onPress={onPress}
        >
          {slide.ctaLabel} →
        </AppButton>
      </Animated.View>
    </View>
  );
}

export function EditorialHeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const { width, height: screenHeight } = useWindowDimensions();
  const height = Math.round(Math.min(387, Math.max(351, screenHeight * 0.44165)));
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const count = slides.length;
  const panels = count > 1 ? [slides[count - 1], ...slides, slides[0]] : slides;
  const list = useRef<FlatList<HeroSlide>>(null);
  const scrollFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [physicalIndex, setPhysicalIndex] = useState(count > 1 ? 1 : 0);
  const [touching, setTouching] = useState(false);
  const [moving, setMoving] = useState(false);
  const [cycle, setCycle] = useState(0);
  const remaining = useRef(SLIDE_INTERVAL_MS);
  const previousBeat = useRef('');
  const logicalIndex = count > 1 ? (physicalIndex - 1 + count) % count : 0;
  const activeSlide = slides[logicalIndex];
  const paused = touching || moving || reducedMotion || !focused;

  useEffect(() => {
    return () => {
      if (scrollFallbackRef.current) clearTimeout(scrollFallbackRef.current);
    };
  }, []);

  useEffect(() => {
    const start = count > 1 ? 1 : 0;
    setPhysicalIndex(start);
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
      setMoving(false);
      setCycle((value) => value + 1);
    },
    [count],
  );

  const goTo = useCallback(
    (target: number) => {
      if (!count) return;
      if (count === 1) {
        setCycle((value) => value + 1);
        return;
      }
      setMoving(true);
      list.current?.scrollToIndex({ index: target, animated: true });
      if (scrollFallbackRef.current) clearTimeout(scrollFallbackRef.current);
      scrollFallbackRef.current = setTimeout(() => {
        settleAt(target);
      }, 450);
    },
    [count, settleAt],
  );

  const beatKey = `${activeSlide?.id ?? 'empty'}:${cycle}`;
  useEffect(() => {
    if (previousBeat.current !== beatKey) {
      previousBeat.current = beatKey;
      remaining.current = SLIDE_INTERVAL_MS;
    }
    if (!activeSlide || paused || count <= 1) return;
    const started = Date.now();
    let fired = false;
    const timer = setTimeout(() => {
      fired = true;
      goTo(physicalIndex + 1);
    }, remaining.current);
    return () => {
      clearTimeout(timer);
      if (!fired && previousBeat.current === beatKey) {
        remaining.current = Math.max(0, remaining.current - (Date.now() - started));
      }
    };
  }, [activeSlide, beatKey, count, goTo, paused, physicalIndex]);

  const finishScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const target = Math.round(event.nativeEvent.contentOffset.x / width);
    settleAt(target);
  };

  const open = (href: string) => {
    const path = href.split('?')[0];
    const slug = path.split('/')[2];
    if (path.startsWith('/products/') && slug) navigation.navigate('ProductDetail', { slug });
    else if (path.startsWith('/categories/') && slug) navigation.navigate('CategoryProducts', { slug });
    else if (path.startsWith('/collections/') && slug) navigation.navigate('CollectionProducts', { slug });
    else if (path.startsWith('/blog/') && slug) navigation.navigate('BlogDetail', { slug });
    else if (path === '/categories') navigation.navigate('Categories');
    else if (path === '/blog') navigation.navigate('BlogList');
    else if (path === '/wishlist') navigation.navigate('Wishlist');
    else if (path === '/faq') navigation.navigate('FAQ');
    else if (path === '/cart' || path === '/bag') navigation.navigate('Main', { screen: 'Cart' });
    else if (path === '/about') navigation.navigate('About');
    else if (path === '/contact') navigation.navigate('Contact');
    else if (path === '/shipping-policy') navigation.navigate('PolicyViewer', { type: 'shipping' });
    else if (path === '/cancellation-and-returns') navigation.navigate('PolicyViewer', { type: 'returns' });
    else if (path === '/privacy-policy') navigation.navigate('PolicyViewer', { type: 'privacy' });
    else if (path === '/terms-and-conditions') navigation.navigate('PolicyViewer', { type: 'terms' });
    else if (path !== '/shop' && env.webBaseUrl) void Linking.openURL(new URL(href, env.webBaseUrl).toString());
    else navigation.navigate('Main', { screen: 'Shop' });
  };

  return (
    <View style={{ width, height, backgroundColor: theme.colors.backgroundAlt }} accessibilityLabel="Featured stories">
      <FlatList
        ref={list}
        data={panels}
        horizontal
        pagingEnabled
        directionalLockEnabled={true}
        nestedScrollEnabled={true}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        initialScrollIndex={count > 1 ? 1 : 0}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onScrollBeginDrag={() => setMoving(true)}
        onScrollEndDrag={() => setMoving(false)}
        onMomentumScrollBegin={() => setMoving(true)}
        onMomentumScrollEnd={finishScroll}
        renderItem={({ item, index }) => (
          <EditorialMediaPanel
            slide={item}
            width={width}
            height={height}
            active={index === physicalIndex}
            revealKey={`${logicalIndex}-${cycle}`}
            reducedMotion={reducedMotion}
          />
        )}
        extraData={{ physicalIndex, moving, reducedMotion, cycle }}
      />
      {activeSlide ? (
        <EditorialCopyOverlay
          slide={activeSlide}
          revealKey={`${activeSlide.id}-${logicalIndex}`}
          width={width}
          reducedMotion={reducedMotion}
          onPress={() => open(activeSlide.ctaHref)}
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
          {slides.map((item, index) => (
            <HeroPaginationDot
              key={item.id}
              active={index === logicalIndex}
              label={`Show ${item.title}, slide ${index + 1} of ${count}`}
              onPress={() => {
                if (index === logicalIndex) {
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
