import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { theme } from '../config/theme';
import type { Promotion } from '../types';
import { AppText } from './AppText';
import { useReducedMotion } from './StorefrontVisuals';

const SEAL_PATH = 'M30.4 5.6 Q32.0 3.0 33.6 5.6 Q35.1 8.2 37.3 6.1 Q39.5 4.0 40.3 6.9 Q41.2 9.8 43.8 8.4 Q46.5 6.9 46.6 9.9 Q46.6 13.0 49.6 12.2 Q52.5 11.5 51.8 14.4 Q51.0 17.4 54.1 17.4 Q57.1 17.5 55.6 20.2 Q54.2 22.8 57.1 23.7 Q60.0 24.5 57.9 26.7 Q55.8 28.9 58.4 30.4 Q61.0 32.0 58.4 33.6 Q55.8 35.1 57.9 37.3 Q60.0 39.5 57.1 40.3 Q54.2 41.2 55.6 43.8 Q57.1 46.5 54.1 46.6 Q51.0 46.6 51.8 49.6 Q52.5 52.5 49.6 51.8 Q46.6 51.0 46.6 54.1 Q46.5 57.1 43.8 55.6 Q41.2 54.2 40.3 57.1 Q39.5 60.0 37.3 57.9 Q35.1 55.8 33.6 58.4 Q32.0 61.0 30.4 58.4 Q28.9 55.8 26.7 57.9 Q24.5 60.0 23.7 57.1 Q22.8 54.2 20.2 55.6 Q17.5 57.1 17.4 54.1 Q17.4 51.0 14.4 51.8 Q11.5 52.5 12.2 49.6 Q13.0 46.6 9.9 46.6 Q6.9 46.5 8.4 43.8 Q9.8 41.2 6.9 40.3 Q4.0 39.5 6.1 37.3 Q8.2 35.1 5.6 33.6 Q3.0 32.0 5.6 30.4 Q8.2 28.9 6.1 26.7 Q4.0 24.5 6.9 23.7 Q9.8 22.8 8.4 20.2 Q6.9 17.5 9.9 17.4 Q13.0 17.4 12.2 14.4 Q11.5 11.5 14.4 12.2 Q17.4 13.0 17.4 9.9 Q17.5 6.9 20.2 8.4 Q22.8 9.8 23.7 6.9 Q24.5 4.0 26.7 6.1 Q28.9 8.2 30.4 5.6 Z';
const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export function CategoryOfferSunburst({ offer }: { offer: Promotion }) {
  const { width } = useWindowDimensions();
  const size = width >= 1024 ? 64 : width >= 768 ? 56 : 48;
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reducedMotion) {
      scale.stopAnimation();
      scale.setValue(1);
      return;
    }
    const pulse = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.12, duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    pulse.start();
    return () => pulse.stop();
  }, [reducedMotion, scale]);

  const amount = offer.discountType === 'PERCENTAGE'
    ? `${percent.format(offer.discountValue)}%`
    : `₹${whole.format(Math.round(offer.discountValue))}`;
  return <View accessible accessibilityLabel={`${amount} OFF`} style={{ width: size, height: size, flexShrink: 0, alignItems: 'center', justifyContent: 'center', overflow: 'visible',
    transform: [{ rotate: '-6deg' }], shadowColor: '#703126', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 }}>
    <Animated.View style={{ width: size, height: size, transform: [{ scale }] }}>
      <Svg width={size} height={size} viewBox="0 0 64 64" style={StyleSheet.absoluteFill}>
        <Path d={SEAL_PATH} fill={theme.colors.terracottaPromo} />
      </Svg>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <AppText style={{ fontFamily: theme.fonts.manropeBold, fontSize: size === 64 ? 13 : size === 56 ? 12 : 11, lineHeight: size === 64 ? 14 : size === 56 ? 13 : 12,
          color: theme.colors.promoCream, textAlign: 'center', fontVariant: ['tabular-nums', 'lining-nums'], includeFontPadding: false }}>{amount}</AppText>
        <AppText style={{ fontFamily: theme.fonts.manropeBold, fontSize: size === 64 ? 11 : size === 56 ? 10 : 9, lineHeight: size === 64 ? 12 : size === 56 ? 11 : 10,
          letterSpacing: 0.5, color: theme.colors.promoCream, textAlign: 'center', includeFontPadding: false }}>OFF</AppText>
      </View>
    </Animated.View>
  </View>;
}
