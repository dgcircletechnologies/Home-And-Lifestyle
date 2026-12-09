import React, { useEffect, useState } from 'react';
import { Image, Linking, Pressable, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Mail, MapPin } from 'lucide-react-native';
import { theme } from '../config/theme';
import { usePublicSettings } from '../hooks/usePublicSettings';
import type { StoreStackParams } from '../navigation';
import { getSocialLinks, type PublicSocialLink } from '../services/socialLinksService';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AppText } from './AppText';
import { SocialLinkIcon, socialLinkAccessibilityLabel } from './SocialLinkIcons';

const muted = '#5C534B';
const line = 'rgba(43, 37, 32, 0.12)';
const accountLinks = [
  ['My Account', 'Account'],
  ['Order History', 'OrderList'],
  ['Track Orders', 'OrderList'],
  ['Shipping', 'shipping'],
  ['Returns & Cancellation', 'returns'],
] as const;
const informationLinks = [
  ['Our Story', 'About'],
  ['Latest News', 'BlogList'],
  ['FAQ', 'FAQ'],
  ['Privacy Policy', 'privacy'],
  ['Terms & Conditions', 'terms'],
  ['Contact Us', 'Contact'],
] as const;
type Destination = (typeof accountLinks | typeof informationLinks)[number][1];
const paymentMethods = [
  { name: 'UPI', source: require('../../assets/images/payments/upi.png') },
  { name: 'Visa', source: require('../../assets/images/payments/visa.png') },
  { name: 'Mastercard', source: require('../../assets/images/payments/mastercard.png') },
  { name: 'RuPay', source: require('../../assets/images/payments/rupay.png') },
] as const;

export function AppFooter() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { settings } = usePublicSettings();
  const [socialLinks, setSocialLinks] = useState<PublicSocialLink[]>([]);

  useEffect(() => {
    let active = true;
    void getSocialLinks()
      .then((links) => {
        if (active) setSocialLinks(links);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const brand = settings?.storeName?.trim() || 'Home & Lifestyle';
  const phone = settings?.supportPhone?.trim();
  const email = settings?.supportEmail?.trim();
  const address = settings?.publicAddress?.trim();
  const navigate = (destination: Destination) => {
    if (destination === 'Account') navigation.navigate('Main', { screen: 'Account' });
    else if (destination === 'shipping' || destination === 'returns' || destination === 'privacy' || destination === 'terms')
      navigation.navigate('PolicyViewer', { type: destination });
    else navigation.navigate(destination);
  };
  const linkGroup = (title: string, links: readonly (readonly [string, Destination])[]) =>
    <View style={{ gap: 12 }}>
      <AppText accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBold, fontSize: 25, lineHeight: 29, color: theme.colors.ink, marginBottom: 4 }}>{title}</AppText>
      {links.map(([label, destination]) => <Pressable key={label} accessibilityRole="link" onPress={() => navigate(destination)}
        style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 34 }}>
        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: muted }} />
        <AppText style={{ flex: 1, fontFamily: theme.fonts.manropeRegular, fontSize: 14, lineHeight: 21, color: muted }}>{label}</AppText>
      </Pressable>)}
    </View>;

  return <View style={{ position: 'relative', overflow: 'hidden', backgroundColor: theme.colors.background,
    borderTopWidth: 1, borderTopColor: 'rgba(43, 37, 32, 0.10)' }}>
    <AmbientBackdrop variant="quiet" />
    <View style={{ position: 'relative', zIndex: 1, paddingHorizontal: 20, paddingTop: 40, paddingBottom: 30, gap: 32 }}>
      <View style={{ gap: 14 }}>
        <AppText style={{ fontFamily: theme.fonts.cormorantRegular, fontSize: 32, lineHeight: 37, color: theme.colors.ink, marginBottom: 5 }}>{brand}</AppText>
        {phone ? <View style={{ gap: 4, marginBottom: 2 }}>
          <AppText style={{ fontFamily: theme.fonts.manropeRegular, fontSize: 13, lineHeight: 19, color: '#6B625B' }}>Got Questions? Call us</AppText>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(`tel:${phone.replace(/[^+\d]/g, '')}`)}>
            <AppText selectable style={{ fontFamily: theme.fonts.manropeBold, fontSize: 20, lineHeight: 28, color: theme.colors.ink, fontVariant: ['tabular-nums'] }}>{phone}</AppText>
          </Pressable>
        </View> : null}
        {email ? <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(`mailto:${email}`)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Mail size={16} color={theme.colors.ink} strokeWidth={1.7} />
          <AppText selectable style={{ flex: 1, fontFamily: theme.fonts.manropeRegular, fontSize: 14, lineHeight: 21, color: muted }}>{email}</AppText>
        </Pressable> : null}
        {address ? <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <MapPin size={16} color={theme.colors.ink} strokeWidth={1.7} style={{ marginTop: 2 }} />
          <AppText selectable style={{ flex: 1, fontFamily: theme.fonts.manropeRegular, fontSize: 14, lineHeight: 22, color: muted }}>{address}</AppText>
        </View> : null}
        {socialLinks.length > 0 ? (
          <View style={{ marginTop: 6, gap: 12 }} accessibilityLabel="Follow us on social media">
            <AppText style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 11, lineHeight: 16, letterSpacing: 1.4, textTransform: 'uppercase', color: '#6B625B' }}>
              Follow Us
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
              {socialLinks.map((link) => (
                <Pressable
                  key={link.id}
                  accessibilityRole="link"
                  accessibilityLabel={socialLinkAccessibilityLabel(link.platform)}
                  hitSlop={8}
                  onPress={() => {
                    if (/^https?:\/\//i.test(link.url)) {
                      void Linking.openURL(link.url).catch(() => undefined);
                    }
                  }}
                  style={({ pressed }) => ({
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.72 : 1,
                    transform: [{ scale: pressed ? 1.1 : 1 }],
                  })}
                >
                  <SocialLinkIcon
                    platform={link.platform}
                    size={22}
                    brandColor
                  />
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </View>
      {linkGroup('My Account', accountLinks)}
      {linkGroup('Information', informationLinks)}
      <View style={{ borderTopWidth: 1, borderTopColor: line, paddingTop: 24, gap: 12, alignItems: 'center' }}>
        <AppText style={{ textAlign: 'center', fontFamily: theme.fonts.manropeRegular, fontSize: 13, lineHeight: 20, color: muted, fontVariant: ['tabular-nums'] }}>
          © All Rights Reserved | By <AppText style={{ fontFamily: theme.fonts.manropeMedium, fontSize: 13, lineHeight: 20, color: theme.colors.accent }}>{brand}.</AppText>
        </AppText>
        <View accessibilityLabel="Payment methods" style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          {paymentMethods.map(method => <View key={method.name} style={{ width: 54, height: 34, padding: 6, borderRadius: 4,
            borderWidth: 1, borderColor: '#E5E2DC', backgroundColor: theme.colors.white,
            shadowColor: theme.colors.ink, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.07, shadowRadius: 3, elevation: 1,
            alignItems: 'center', justifyContent: 'center' }}>
            <Image source={method.source} accessibilityLabel={method.name} style={{ width: 40, height: 20 }} resizeMode="contain" />
          </View>)}
        </View>
      </View>
    </View>
  </View>;
}
