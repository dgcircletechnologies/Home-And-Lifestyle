import React, { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'phosphor-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AnimatedIconButton } from './AnimatedIconButton';
import { AppText } from './AppText';

export type AuthShellProps = { title: ReactNode; intro: string; children: ReactNode; footer?: ReactNode; editorialTitle?: boolean; compact?: boolean };
export function AuthShell({ title, intro, children, footer, editorialTitle = false, compact = false }: AuthShellProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  return <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, alignItems: 'center', paddingHorizontal: 20,
            paddingTop: compact ? 8 : 14, paddingBottom: compact ? 18 : 30 }}>
          <View style={{ width: '100%', maxWidth: 460 }}>
            <AnimatedIconButton onPress={() => navigation.canGoBack() ? navigation.goBack()
              : navigation.navigate('Main', { screen: 'Home' })} accessibilityRole="button"
              accessibilityLabel="Go back" hitSlop={5} size={compact ? 40 : 44} style={{ alignSelf: 'flex-start' }}>
              <ArrowLeft color={theme.colors.ink} size={20} weight="regular" />
            </AnimatedIconButton>
            <AppText variant="eyebrow" style={{ marginTop: compact ? 10 : 24 }}>HOME &amp; LIFESTYLE</AppText>
            <AppText variant="pageHeading" accessibilityRole="header" style={{ marginTop: compact ? 4 : 7,
              fontFamily: editorialTitle ? theme.fonts.cormorantRegular : theme.fonts.cormorantBoldItalic,
              ...(editorialTitle && { lineHeight: 46, color: theme.colors.charcoal }),
              ...(compact && { fontSize: 32, lineHeight: 36 }) }}>{title}</AppText>
            <AppText variant="body" style={{ marginTop: compact ? 3 : 5, fontSize: compact ? 14 : 15, lineHeight: compact ? 20 : 23 }}>{intro}</AppText>
            <View style={{ marginTop: compact ? 14 : 24, padding: compact ? 16 : 20, borderRadius: theme.radii.xl,
              borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface,
              ...theme.shadows.card }}>{children}</View>
            {footer ? <View style={{ paddingTop: compact ? 14 : 22, paddingBottom: compact ? 4 : 6 }}>{footer}</View> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  </SafeAreaView>;
}
