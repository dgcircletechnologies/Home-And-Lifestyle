import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { BookOpen, CaretRight, EnvelopeSimple, Heart, MapPin, Package, Question, ShieldCheck, Sparkle, User, type Icon as PhosphorIcon } from 'phosphor-react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { useAuth } from '../state/AuthContext';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { LoadingState } from '../components/LoadingState';
import { AppFooter } from '../components/AppFooter';
import { useTabBarClearance } from '../components/TabBar';

function LinkCard({ title, description, Icon, onPress }: {
  title: string; description?: string; Icon: PhosphorIcon; onPress: () => void }) {
  return <Pressable accessibilityRole="link" onPress={onPress} style={{ flexDirection: 'row',
    alignItems: 'center', gap: 12, padding: 15, borderRadius: theme.radii.xl,
    borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface,
    ...theme.shadows.card }}>
    <View style={{ width: 40, height: 40, borderRadius: theme.radii.lg,
      backgroundColor: theme.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' }}>
      <Icon color={theme.colors.accent} size={20} weight="regular" />
    </View>
    <View style={{ flex: 1, minWidth: 0 }}>
      <AppText variant="cardTitle">{title}</AppText>
      {description ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted,
        fontSize: 12 }}>{description}</AppText> : null}
    </View>
    <CaretRight color={theme.colors.accent} size={18} weight="regular" />
  </Pressable>;
}

export function AccountScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const auth = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const customer = auth.user?.role === 'CUSTOMER';
  const logout = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try { await auth.logout(); navigation.navigate('Main', { screen: 'Home' }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not sign out.'); }
    finally { setBusy(false); }
  };
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="My Account" items={[{ label: 'My Account' }]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {auth.isRestoring ? <LoadingState label="Loading your account…" />
        : <ScrollView contentContainerStyle={{ paddingTop: 10, paddingBottom: tabBarClearance, gap: 12 }}>
          <View style={{ paddingHorizontal: 16, gap: 12 }}>
          <AppText variant="eyebrow">YOUR SPACE</AppText>
          <AppText variant="pageHeading" accessibilityRole="header">My Account</AppText>
          {customer && auth.user ? <>
            <View style={{ padding: 19, borderRadius: theme.radii.xl,
              backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border,
              ...theme.shadows.card }}>
              <AppText variant="eyebrow">WELCOME HOME</AppText>
              <AppText variant="pageHeading" style={{ marginTop: 4, flexShrink: 1 }}>
                {auth.user.name}</AppText>
              <AppText variant="body" selectable style={{ fontSize: 14, lineHeight: 21 }}>
                {auth.user.email}</AppText>
            </View>
            <LinkCard title="Profile Details" description="Update your name and profile details."
              Icon={User} onPress={() => navigation.navigate('ProfileEdit')} />
            <LinkCard title="My Wishlist" description="Your saved pieces." Icon={Heart} onPress={() => navigation.navigate('Wishlist')} />
            <LinkCard title="My Orders" description="See purchases and delivery progress."
              Icon={Package} onPress={() => navigation.navigate('OrderList')} />
            <LinkCard title="Manage Addresses" description="Keep delivery details ready."
              Icon={MapPin} onPress={() => navigation.navigate('AddressList')} />
            {error ? <AppText variant="navLabel" accessibilityRole="alert"
              style={{ color: theme.colors.error }}>{error}</AppText> : null}
            <AppButton variant="outline" loading={busy} onPress={() => { void logout(); }}>
              Sign Out</AppButton>
          </> : <View style={{ padding: 19, borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border,
            gap: 11, ...theme.shadows.card }}>
            <AppText variant="sectionHeading">Make yourself at home.</AppText>
            <AppText variant="body" style={{ fontSize: 14 }}>
              Sign in to see your orders, profile and saved addresses.</AppText>
            <AppButton variant="primary" onPress={() => navigation.navigate('Login',
              { returnTo: { screen: 'Account' } })}>Sign In</AppButton>
            <AppButton variant="outline" onPress={() => navigation.navigate('Register',
              { returnTo: { screen: 'Account' } })}>Create Account</AppButton>
          </View>}
          {!customer ? <LinkCard title="My Wishlist" description="Your saved pieces." Icon={Heart} onPress={() => navigation.navigate('Wishlist')} /> : null}
          <AppText variant="sectionHeading" style={{ marginTop: 15, fontSize: 29, lineHeight: 34 }}>
            Store & Help</AppText>
          <LinkCard title="About Us" Icon={Sparkle} onPress={() => navigation.navigate('About')} />
          <LinkCard title="Journal / Blog" Icon={BookOpen} onPress={() => navigation.navigate('BlogList')} />
          <LinkCard title="Contact & Support" Icon={EnvelopeSimple} onPress={() => navigation.navigate('Contact')} />
          <LinkCard title="FAQ" Icon={Question} onPress={() => navigation.navigate('FAQ')} />
          <LinkCard title="Policies" Icon={ShieldCheck} onPress={() => navigation.navigate('PolicyViewer',
            { type: 'shipping' })} />
          </View>
          <AppFooter />
        </ScrollView>}
    </View>
  </View>;
}
