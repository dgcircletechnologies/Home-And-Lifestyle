import React from 'react';
import { ScrollView, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { env } from '../config/env';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { usePublicSettings } from '../hooks/usePublicSettings';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { StoreContactDetails } from '../components/StoreContactDetails';
import { StorefrontImage } from '../components/StorefrontVisuals';
import { AppFooter } from '../components/AppFooter';
import { WhyShopWithUsSection } from '../components/WhyShopWithUsSection';
import { useTabBarClearance } from '../components/TabBar';
const pillars = [
  ['01', 'Intentional craft', 'Useful pieces with character, chosen for the details you notice every day.'],
  ['02', 'Tactile materials', 'Textures, finishes and forms that make a room feel lived in and loved.'],
  ['03', 'Everyday rituals', 'From morning tea to a slower evening, little objects can make familiar moments feel special.'],
  ['04', 'Made for India', 'A considered edit for the rooms, routines and celebrations we share across India.'],
];
export function AboutScreen() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const tabBarClearance = useTabBarClearance();
  const { settings, loading, error, refresh } = usePublicSettings();
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}><AmbientBackdrop />
    <BreadcrumbHeader title="About Us" items={[{ label: 'About' }]} />
    {loading && !settings ? <LoadingState /> : error && !settings ? <ErrorState message={error} onRetry={() => void refresh()} /> :
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarClearance }}>
        <View style={{ padding: 16, alignItems: 'flex-start', gap: 12 }}>
          <AppText variant="eyebrow">THE STORY SO FAR</AppText>
          <AppText variant="heroHeading">A home that feels a little more <AppText variant="heroHeading" style={{ color: theme.colors.accent }}>you.</AppText></AppText>
          <AppText variant="body">We bring together considered home décor, kitchenware and everyday objects for the spaces you call your own. Rooted in India, our edit is about color, texture and the small rituals that make a place feel like home.</AppText>
          <AppButton onPress={() => navigation.navigate('Main', { screen: 'Shop' })}>Explore the collection →</AppButton>
          <StorefrontImage image={env.webBaseUrl ? { url: `${env.webBaseUrl}/images/home-hero-placeholder.png`, altText: 'Sunlit living room with home décor' } : null}
            alt="Sunlit living room with home décor" style={{ width: '100%', maxWidth: 380, aspectRatio: 0.95, borderTopLeftRadius: 140,
              borderTopRightRadius: 140, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, marginTop: 14 }} />
        </View>
        <View style={{ padding: 16, paddingVertical: 28, gap: 17, backgroundColor: theme.colors.backgroundAlt }}>
          <AppText variant="eyebrow">WHAT GUIDES US</AppText><AppText variant="sectionHeading">Good things, thoughtfully chosen.</AppText>
          {pillars.map(([number, title, copy]) => <View key={number} style={{ flexDirection: 'row', gap: 13, alignItems: 'flex-start' }}>
            <View style={{ width: 42, height: 42, borderRadius: theme.radii.md, backgroundColor: theme.colors.surfaceMuted,
              alignItems: 'center', justifyContent: 'center' }}><AppText variant="navLabel" style={{ color: theme.colors.accent }}>{number}</AppText></View>
            <View style={{ flex: 1 }}><AppText variant="sectionHeading" style={{ fontSize: 25, lineHeight: 28 }}>{title}</AppText>
              <AppText variant="body" style={{ fontSize: 14, lineHeight: 21 }}>{copy}</AppText></View>
          </View>)}
        </View>
        <WhyShopWithUsSection settings={settings} />
        <View style={{ padding: 16, gap: 15 }}><AppText variant="eyebrow">VISIT & CONTACT US</AppText>
          <AppText variant="sectionHeading">Let’s keep in touch.</AppText>
          <StorefrontImage image={env.webBaseUrl ? { url: `${env.webBaseUrl}/images/auth-interior.png`, altText: 'Warm tabletop home decor arrangement' } : null}
            alt="Warm tabletop home decor arrangement" style={{ width: '100%', aspectRatio: 4 / 5, maxHeight: 360, borderRadius: 16 }} />
          <StoreContactDetails settings={settings} />
          <AppButton onPress={() => navigation.navigate('Contact')} style={{ alignSelf: 'flex-start' }}>Send a Message →</AppButton>
        </View>
        <View style={{ margin: 16, padding: 23, borderRadius: theme.radii.xl, backgroundColor: theme.colors.ink, gap: 14, alignItems: 'flex-start' }}>
          <AppText variant="sectionHeading" style={{ color: theme.colors.creamText }}>Make room for something lovely.</AppText>
          <AppButton variant="accent" onPress={() => navigation.navigate('Main', { screen: 'Shop' })}>Shop all pieces →</AppButton>
        </View>
        <AppFooter />
      </ScrollView>}
  </View>;
}
