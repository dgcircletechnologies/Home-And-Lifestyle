import React, { useContext } from 'react';
import { Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, User } from 'lucide-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { useAuth } from '../state/AuthContext';
import { FontAvailabilityContext } from './AppText';

export function AppHeader() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { isAuthenticated } = useAuth();
  const { width } = useWindowDimensions();
  const fontsAvailable = useContext(FontAvailabilityContext);
  const serif = fontsAvailable ? theme.fonts.cormorantSemiBold
    : Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
  const italic = fontsAvailable ? theme.fonts.cormorantSemiBoldItalic : serif;
  return <SafeAreaView edges={['top']} style={{ backgroundColor: theme.colors.background }}>
    <View style={{ minHeight: 60, paddingHorizontal: theme.spacing.md, flexDirection: 'row',
      alignItems: 'center', justifyContent: 'space-between', gap: 8,
      borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
      <Text numberOfLines={1} accessibilityRole="header" style={{ flexShrink: 1, color: theme.colors.ink,
        fontFamily: serif, fontSize: width < 350 ? 21 : 25, lineHeight: width < 350 ? 27 : 31 }}>
        Home <Text style={{ fontFamily: italic, fontStyle: fontsAvailable ? 'normal' : 'italic' }}>&amp;</Text> Lifestyle
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Search products" hitSlop={4}
          onPress={() => navigation.navigate('Main', { screen: 'Search' })}
          style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
            borderRadius: theme.radii.pill, backgroundColor: pressed ? theme.colors.surfaceMuted : 'transparent' })}>
          <Search color={theme.colors.ink} size={21} strokeWidth={1.7} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={isAuthenticated ? 'My account' : 'Sign in'} hitSlop={4}
          onPress={() => isAuthenticated ? navigation.navigate('Main', { screen: 'Account' }) : navigation.navigate('Login')}
          style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
            borderRadius: theme.radii.pill, backgroundColor: pressed ? theme.colors.surfaceMuted : 'transparent' })}>
          <User color={theme.colors.ink} size={21} strokeWidth={1.7} />
        </Pressable>
      </View>
    </View>
  </SafeAreaView>;
}
