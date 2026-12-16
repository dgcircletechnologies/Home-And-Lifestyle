import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, type GestureResponderEvent } from 'react-native';
import { Heart } from 'phosphor-react-native';
import { useWishlist } from '../state/WishlistContext';
import { useReducedMotion } from './StorefrontVisuals';

export function WishlistHeart({ productId, name, size = 18 }: { productId: string; name: string; size?: number }) {
  const wishlist = useWishlist(); const saved = wishlist.has(productId);
  const scale = useRef(new Animated.Value(1)).current; const reduced = useReducedMotion();
  const press = (event: GestureResponderEvent) => {
    event.stopPropagation();
    if (!reduced && !saved) Animated.sequence([
      Animated.timing(scale, { toValue: 1.35, duration: 110, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 0.92, duration: 100, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4 }),
    ]).start();
    void wishlist.toggle(productId).catch(() => undefined);
  };
  useEffect(() => () => scale.stopAnimation(), [scale]);
  return <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remove' : 'Save'} ${name} ${saved ? 'from' : 'to'} wishlist`}
    accessibilityState={{ selected: saved }} onPress={press} hitSlop={5}
    style={{ width: 36, height: 36, padding: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', borderWidth: 0, shadowOpacity: 0, elevation: 0 }}>
    <Animated.View style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center', transform: [{ scale }] }}>
      <Heart size={size} weight={saved ? 'fill' : 'regular'} color="rgba(0,0,0,0.45)" style={{ position: 'absolute', top: 6, left: 6 }} />
      <Heart size={size} weight={saved ? 'fill' : 'regular'} color={saved ? '#DC2626' : '#FFFFFF'} />
    </Animated.View>
  </Pressable>;
}
