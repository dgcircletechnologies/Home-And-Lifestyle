import React from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams, PolicyType } from '../navigation';
import { usePublicSettings } from '../hooks/usePublicSettings';
import { AppText } from '../components/AppText';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { PolicyLayout } from '../components/PolicyLayout';
import { PolicySection } from '../components/PolicySection';
import { StoreContactDetails } from '../components/StoreContactDetails';
export function ContactScreen() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const { settings, loading, error, refresh } = usePublicSettings();
  const links: { label: string; to: 'OrderList' | 'FAQ' | PolicyType }[] = [
    { label: 'My Orders', to: 'OrderList' }, { label: 'Frequently Asked Questions', to: 'FAQ' },
    { label: 'Shipping & Delivery Policy', to: 'shipping' }, { label: 'Cancellation & Returns', to: 'returns' },
  ];
  return <PolicyLayout eyebrow="WE’RE HERE TO HELP" title="Contact & Support" subtitle="A question about a piece, delivery or an order? Get in touch.">
    <PolicySection title="Reach us">
      {loading && !settings ? <LoadingState /> : error && !settings ? <ErrorState message={error} onRetry={() => void refresh()} /> : <StoreContactDetails settings={settings} />}
      <AppText variant="body" style={{ marginTop: 11 }}>For order questions, please include your order number so we can help faster.</AppText>
    </PolicySection>
    <PolicySection title="Helpful links"><View style={{ gap: 8 }}>{links.map(link => <Pressable key={link.label} accessibilityRole="link"
      onPress={() => link.to === 'OrderList' || link.to === 'FAQ' ? navigation.navigate(link.to) : navigation.navigate('PolicyViewer', { type: link.to as PolicyType })}
      style={{ padding: 15, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.lg, backgroundColor: theme.colors.surface,
        flexDirection: 'row', justifyContent: 'space-between' }}>
      <AppText variant="bodyMedium" style={{ flex: 1 }}>{link.label}</AppText><AppText variant="body" style={{ color: theme.colors.accent }}>↗</AppText>
    </Pressable>)}</View></PolicySection>
  </PolicyLayout>;
}
