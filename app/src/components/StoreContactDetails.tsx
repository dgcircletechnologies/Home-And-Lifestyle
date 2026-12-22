import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Clock, EnvelopeSimple, MapPin, Phone } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { StoreSettings } from '../types';
import { AppText } from './AppText';
export function StoreContactDetails({ settings, showHours = true }: { settings: StoreSettings | null; showHours?: boolean }) {
  if (!settings) return null;
  const rows = [
    { Icon: MapPin, label: 'Visit us', value: settings.publicAddress },
    { Icon: EnvelopeSimple, label: 'Email us', value: settings.supportEmail, url: settings.supportEmail ? `mailto:${settings.supportEmail}` : undefined },
    { Icon: Phone, label: 'Call us', value: settings.supportPhone, url: settings.supportPhone ? `tel:${settings.supportPhone.replace(/[^+\d]/g, '')}` : undefined },
    ...(showHours ? [{ Icon: Clock, label: 'Support hours', value: settings.businessHours }] : []),
  ].filter(row => row.value);
  if (!rows.length) return <AppText variant="body">Contact details will be available here soon.</AppText>;
  return <View style={{ gap: 10 }}>{rows.map(({ Icon, label, value, url }) => <Pressable key={label} disabled={!url}
    accessibilityRole={url ? 'link' : undefined} onPress={() => { if (url) void Linking.openURL(url); }}
    style={{ padding: 14, backgroundColor: theme.colors.surface,
      borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.lg }}>
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
      <Icon color={theme.colors.accent} size={16} weight="regular" />
      <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>{label}</AppText>
    </View>
    <AppText variant="body" style={{ marginTop: 6, marginLeft: 24, fontSize: 14, lineHeight: 21,
      color: url ? theme.colors.accent : theme.colors.inkSecondary, fontVariant: ['tabular-nums', 'lining-nums'] }}>{value}</AppText>
  </Pressable>)}</View>;
}
