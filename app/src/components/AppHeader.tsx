import React, { useContext } from 'react';
import { Platform, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heart, MagnifyingGlass, User } from 'phosphor-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { useAuth } from '../state/AuthContext';
import { AnimatedIconButton } from './AnimatedIconButton';
import { FontAvailabilityContext } from './AppText';

export function AppHeader() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { isAuthenticated } = useAuth();
  const { width } = useWindowDimensions();
  const fontsAvailable = useContext(FontAvailabilityContext);
  const serif = fontsAvailable ? theme.fonts.cormorantBold
    : Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
  const italic = fontsAvailable ? theme.fonts.cormorantBoldItalic : serif;
  return <SafeAreaView edges={['top']} style={{ backgroundColor: theme.colors.background }}>
    <View style={{ minHeight: 60, paddingHorizontal: theme.spacing.md, flexDirection: 'row',
      alignItems: 'center', justifyContent: 'space-between', gap: 8,
      borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
      <Text numberOfLines={1} accessibilityRole="header" style={{ flexShrink: 1, color: theme.colors.ink,
        fontFamily: serif, fontSize: width < 350 ? 21 : 25, lineHeight: width < 350 ? 27 : 31 }}>
        Home <Text style={{ fontFamily: italic, fontStyle: fontsAvailable ? 'normal' : 'italic' }}>&amp;</Text> Lifestyle
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <AnimatedIconButton
          accessibilityRole="button"
          accessibilityLabel="Search products"
          hitSlop={4}
          size={44}
          onPress={() => navigation.navigate('Main', { screen: 'Search' })}
        >
          <MagnifyingGlass color={theme.colors.ink} size={21} weight="regular" />
        </AnimatedIconButton>
        <AnimatedIconButton accessibilityRole="button" accessibilityLabel="My Wishlist" hitSlop={4} size={44} onPress={() => navigation.navigate('Wishlist')}><Heart color={theme.colors.ink} size={21} weight="regular" /></AnimatedIconButton>
        <AnimatedIconButton
          accessibilityRole="button"
          accessibilityLabel={isAuthenticated ? 'My account' : 'Sign in'}
          hitSlop={4}
          size={44}
          onPress={() => isAuthenticated ? navigation.navigate('Main', { screen: 'Account' }) : navigation.navigate('Login')}
        >
          <User color={theme.colors.ink} size={21} weight="regular" />
        </AnimatedIconButton>
      </View>
    </View>
  </SafeAreaView>;
}
