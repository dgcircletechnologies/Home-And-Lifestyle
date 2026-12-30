import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, useWindowDimensions, type ViewStyle } from 'react-native';
import { theme } from '../config/theme';
import { useReducedMotion } from './StorefrontVisuals';

/**
 * Shared warm animated skeleton primitives for Expo storefront screens.
 * Uses #EFE5D8 (Warm Sand-Cream) pulsing smoothly toward #FAF6F1 (Luminous Cream).
 */
export function SkeletonBox({
  style,
}: {
  style?: ViewStyle;
}) {
  const reducedMotion = useReducedMotion();
  const pulse = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.55,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  return (
    <Animated.View
      style={[
        {
          backgroundColor: '#EFE5D8',
          opacity: pulse,
          borderRadius: 8,
        },
        style,
      ]}
    />
  );
}

export function ProductCardSkeleton({ width }: { width: number }) {
  return (
    <View
      style={{
        width,
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        overflow: 'hidden',
        ...theme.shadows.card,
      }}
    >
      <SkeletonBox style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 0 }} />
      <View style={{ paddingHorizontal: 10, paddingTop: 14, paddingBottom: 12, gap: 8 }}>
        <SkeletonBox style={{ height: 14, width: '82%' }} />
        <SkeletonBox style={{ height: 14, width: '48%', marginVertical: 4 }} />
      </View>
    </View>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  const { width } = useWindowDimensions();
  const cardWidth = (width - 44) / 2;
  const rows = Array.from({ length: Math.ceil(count / 2) }, (_, r) => r);
  return (
    <View style={{ paddingHorizontal: 16, gap: 12, flex: 1 }}>
      {rows.map(row => (
        <View key={row} style={{ flexDirection: 'row', gap: 12 }}>
          <ProductCardSkeleton width={cardWidth} />
          <ProductCardSkeleton width={cardWidth} />
        </View>
      ))}
    </View>
  );
}

export function OrderCardSkeleton() {
  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.colors.softBeige,
        overflow: 'hidden',
      }}
    >
      <View style={{ backgroundColor: theme.colors.cream, padding: 14, gap: 8, borderBottomWidth: 1, borderBottomColor: theme.colors.softBeige }}>
        <View style={{ gap: 6 }}>
          <SkeletonBox style={{ height: 10, width: 52 }} />
          <SkeletonBox style={{ height: 16, width: 120 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <SkeletonBox style={{ height: 22, width: 72, borderRadius: 999 }} />
          <SkeletonBox style={{ height: 22, width: 64, borderRadius: 999 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <SkeletonBox style={{ height: 10, width: 38 }} />
            <SkeletonBox style={{ height: 13, width: 74 }} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <SkeletonBox style={{ height: 10, width: 38 }} />
            <SkeletonBox style={{ height: 13, width: 60 }} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <SkeletonBox style={{ height: 10, width: 38 }} />
            <SkeletonBox style={{ height: 13, width: 56 }} />
          </View>
        </View>
      </View>
      <View style={{ padding: 14, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <SkeletonBox style={{ width: 68, height: 68, borderRadius: 12 }} />
          <View style={{ flex: 1, gap: 6 }}>
            <SkeletonBox style={{ height: 14, width: '75%' }} />
            <SkeletonBox style={{ height: 12, width: '45%' }} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <SkeletonBox style={{ flex: 1, height: 36, borderRadius: 999 }} />
          <SkeletonBox style={{ flex: 1, height: 36, borderRadius: 999 }} />
        </View>
      </View>
    </View>
  );
}

export function OrderListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={{ padding: 16, gap: 14, flex: 1 }}>
      {Array.from({ length: count }, (_, idx) => (
        <OrderCardSkeleton key={idx} />
      ))}
    </View>
  );
}

export function CartItemSkeleton() {
  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.colors.softBeige,
        padding: 12,
        flexDirection: 'row',
        gap: 12,
      }}
    >
      <SkeletonBox style={{ width: 84, height: 84, borderRadius: 12 }} />
      <View style={{ flex: 1, gap: 8 }}>
        <SkeletonBox style={{ height: 15, width: '80%' }} />
        <SkeletonBox style={{ height: 12, width: '40%' }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <SkeletonBox style={{ height: 28, width: 88, borderRadius: 999 }} />
          <SkeletonBox style={{ height: 16, width: 60 }} />
        </View>
      </View>
    </View>
  );
}

export function CartPageSkeleton() {
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 14, gap: 14, flex: 1 }}>
      <SkeletonBox style={{ height: 30, width: 130, marginBottom: 4 }} />
      <CartItemSkeleton />
      <CartItemSkeleton />
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.colors.softBeige,
          padding: 16,
          gap: 12,
        }}
      >
        <SkeletonBox style={{ height: 22, width: 140 }} />
        <SkeletonBox style={{ height: 14, width: '100%' }} />
        <SkeletonBox style={{ height: 14, width: '100%' }} />
        <SkeletonBox style={{ height: 46, width: '100%', borderRadius: 999, marginTop: 6 }} />
      </View>
    </View>
  );
}

export function WishlistCardSkeleton({ width }: { width?: number }) {
  return (
    <View
      style={{
        width: width ?? '48%',
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        overflow: 'hidden',
        ...theme.shadows.card,
      }}
    >
      <SkeletonBox style={{ width: '100%', aspectRatio: 1, borderRadius: 0 }} />
      <View style={{ paddingHorizontal: 10, paddingTop: 10, paddingBottom: 10, gap: 8 }}>
        <SkeletonBox style={{ height: 14, width: '78%' }} />
        <SkeletonBox style={{ height: 13, width: '44%', marginVertical: 2 }} />
        <SkeletonBox style={{ height: 34, width: '100%', borderRadius: 999 }} />
      </View>
    </View>
  );
}

export function WishlistGridSkeleton({ count = 4 }: { count?: number }) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 28 - 12) / 2);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {Array.from({ length: count }, (_, idx) => (
        <WishlistCardSkeleton key={idx} width={cardWidth} />
      ))}
    </View>
  );
}

export function AddressCardSkeleton() {
  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.colors.softBeige,
        padding: 16,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <SkeletonBox style={{ height: 14, width: 70 }} />
        <SkeletonBox style={{ height: 18, width: 58, borderRadius: 999 }} />
      </View>
      <SkeletonBox style={{ height: 16, width: 140 }} />
      <SkeletonBox style={{ height: 13, width: '90%' }} />
      <SkeletonBox style={{ height: 13, width: '65%' }} />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
        <SkeletonBox style={{ height: 32, width: 72, borderRadius: 999 }} />
        <SkeletonBox style={{ height: 32, width: 80, borderRadius: 999 }} />
      </View>
    </View>
  );
}

export function AddressListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={{ padding: 16, gap: 13, flex: 1 }}>
      {Array.from({ length: count }, (_, idx) => (
        <AddressCardSkeleton key={idx} />
      ))}
    </View>
  );
}

export function ProfileSkeleton() {
  return (
    <View style={{ padding: 16, gap: 16, flex: 1 }}>
      <SkeletonBox style={{ height: 30, width: 160 }} />
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.colors.softBeige,
          padding: 18,
          gap: 14,
        }}
      >
        <SkeletonBox style={{ height: 18, width: 100 }} />
        <SkeletonBox style={{ height: 44, width: '100%', borderRadius: 12 }} />
        <SkeletonBox style={{ height: 44, width: '100%', borderRadius: 12 }} />
        <SkeletonBox style={{ height: 46, width: '100%', borderRadius: 999, marginTop: 4 }} />
      </View>
    </View>
  );
}
