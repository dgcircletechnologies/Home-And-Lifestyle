import React, { useEffect, useId, useRef } from 'react';
import { Animated, Pressable, type GestureResponderEvent } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useWishlist } from '../state/WishlistContext';
import { useReducedMotion } from './StorefrontVisuals';

const heartPath = 'M12 21.2L3.5 12.7C1.5 10.7 1.5 7.4 3.5 5.4C5.5 3.4 8.8 3.4 10.8 5.4L12 6.6L13.2 5.4C15.2 3.4 18.5 3.4 20.5 5.4C22.5 7.4 22.5 10.7 20.5 12.7L12 21.2Z';

export function WishlistHeart({ productId, name, size = 22 }: { productId: string; name: string; size?: number }) {
  const wishlist = useWishlist();
  const saved = wishlist.has(productId);
  const gradientId = `heart-saved-${useId().replace(/[^a-zA-Z0-9-_]/g, '')}`;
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
    style={{ width: size >= 30 ? 48 : 40, height: size >= 30 ? 48 : 40, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' }}>
    <Animated.View style={{ transform: [{ scale }] }}>
      <Svg width={size + 4} height={size + 4} viewBox="0 0 24 24">
        <Defs>
          <LinearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="2" y1="6" x2="22" y2="18">
            <Stop offset="0%" stopColor="#FF002A" />
            <Stop offset="38%" stopColor="#FF0A14" />
            <Stop offset="72%" stopColor="#FF4500" />
            <Stop offset="100%" stopColor="#FF6A00" />
          </LinearGradient>
        </Defs>
        <Path d={heartPath} fill={saved ? `url(#${gradientId})` : '#000000'} fillOpacity={saved ? 1 : 0.25}
          stroke={saved ? 'none' : '#FFFFFF'} strokeWidth={saved ? 0 : 1.5} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  </Pressable>;
}
