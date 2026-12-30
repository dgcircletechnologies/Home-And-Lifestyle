import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../config/theme';
import { AppText } from './AppText';
import { useReducedMotion } from './StorefrontVisuals';

export function CategoryOfferBadge({ label, homeGrid, inline = false }: { label: string; homeGrid: boolean; inline?: boolean }) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(100);
  useEffect(() => {
    if (reducedMotion) {
      progress.stopAnimation();
      progress.setValue(0);
      return;
    }
    const sheen = Animated.loop(Animated.timing(progress, {
      toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true,
    }));
    sheen.start();
    return () => sheen.stop();
  }, [progress, reducedMotion]);
  const sheenX = progress.interpolate({ inputRange: [0, 1], outputRange: [-32, width + 32] });
  return <View pointerEvents="none" style={{ position: inline ? 'relative' : 'absolute',
    top: inline ? undefined : homeGrid ? 8 : 10, right: inline ? undefined : homeGrid ? 8 : 10,
    maxWidth: homeGrid ? '90%' : '82%', borderRadius: theme.radii.pill,
    shadowColor: '#25221F', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3,
    shadowRadius: 5, elevation: 5 }}>
    <LinearGradient colors={['#E5D6C4', '#D5BCA1', '#C6A989']} locations={[0, 0.55, 1]}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      onLayout={event => { const next = event.nativeEvent.layout.width; if (next !== width) setWidth(next); }}
      style={{ overflow: 'hidden', borderRadius: theme.radii.pill, borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)', paddingHorizontal: homeGrid ? 12 : 14,
        paddingVertical: homeGrid ? 4 : 5 }}>
      {!reducedMotion && <Animated.View style={{ position: 'absolute', top: -10, bottom: -10, left: 0,
        width: 20, backgroundColor: 'rgba(255,255,255,0.22)',
        transform: [{ translateX: sheenX }, { rotate: '20deg' }] }} />}
      <AppText variant="navLabel" numberOfLines={1} style={{ position: 'relative', color: '#25221F',
        fontFamily: theme.fonts.manropeBold, fontWeight: '700', fontSize: homeGrid ? 10 : 11,
        lineHeight: homeGrid ? 14 : 15, textTransform: 'uppercase', letterSpacing: 0.4,
        textShadowColor: 'rgba(37,34,31,0.28)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2,
        fontVariant: ['tabular-nums', 'lining-nums'] }}>{label}</AppText>
    </LinearGradient>
  </View>;
}
