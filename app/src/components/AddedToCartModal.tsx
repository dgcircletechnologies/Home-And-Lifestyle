import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, View } from 'react-native';
import { Check } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

export type AddedToCartModalProps = { visible: boolean; onClose: () => void; onViewCart?: () => void;
  productName: string; sku?: string; variantSummary?: string };
export function AddedToCartModal({ visible, onClose, onViewCart, productName, sku,
  variantSummary }: AddedToCartModalProps) {
  const [mounted, setMounted] = useState(visible);
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const closing = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestClose = useCallback((viewCart = false) => {
    if (closing.current) return;
    closing.current = true;
    const finish = () => {
      if (!closing.current) return;
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      setMounted(false);
      closing.current = false;
      onClose();
      if (viewCart) onViewCart?.();
    };
    closeTimer.current = setTimeout(finish, 300);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 190, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 0.85, duration: 190, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) finish();
    });
  }, [opacity, scale, onClose, onViewCart]);
  useEffect(() => {
    if (!visible) {
      opacity.stopAnimation(); scale.stopAnimation();
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      closing.current = false;
      setMounted(false);
      return;
    }
    closing.current = false;
    opacity.setValue(0); scale.setValue(0.85); setMounted(true);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 230, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 230, useNativeDriver: true }),
    ]).start();
    return () => {
      opacity.stopAnimation(); scale.stopAnimation();
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
    };
  }, [visible, opacity, scale]);
  return <Modal transparent visible={mounted} animationType="none" statusBarTranslucent
    onRequestClose={() => requestClose()}>
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss added to cart"
        onPress={() => requestClose()} style={{ position: 'absolute', top: 0, right: 0,
          bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.45)' }} />
      <Animated.View style={{ width: '100%', maxWidth: 380, padding: 23, alignItems: 'center',
        backgroundColor: theme.colors.background, borderRadius: theme.radii.xl,
        borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card,
        opacity, transform: [{ scale }] }}>
        <View style={{ width: 52, height: 52, borderRadius: theme.radii.pill,
          backgroundColor: theme.colors.softBeige, alignItems: 'center', justifyContent: 'center' }}>
          <Check color={theme.colors.price} size={26} weight="regular" />
        </View>
        <AppText variant="sectionHeading" style={{ fontSize: 31, lineHeight: 36,
          textAlign: 'center', marginTop: 12 }}>Added To Cart</AppText>
        <AppText variant="cardTitle" style={{ textAlign: 'center', marginTop: 6 }}>{productName}</AppText>
        {variantSummary || sku ? <AppText variant="navLabel" style={{ textAlign: 'center',
          color: theme.colors.inkSecondary, marginTop: 5 }}>
          {[variantSummary, sku ? `SKU ${sku}` : null].filter(Boolean).join(' · ')}
        </AppText> : null}
        <View style={{ width: '100%', marginTop: 20, gap: 9 }}>
          <AppButton onPress={() => requestClose()}>OK</AppButton>
          {onViewCart ? <AppButton variant="outline" onPress={() => requestClose(true)}>View Cart</AppButton> : null}
        </View>
      </Animated.View>
    </View>
  </Modal>;
}
