import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, type GestureResponderEvent } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useWishlist } from '../state/WishlistContext';
import { useReducedMotion } from './StorefrontVisuals';

const heartPath = 'M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z';

export function WishlistHeart({ productId, name, size = 18 }: { productId: string; name: string; size?: number }) {
  const wishlist = useWishlist();
  const saved = wishlist.has(productId);
  const scale = useRef(new Animated.Value(1)).current;
  const reduced = useReducedMotion();
  const press = (event: GestureResponderEvent) => {
    event.stopPropagation();
    if (!reduced) Animated.sequence([
      Animated.timing(scale, { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    void wishlist.toggle(productId).catch(() => undefined);
  };
  useEffect(() => () => scale.stopAnimation(), [scale]);
  return <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remove' : 'Save'} ${name} ${saved ? 'from' : 'to'} wishlist`}
    accessibilityState={{ selected: saved }} onPress={press} hitSlop={6}
    style={{ width: size >= 28 ? 44 : 36, height: size >= 28 ? 44 : 36, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' }}>
    <Animated.View style={{ transform: [{ scale }], shadowColor: '#141414', shadowOpacity: 0.5,
      shadowOffset: { width: 0, height: 3 }, shadowRadius: 3, elevation: 3 }}>
      <Svg width={size + 4} height={size + 4} viewBox="0 0 24 24">
        <Defs>
          <LinearGradient id="heartSmoke" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#505050" stopOpacity="0.65" />
            <Stop offset="1" stopColor="#141414" stopOpacity="0.86" />
          </LinearGradient>
          <LinearGradient id="heartRed" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FF7777" /><Stop offset="0.42" stopColor="#DC2626" /><Stop offset="1" stopColor="#A8131B" />
          </LinearGradient>
        </Defs>
        <Path d={heartPath} fill={saved ? 'url(#heartRed)' : 'url(#heartSmoke)'} stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
        <Path d="M5.6 6.2c1.2-1.7 3.2-1.5 4.3-.4" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="0.8" strokeLinecap="round" />
      </Svg>
    </Animated.View>
  </Pressable>;
}
