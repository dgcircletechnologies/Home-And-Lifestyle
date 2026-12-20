import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View, type GestureResponderEvent } from 'react-native';
import { BlurView } from 'expo-blur';
import { Heart } from 'phosphor-react-native';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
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
    style={{ width: size >= 28 ? 44 : 36, height: size >= 28 ? 44 : 36, padding: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', borderWidth: 0, shadowOpacity: 0, elevation: 0 }}>
    {!saved && <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
      <BlurView intensity={20} tint="dark" experimentalBlurMethod="dimezisBlurView"
        style={{ position: 'absolute', width: 38, height: 38, borderRadius: 19, overflow: 'hidden', opacity: 0.12 }} />
      <Svg width={56} height={56} viewBox="0 0 56 56">
        <Defs><RadialGradient id="wishlistSmoke" cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0%" stopColor="#141210" stopOpacity={0.42} />
          <Stop offset="40%" stopColor="#141210" stopOpacity={0.22} />
          <Stop offset="72%" stopColor="#141210" stopOpacity={0} />
        </RadialGradient></Defs>
        <Circle cx={28} cy={28} r={28} fill="url(#wishlistSmoke)" />
      </Svg>
    </View>}
    <Animated.View style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center', transform: [{ scale }] }}>
      {!saved && <Heart size={size} weight="regular" color="rgba(0,0,0,0.45)" style={{ position: 'absolute', top: 6, left: 6 }} />}
      <Heart size={size} weight={saved ? 'fill' : 'regular'} color={saved ? '#DC2626' : '#FFFFFF'} />
    </Animated.View>
  </Pressable>;
}
