import React, { useEffect, useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { EnvelopeSimple, MapPin } from 'phosphor-react-native';
import Svg, { Path } from 'react-native-svg';
import { theme } from '../config/theme';
import { usePublicSettings } from '../hooks/usePublicSettings';
import type { StoreStackParams } from '../navigation';
import { getSocialLinks, type PublicSocialLink } from '../services/socialLinksService';
import { AppText } from './AppText';
import { SocialLinkIcon, socialLinkAccessibilityLabel } from './SocialLinkIcons';

const creamMuted = 'rgba(244, 239, 230, 0.75)';
const creamSubtle = 'rgba(244, 239, 230, 0.75)';
const dividerLine = 'rgba(244, 239, 230, 0.14)';

const accountLinks = [
  ['My Account', 'Account'],
  ['Order History', 'OrderList'],
  ['Track Orders', 'OrderList'],
  ['Shipping', 'shipping'],
  ['Returns & Cancellation', 'returns'],
] as const;
const informationLinks = [
  ['Our Story', 'About'],
  ['The Journal', 'BlogList'],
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
      <AppText accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBold, fontSize: 25, lineHeight: 29, color: theme.colors.creamText, marginBottom: 4 }}>{title}</AppText>
      {links.map(([label, destination]) => <Pressable key={label} accessibilityRole="link" onPress={() => navigate(destination)}
        style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 34 }}>
        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: creamMuted }} />
        <AppText style={{ flex: 1, fontFamily: theme.fonts.manropeSemiBold, fontSize: 14, lineHeight: 21, color: creamMuted }}>{label}</AppText>
      </Pressable>)}
    </View>;

  return <View style={{ position: 'relative', overflow: 'hidden', backgroundColor: theme.colors.ink,
    borderTopWidth: 1, borderTopColor: dividerLine }}>
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Svg width="100%" height="100%" viewBox="0 0 390 850" preserveAspectRatio="xMidYMid slice">
        <Path d="M-12 240 C34 198 55 147 46 86 M25 207 C4 185 -4 167 -3 146 M35 182 C58 171 69 152 74 128" stroke={theme.colors.creamText} strokeWidth="1.6" opacity={0.07} fill="none" strokeLinecap="round" />
        <Path d="M-3 147 C14 137 25 142 29 155 C13 161 4 157 -3 147 Z M74 128 C60 127 49 136 49 151 C63 149 72 141 74 128 Z" fill={theme.colors.creamText} opacity={0.06} />
        <Path d="M405 560 C358 586 338 630 342 685 M379 576 C380 598 374 612 357 626 M345 660 C367 652 380 659 389 673" stroke={theme.colors.creamText} strokeWidth="1.5" opacity={0.07} fill="none" strokeLinecap="round" />
        <Path d="M357 626 C364 609 379 602 391 608 C387 622 375 631 357 626 Z M389 673 C372 676 359 671 354 658 C368 654 381 660 389 673 Z" fill={theme.colors.creamText} opacity={0.06} />
      </Svg>
    </View>
    <View style={{ position: 'relative', zIndex: 1, paddingHorizontal: 20, paddingTop: 40, paddingBottom: 30, gap: 32 }}>
      <View style={{ gap: 14 }}>
        <AppText style={{ fontFamily: theme.fonts.cormorantRegular, fontSize: 32, lineHeight: 37, color: theme.colors.creamText, marginBottom: 5 }}>{brand}</AppText>
        {phone ? <View style={{ gap: 4, marginBottom: 2 }}>
          <AppText style={{ fontFamily: theme.fonts.manropeMedium, fontSize: 13, lineHeight: 19, color: creamSubtle }}>Got Questions? Call us</AppText>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(`tel:${phone.replace(/[^+\d]/g, '')}`)}>
            <AppText selectable style={{ fontFamily: theme.fonts.manropeBold, fontSize: 20, lineHeight: 28, color: theme.colors.creamText, fontVariant: ['tabular-nums', 'lining-nums'] }}>{phone}</AppText>
          </Pressable>
        </View> : null}
        {email ? <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(`mailto:${email}`)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <EnvelopeSimple size={16} color={theme.colors.creamText} weight="regular" />
          <AppText selectable style={{ flex: 1, fontFamily: theme.fonts.manropeMedium, fontSize: 14, lineHeight: 21, color: creamMuted }}>{email}</AppText>
        </Pressable> : null}
        {address ? <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <MapPin size={16} color={theme.colors.creamText} weight="regular" style={{ marginTop: 2 }} />
          <AppText selectable style={{ flex: 1, fontFamily: theme.fonts.manropeMedium, fontSize: 14, lineHeight: 22, color: creamMuted }}>{address}</AppText>
        </View> : null}
        {socialLinks.length > 0 ? (
          <View style={{ marginTop: 6, gap: 12 }} accessibilityLabel="Follow us on social media">
            <AppText style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 11, lineHeight: 16, letterSpacing: 1.4, textTransform: 'uppercase', color: creamSubtle }}>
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
                    color={theme.colors.white}
                  />
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </View>
      {linkGroup('My Account', accountLinks)}
      {linkGroup('Information', informationLinks)}
      <View style={{ borderTopWidth: 1, borderTopColor: dividerLine, paddingTop: 24, gap: 12, alignItems: 'center' }}>
        <AppText style={{ textAlign: 'center', fontFamily: theme.fonts.manropeMedium, fontSize: 13, lineHeight: 20, color: creamMuted, fontVariant: ['tabular-nums', 'lining-nums'] }}>
          © All Rights Reserved | By <AppText style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 13, lineHeight: 20, color: theme.colors.sand }}>{brand}.</AppText>
        </AppText>
        <View accessibilityLabel="Payment methods" style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          {paymentMethods.map(method => <View key={method.name} style={{ width: 54, height: 34, padding: 6, borderRadius: 4,
            borderWidth: 1, borderColor: 'rgba(244, 239, 230, 0.22)', backgroundColor: theme.colors.white,
            alignItems: 'center', justifyContent: 'center' }}>
            <Image source={method.source} accessibilityLabel={method.name} style={{ width: 40, height: 20 }} resizeMode="contain" />
          </View>)}
        </View>
      </View>
    </View>
  </View>;
}
