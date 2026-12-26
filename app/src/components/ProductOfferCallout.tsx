import React from 'react';
import { View } from 'react-native';
import { Tag } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { ProductOffer } from '../types';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export type ProductOfferCalloutProps = { offer?: ProductOffer | null };
export function ProductOfferCallout({ offer }: ProductOfferCalloutProps) {
  if (!offer) return null;
  const label = offer.discountLabel ?? (offer.discountType === 'PERCENTAGE'
    ? `${offer.discountValue}% OFF` : `${formatInr(offer.discountValue * 100)} OFF`);
  const expiry = offer.endsAt ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric',
    timeZone: 'Asia/Kolkata' }).format(new Date(offer.endsAt)) : null;
  return <View style={{ marginTop: 13, paddingHorizontal: 14, paddingVertical: 12,
    backgroundColor: '#FFFFFF', borderRadius: 12,
    borderWidth: 1, borderColor: '#D5BCA1',
    borderLeftWidth: 4, borderLeftColor: '#8B5E3C',
    shadowColor: '#25221F', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.caramelBrown }}>
        <Tag color={theme.colors.white} size={12} weight="regular" />
        <AppText variant="navLabel" style={{ color: theme.colors.white, fontSize: 11,
          fontFamily: theme.fonts.manropeSemiBold, fontVariant: ['tabular-nums', 'lining-nums'] }}>{label}</AppText>
      </View>
      <AppText variant="cardTitle" style={{ flexShrink: 1, fontSize: 14 }}>{offer.title}</AppText>
    </View>
    {offer.description?.trim() ? <AppText variant="body" style={{ fontSize: 13, lineHeight: 19, marginTop: 6 }}>
      {offer.description.trim()}</AppText> : null}
    {expiry ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary, marginTop: 6 }}>
      Valid until {expiry}</AppText> : null}
  </View>;
}
