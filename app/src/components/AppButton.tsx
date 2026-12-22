import React, { useRef, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Pressable, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { theme } from '../config/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from './AppText';

export type AppButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  children: ReactNode;
  variant?: 'primary' | 'accent' | 'hero' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

const sizes = {
  sm: { minHeight: 38, paddingHorizontal: 14, paddingVertical: 8 },
  md: { minHeight: 44, paddingHorizontal: 18, paddingVertical: 11 },
  lg: { minHeight: 48, paddingHorizontal: 22, paddingVertical: 13 },
} as const;

export function AppButton({
  children, variant = 'primary', size = 'md', leftIcon, rightIcon, loading = false,
  disabled, style, contentStyle, textStyle, onPressIn, onPressOut, ...props
}: AppButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const unavailable = Boolean(disabled || loading);
  const filled = variant === 'primary' || variant === 'accent';
  const foreground = variant === 'hero' ? theme.colors.charcoal : filled ? theme.colors.creamText : theme.colors.primary;
  const backgroundColor = variant === 'hero' ? theme.colors.warmIvory : filled ? theme.colors.primary
    : variant === 'secondary' ? theme.colors.white : 'transparent';
  const animate = (value: number) => Animated.timing(scale, { toValue: value, duration: 110, useNativeDriver: true }).start();

  return (
    <Animated.View style={[style, { transform: [{ scale }], opacity: unavailable ? 0.48 : 1 }]}>
      <Pressable
        {...props}
        disabled={unavailable}
        accessibilityRole="button"
        accessibilityState={{ disabled: unavailable, busy: loading }}
        onPressIn={event => { if (!unavailable) animate(0.98); onPressIn?.(event); }}
        onPressOut={event => { animate(1); onPressOut?.(event); }}
        style={({ pressed }) => [{
          ...sizes[size], borderRadius: theme.radii.pill,
          backgroundColor: pressed && filled ? theme.colors.caramelPressed : backgroundColor,
          borderWidth: variant === 'outline' || variant === 'secondary' ? 1.5 : 0,
          borderColor: theme.colors.primary,
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: theme.spacing.sm,
          opacity: pressed && !unavailable ? 0.88 : 1,
        }, contentStyle]}
      >
        {filled ? <LinearGradient pointerEvents="none" colors={['#25221F', '#5A3B24', '#8B5E3C']}
          start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: theme.radii.pill }} /> : null}
        {leftIcon}
        <AppText variant="button" style={[{ color: foreground, textAlign: 'center' }, variant === 'hero' && { fontFamily: theme.fonts.manropeBold }, textStyle]}>{children}</AppText>
        {loading ? <ActivityIndicator size="small" color={foreground} /> : rightIcon}
      </Pressable>
    </Animated.View>
  );
}
