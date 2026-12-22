import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import { Sparkle, Tag } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import type { Promotion } from '../types';
import { AppText } from './AppText';
import { EditorialSectionHeading } from './HomeSectionLayout';
import { formatInr } from './PriceDisplay';
import { useReducedMotion } from './StorefrontVisuals';

function offerText(offer: Promotion) {
  const value = offer.discountType === 'FIXED'
    ? formatInr(Math.round(offer.discountValue * 100))
    : `${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(offer.discountValue)}%`;
  return `${value} off on ${offer.targetName}`;
}

function OfferIcon({ offer }: { offer: Promotion }) {
  return offer.discountType === 'PERCENTAGE'
    ? <Sparkle size={18} weight="regular" color={theme.colors.ink} />
    : <Tag size={18} weight="regular" color={theme.colors.ink} />;
}

function OffersBand({ offers }: { offers: Promotion[] }) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const translate = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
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
    pulse.setValue(0);
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 750, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 750, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [focused, pulse, reducedMotion]);

  const dotScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.25] });
  const dotOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] });

  const chips = (duplicate: boolean) => <View style={{ flexDirection: 'row', gap: 32, paddingRight: 32, alignItems: 'center' }}
    onLayout={duplicate ? undefined : event => { const next = event.nativeEvent.layout.width;
      if (next !== trackWidth) setTrackWidth(next); }}>
    {offers.map(offer => <Pressable key={offer.id} accessibilityRole="link"
      accessibilityLabel={offerText(offer)} accessible={!duplicate}
      onPress={() => navigation.navigate(offer.targetType === 'PRODUCT' ? 'ProductDetail' : 'CategoryProducts',
        { slug: offer.targetSlug })}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4,
        opacity: pressed ? 0.72 : 1 })}>
      <OfferIcon offer={offer} />
      <AppText variant="navLabel" numberOfLines={1} style={{ color: theme.colors.charcoal,
        fontFamily: theme.fonts.manropeMedium, fontVariant: ['tabular-nums', 'lining-nums'], fontSize: 15, lineHeight: 20 }}>
        {offerText(offer)}
      </AppText>
    </Pressable>)}
  </View>;

  return <View style={{ flexDirection: 'column', marginTop: -StyleSheet.hairlineWidth, paddingVertical: 13, gap: 8, overflow: 'hidden',
    borderTopWidth: 0, borderBottomWidth: 0, backgroundColor: theme.colors.sand }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 }}>
      <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.ink,
        opacity: reducedMotion ? 1 : dotOpacity,
        transform: [{ scale: reducedMotion ? 1 : dotScale }] }} />
      <EditorialSectionHeading lead="Offers Live" emphasis="Now"
        style={{ color: theme.colors.ink, fontSize: 18, lineHeight: 22 }} />
    </View>
    {reducedMotion ? <ScrollView horizontal directionalLockEnabled={true} nestedScrollEnabled={true} scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false} style={{ width: '100%' }} contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 14 }}>{chips(false)}</ScrollView>
      : <View pointerEvents="box-none" style={{ width: '100%', overflow: 'hidden' }}>
        <Animated.View pointerEvents="box-none" style={{ flexDirection: 'row', alignSelf: 'flex-start', transform: [{ translateX: translate }] }}>
          {chips(false)}{chips(true)}
        </Animated.View>
      </View>}
  </View>;
}

export type OffersMarqueeStripProps = { offers: Promotion[] };
export function OffersMarqueeStrip({ offers }: OffersMarqueeStripProps) {
  if (!offers.length) return null;
  return <OffersBand offers={offers} />;
}
