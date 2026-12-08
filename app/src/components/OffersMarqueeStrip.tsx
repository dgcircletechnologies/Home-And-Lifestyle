import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Promotion } from '../types';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';
import { useReducedMotion } from './StorefrontVisuals';

function offerText(offer: Promotion) {
  const value = offer.discountType === 'FIXED'
    ? formatInr(Math.round(offer.discountValue * 100))
    : `${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(offer.discountValue)}%`;
  return `${value} off on ${offer.targetName}`;
}

function OffersBand({ offers }: { offers: Promotion[] }) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const translate = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.35)).current;
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    if (reducedMotion || !focused || !trackWidth) return;
    translate.setValue(0);
    const animation = Animated.loop(Animated.timing(translate, { toValue: -trackWidth,
      duration: Math.max(12000, trackWidth / 35 * 1000), easing: Easing.linear, useNativeDriver: true }));
    animation.start();
    return () => animation.stop();
  }, [focused, reducedMotion, trackWidth, translate]);

  useEffect(() => {
    if (reducedMotion || !focused) return;
    pulse.setValue(0.35);
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 750, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.35, duration: 750, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [focused, pulse, reducedMotion]);

  const chips = (duplicate: boolean) => <View style={{ flexDirection: 'row', gap: 9, paddingRight: 9, alignItems: 'center' }}
    onLayout={duplicate ? undefined : event => { const next = event.nativeEvent.layout.width;
      if (next !== trackWidth) setTrackWidth(next); }}>
    {offers.map(offer => <Pressable key={offer.id} accessibilityRole="link"
      accessibilityLabel={offerText(offer)} accessible={!duplicate}
      onPress={() => navigation.navigate(offer.targetType === 'PRODUCT' ? 'ProductDetail' : 'CategoryProducts',
        { slug: offer.targetSlug })}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11,
        paddingVertical: 8, borderRadius: theme.radii.pill,
        backgroundColor: pressed ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.12)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' })}>
      <AppText variant="navLabel" numberOfLines={1} style={{ color: theme.colors.white,
        fontFamily: theme.fonts.manropeMedium, fontVariant: ['tabular-nums'], fontSize: 12 }}>
        {offerText(offer)} →
      </AppText>
    </Pressable>)}
  </View>;

  return <LinearGradient colors={[theme.colors.accent, theme.colors.accentDark]}
    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
    style={{ minHeight: 58, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, overflow: 'hidden' }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginRight: 12, zIndex: 1 }}>
      <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.creamText,
        opacity: reducedMotion ? 1 : pulse }} />
      <AppText variant="eyebrow" style={{ color: theme.colors.white, fontSize: 11,
        lineHeight: 15, letterSpacing: 1, maxWidth: 105 }}>OFFERS LIVE NOW</AppText>
    </View>
    {reducedMotion ? <ScrollView horizontal showsHorizontalScrollIndicator={false}
      style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center' }}>{chips(false)}</ScrollView>
      : <View style={{ flex: 1, overflow: 'hidden' }}>
        <Animated.View style={{ flexDirection: 'row', alignSelf: 'flex-start', transform: [{ translateX: translate }] }}>
          {chips(false)}{chips(true)}
        </Animated.View>
      </View>}
  </LinearGradient>;
}

export type OffersMarqueeStripProps = { offers: Promotion[] };
export function OffersMarqueeStrip({ offers }: OffersMarqueeStripProps) {
  if (!offers.length) return null;
  return <OffersBand offers={offers} />;
}
