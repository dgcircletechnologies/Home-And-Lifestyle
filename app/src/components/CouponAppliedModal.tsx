import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export type AppliedCoupon = { code: string; savingsPaise: number; description?: string };

export function CouponAppliedModal({ coupon, onClose }: { coupon: AppliedCoupon | null; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closing = useRef(false);
  const couponRef = useRef(coupon);
  const onCloseRef = useRef(onClose);
  couponRef.current = coupon;
  onCloseRef.current = onClose;

  const close = useCallback(() => {
    if (closing.current || !couponRef.current) return;
    closing.current = true;
    if (timer.current) clearTimeout(timer.current);
    const finish = () => {
      if (!closing.current) return;
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      setMounted(false);
      onCloseRef.current();
    };
    closeTimer.current = setTimeout(finish, 320);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 0.94, duration: 220, useNativeDriver: true }),
    ]).start(({ finished }) => { if (finished) finish(); });
  }, [opacity, scale]);

  useEffect(() => {
    if (!coupon) {
      opacity.stopAnimation(); scale.stopAnimation();
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      closing.current = false;
      setMounted(false);
      return;
    }
    closing.current = false;
    opacity.setValue(0);
    scale.setValue(0.85);
    setMounted(true);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 260, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
    ]).start();
    timer.current = setTimeout(close, 3500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      opacity.stopAnimation(); scale.stopAnimation();
    };
  }, [coupon, opacity, scale, close]);

  return <Modal transparent visible={mounted} animationType="none" statusBarTranslucent onRequestClose={close}>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close coupon confirmation" onPress={close}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(37,34,31,0.35)' }} />
      <Animated.View style={{ width: '100%', maxWidth: 370, alignItems: 'center', borderRadius: 24,
        borderWidth: 1, borderColor: 'rgba(170,160,147,0.35)', backgroundColor: '#F4EFE6',
        paddingHorizontal: 24, paddingTop: 32, paddingBottom: 24,
        shadowColor: '#25221F', shadowOpacity: 0.22, shadowRadius: 30, shadowOffset: { width: 0, height: 16 }, elevation: 14,
        opacity, transform: [{ scale }] }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close coupon confirmation" onPress={close}
          style={{ position: 'absolute', top: 10, right: 10, width: 36, height: 36,
            alignItems: 'center', justifyContent: 'center', zIndex: 1 }}><X size={18} color="#25221F" /></Pressable>
        <LinearGradient colors={['#7C8F74', '#5E7157']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center',
            shadowColor: '#5A3B24', shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 5 }}>
          <Check size={29} weight="bold" color="#FFFFFF" />
        </LinearGradient>
        <AppText style={{ marginTop: 16, fontFamily: theme.fonts.manropeSemiBold, fontSize: 11,
          letterSpacing: 2.2, color: '#887D70', textTransform: 'uppercase' }}>COUPON APPLIED</AppText>
        <AppText style={{ marginTop: 6, textAlign: 'center', fontFamily: theme.fonts.manropeBold,
          fontSize: 26, lineHeight: 34, color: '#25221F', fontVariant: ['tabular-nums', 'lining-nums'] }}>You saved {formatInr(coupon?.savingsPaise ?? 0)}</AppText>
        <View style={{ maxWidth: '100%', marginTop: 14, paddingHorizontal: 16, paddingVertical: 7,
          borderWidth: 1, borderStyle: 'dashed', borderColor: '#8B5E3C', borderRadius: 999,
          backgroundColor: '#E5D6C4' }}>
          <AppText style={{ fontFamily: theme.fonts.manropeBold, fontSize: 14, letterSpacing: 0.8,
            textAlign: 'center', color: '#25221F' }}>{coupon?.code}</AppText>
        </View>
        {coupon?.description ? <AppText style={{ marginTop: 8, textAlign: 'center', fontSize: 12,
          color: '#887D70' }}>{coupon.description}</AppText> : null}
        <View style={{ width: '100%', marginTop: 20 }}><AppButton onPress={close}>Awesome!</AppButton></View>
      </Animated.View>
    </View>
  </Modal>;
}
