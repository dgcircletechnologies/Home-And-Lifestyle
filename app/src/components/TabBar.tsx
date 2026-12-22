import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { House, MagnifyingGlass, ShoppingBag, SquaresFour, User } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { useCart } from '../state/CartContext';
import { useReducedMotion } from './StorefrontVisuals';

const INACTIVE_ICON = 'rgba(255, 255, 255, 0.72)';
export const TAB_BAR_PILL_HEIGHT = 56;

export function useTabBarClearance(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 12) + TAB_BAR_PILL_HEIGHT + 16;
}

function TabIcon({
  name,
  focused,
}: {
  name: string;
  focused: boolean;
}) {
  const color = focused ? theme.colors.white : INACTIVE_ICON;
  const weight = focused ? 'fill' : 'regular';
  const size = 22;

  switch (name) {
    case 'Home':
      return <House size={size} color={color} weight={weight} />;
    case 'Shop':
      return <SquaresFour size={size} color={color} weight={weight} />;
    case 'Search':
      return <MagnifyingGlass size={size} color={color} weight={weight} />;
    case 'Cart':
      return <ShoppingBag size={size} color={color} weight={weight} />;
    default:
      return <User size={size} color={color} weight={weight} />;
  }
}

function TabItem({
  name,
  label,
  focused,
  badgeCount,
  accessibilityLabel,
  onPress,
  onLongPress,
}: {
  name: string;
  label: string;
  focused: boolean;
  badgeCount?: number;
  accessibilityLabel?: string;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (reducedMotion) return;
    Animated.timing(scale, {
      toValue: 0.9,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      tension: 260,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ flex: 1, transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={focused ? { selected: true } : {}}
        accessibilityLabel={accessibilityLabel ?? label}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => ({
          height: 44,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 999,
          backgroundColor: focused
            ? 'rgba(255, 255, 255, 0.20)'
            : pressed
              ? 'rgba(255, 255, 255, 0.12)'
              : 'transparent',
          borderWidth: 1,
          borderColor: focused ? 'rgba(255, 255, 255, 0.40)' : 'transparent',
        })}
      >
        <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
          <TabIcon name={name} focused={focused} />
          {badgeCount && badgeCount > 0 ? (
            <View
              style={{
                position: 'absolute',
                top: -5,
                right: -10,
                minWidth: 17,
                height: 17,
                paddingHorizontal: 4,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: theme.colors.caramelBrown,
                backgroundColor: theme.colors.sand,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  color: theme.colors.charcoal,
                  fontFamily: theme.fonts.manropeBold,
                  fontSize: 10,
                  lineHeight: 12,
                  fontVariant: ['tabular-nums', 'lining-nums'],
                }}
              >
                {badgeCount > 99 ? '99+' : badgeCount}
              </Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { totalCount } = useCart();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'transparent',
        borderTopWidth: 0,
        elevation: 0,
        paddingHorizontal: 16,
        paddingBottom: Math.max(insets.bottom, 12),
      }}
    >
      <View
        style={{
          borderRadius: 999,
          shadowColor: theme.colors.charcoal,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.22,
          shadowRadius: 18,
          elevation: 8,
        }}
      >
        <View
          style={{
            height: TAB_BAR_PILL_HEIGHT,
            borderRadius: 999,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.28)',
          }}
        >
          <BlurView
            intensity={68}
            tint="dark"
            experimentalBlurMethod="dimezisBlurView"
            style={StyleSheet.absoluteFill}
          />
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 6,
              backgroundColor: 'rgba(37, 34, 31, 0.62)',
            }}
          >
            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key];
              const label =
                typeof options.tabBarLabel === 'string'
                  ? options.tabBarLabel
                  : typeof options.title === 'string'
                    ? options.title
                    : route.name;
              const focused = state.index === index;

              const onPress = () => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              };

              const onLongPress = () => {
                navigation.emit({
                  type: 'tabLongPress',
                  target: route.key,
                });
              };

              return (
                <TabItem
                  key={route.key}
                  name={route.name}
                  label={label}
                  focused={focused}
                  badgeCount={route.name === 'Cart' ? totalCount : undefined}
                  accessibilityLabel={options.tabBarAccessibilityLabel}
                  onPress={onPress}
                  onLongPress={onLongPress}
                />
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
