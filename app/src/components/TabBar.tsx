import React, { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { House, MagnifyingGlass, ShoppingBag, SquaresFour, User } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { useCart } from '../state/CartContext';
import { useReducedMotion } from './StorefrontVisuals';

const MUTED_CREAM = 'rgba(255, 248, 239, 0.65)';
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
  const color = focused ? theme.colors.creamText : MUTED_CREAM;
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
            ? 'rgba(255, 248, 239, 0.16)'
            : pressed
              ? 'rgba(255, 248, 239, 0.10)'
              : 'transparent',
          borderWidth: 1,
          borderColor: focused ? 'rgba(255, 248, 239, 0.35)' : 'transparent',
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
                backgroundColor: theme.colors.butterYellow,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  color: theme.colors.ink,
                  fontFamily: theme.fonts.manropeBold,
                  fontSize: 10,
                  lineHeight: 12,
                  fontVariant: ['tabular-nums'],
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
          height: TAB_BAR_PILL_HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          paddingHorizontal: 6,
          borderRadius: 999,
          backgroundColor: theme.colors.ink,
          borderWidth: 1,
          borderColor: 'rgba(255, 248, 239, 0.14)',
          shadowColor: '#1B2820',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.18,
          shadowRadius: 18,
          elevation: 8,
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
  );
}
