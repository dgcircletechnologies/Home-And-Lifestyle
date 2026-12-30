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

export type SignupSizing = { outerPadding: number; cardPadding: number; brandMargin: number; brandSize: number; headingSize: number; subtitleSize: number; sectionGap: number; footerGap: number };
export type AuthShellProps = { title: ReactNode; intro: string; children: ReactNode; footer?: ReactNode; editorialTitle?: boolean; compact?: boolean; signupSizing?: SignupSizing };
export function AuthShell({ title, intro, children, footer, editorialTitle = false, compact = false, signupSizing }: AuthShellProps) {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  return <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: signupSizing ? 'center' : undefined, paddingHorizontal: 20,
            paddingTop: signupSizing?.outerPadding ?? (compact ? 8 : 14), paddingBottom: signupSizing?.outerPadding ?? (compact ? 18 : 30) }}>
          <View style={{ width: '100%', maxWidth: 460 }}>
            <AnimatedIconButton onPress={() => navigation.canGoBack() ? navigation.goBack()
              : navigation.navigate('Main', { screen: 'Home' })} accessibilityRole="button"
              accessibilityLabel="Go back" hitSlop={5} size={signupSizing ? 36 : compact ? 40 : 44} style={{ alignSelf: 'flex-start' }}>
              <ArrowLeft color={theme.colors.ink} size={20} weight="regular" />
            </AnimatedIconButton>
            <AppText variant="eyebrow" style={{ marginTop: signupSizing?.brandMargin ?? (compact ? 10 : 24), ...(signupSizing && { fontSize: signupSizing.brandSize, lineHeight: signupSizing.brandSize * 1.3 }) }}>HOME &amp; LIFESTYLE</AppText>
            <AppText variant="pageHeading" accessibilityRole="header" style={{ marginTop: signupSizing ? Math.max(3, signupSizing.brandMargin / 2) : compact ? 4 : 7,
              fontFamily: editorialTitle ? theme.fonts.cormorantRegular : theme.fonts.cormorantBoldItalic,
              ...(editorialTitle && { lineHeight: 46, color: theme.colors.charcoal }),
              ...(compact && { fontSize: signupSizing?.headingSize ?? 32, lineHeight: signupSizing ? signupSizing.headingSize * 1.15 : 36 }) }}>{title}</AppText>
            <AppText variant="body" style={{ marginTop: compact ? 3 : 5, fontSize: signupSizing?.subtitleSize ?? (compact ? 14 : 15), lineHeight: signupSizing ? signupSizing.subtitleSize * 1.35 : compact ? 20 : 23 }}>{intro}</AppText>
            <View style={{ marginTop: signupSizing?.sectionGap ?? (compact ? 14 : 24), padding: signupSizing?.cardPadding ?? (compact ? 16 : 20), borderRadius: theme.radii.xl,
              borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface,
              ...theme.shadows.card }}>{children}{footer && signupSizing ? <View style={{ marginTop: signupSizing.footerGap, paddingTop: 16, borderTopWidth: 1, borderColor: theme.colors.softBeige }}>{footer}</View> : null}</View>
            {footer && !signupSizing ? <View style={{ paddingTop: compact ? 14 : 22, paddingBottom: compact ? 4 : 6 }}>{footer}</View> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  </SafeAreaView>;
}
