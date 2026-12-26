import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';

const formatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export const formatInr = (paise: number) => `₹${formatter.format(Math.round(paise / 100))}`;

export type PriceDisplayProps = {
  /** Prices are integer paise, matching the storefront API. */
  price: number | null;
  originalPrice?: number | null;
  hasMultipleVariants?: boolean;
  startsFrom?: boolean;
  compact?: boolean;
  similar?: boolean;
  color?: 'default' | 'hero';
  style?: StyleProp<ViewStyle>;
};

export function PriceDisplay({ price, originalPrice, hasMultipleVariants = false, startsFrom = false, compact = false, similar = false, color = 'default', style }: PriceDisplayProps) {
  const hero = color === 'hero';
  if (price === null) return <AppText variant="bodyMedium" style={[{ color: hero ? theme.colors.creamText : theme.colors.inkSecondary }, compact && { fontSize: 12, lineHeight: 16 }]}>Price on request</AppText>;
  const discounted = originalPrice !== null && originalPrice !== undefined && originalPrice > price;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'nowrap', columnGap: compact ? 3 : 2, minWidth: 0 }, style]}>
      {(startsFrom || hasMultipleVariants) && <AppText variant="startsFrom" numberOfLines={1} style={{ flexShrink: 1, minWidth: 0, fontSize: similar ? 10 : compact ? 11 : 10, lineHeight: similar ? 13 : compact ? 14 : undefined, color: hero ? theme.colors.creamText : theme.colors.inkMuted, opacity: hero ? 0.8 : 1 }}>Starts from</AppText>}
      <AppText variant="price" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.9} style={[{ flexShrink: 0, color: hero ? theme.colors.creamText : theme.colors.price }, compact && { fontSize: 13, lineHeight: 16 }, similar && { fontSize: 12, lineHeight: 16, fontFamily: theme.fonts.manropeSemiBold }]}>{formatInr(price)}</AppText>
      {discounted && <AppText variant="startsFrom" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.9} style={{ flexShrink: 0, fontSize: similar ? 10 : compact ? 11 : 10, lineHeight: similar ? 13 : compact ? 14 : undefined, color: hero ? theme.colors.creamText : theme.colors.priceOriginalStrike, textDecorationLine: 'line-through', textDecorationColor: hero ? theme.colors.creamText : theme.colors.priceOriginalStrike, opacity: hero ? 0.75 : 1 }}>{formatInr(originalPrice)}</AppText>}
    </View>
  );
}
