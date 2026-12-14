import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { theme } from '../config/theme';
import { useReducedMotion } from './StorefrontVisuals';

export type AnimatedIconButtonProps = Omit<PressableProps, 'style'> & {
  surface?: 'light' | 'dark';
  size?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

export function AnimatedIconButton({
  surface = 'light',
  size = 42,
  borderRadius = theme.radii.pill,
  style,
  children,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}: AnimatedIconButtonProps) {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn: PressableProps['onPressIn'] = (event) => {
    if (!reducedMotion && !disabled) {
      Animated.timing(scale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
    onPressIn?.(event);
  };

  const handlePressOut: PressableProps['onPressOut'] = (event) => {
    if (!reducedMotion) {
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 260,
        useNativeDriver: true,
      }).start();
    }
    onPressOut?.(event);
  };

  const highlightColor =
    surface === 'dark' ? 'rgba(244, 239, 230, 0.14)' : 'rgba(170, 160, 147, 0.08)';

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        {...props}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => ({
          minWidth: size,
          minHeight: size,
          borderRadius,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed && !disabled ? highlightColor : 'transparent',
        })}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
