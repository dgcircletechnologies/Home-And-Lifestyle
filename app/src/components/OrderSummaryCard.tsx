import React from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import type { Cart } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export type OrderSummaryCardProps = { summary: Cart; hasStockIssues: boolean;
  checkingOut?: boolean; disabled?: boolean; checkoutLabel?: string;
  onCheckout: () => void; onContinueShopping: () => void };
function Line({ label, value, saving = false }: { label: string; value: string; saving?: boolean }) {
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'baseline', gap: 14, paddingVertical: 5 }}>
    <AppText variant="navLabel" style={{ flex: 1, textAlign: 'left',
      color: saving ? theme.colors.price : theme.colors.inkSecondary }}>{label}</AppText>
    <AppText variant="navLabel" style={{ flexShrink: 0, textAlign: 'right',
      color: saving ? theme.colors.price : theme.colors.ink,
      fontFamily: theme.fonts.manropeSemiBold, fontVariant: ['tabular-nums'] }}>{value}</AppText>
  </View>;
}
export function OrderSummaryCard({ summary, hasStockIssues, checkingOut = false,
  disabled = false, checkoutLabel = 'Proceed to Checkout →',
  onCheckout, onContinueShopping }: OrderSummaryCardProps) {
  const canCheckout = summary.canCheckout && !hasStockIssues && !checkingOut && !disabled;
  return <View style={{ padding: 18, borderRadius: theme.radii.xl,
    borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface,
    ...theme.shadows.card }}>
    <AppText variant="eyebrow">THE DETAILS</AppText>
    <AppText variant="sectionHeading" style={{ fontSize: 31, lineHeight: 36, marginTop: 2,
      marginBottom: 15 }}>Order Summary</AppText>
    <Line label={`Subtotal · ${summary.itemCount} ${summary.itemCount === 1 ? 'item' : 'items'}`}
      value={formatInr(summary.subtotalPaise)} />
    {summary.automaticDiscountPaise > 0 ? <Line label="Product Discount"
      value={`−${formatInr(summary.automaticDiscountPaise)}`} saving /> : null}
    {summary.couponDiscountPaise > 0 ? <Line label="Coupon Discount"
      value={`−${formatInr(summary.couponDiscountPaise)}`} saving /> : null}
    {summary.giftWrapTotalPaise > 0 ? <Line label="Gift Wrapping"
      value={formatInr(summary.giftWrapTotalPaise)} /> : null}
    <Line label="Shipping" value="Shipping included in cost" />
    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border,
      marginTop: 11, paddingTop: 11, flexDirection: 'row', alignItems: 'baseline',
      justifyContent: 'space-between', gap: 12 }}>
      <AppText variant="cardTitle" style={{ fontSize: 17 }}>Total</AppText>
      <AppText variant="price" style={{ fontSize: 21, lineHeight: 28,
        fontVariant: ['tabular-nums'], color: theme.colors.ink }}>{formatInr(summary.estimatedTotalPaise)}</AppText>
    </View>
    {hasStockIssues ? <AppText variant="navLabel" style={{ color: theme.colors.error,
      marginTop: 10 }}>Adjust or remove unavailable items before checkout.</AppText> : null}
    <View style={{ gap: 8, marginTop: 19 }}>
      <AppButton variant="primary" disabled={!canCheckout} loading={checkingOut}
        onPress={onCheckout}>{checkoutLabel}</AppButton>
      <AppButton variant="ghost" onPress={onContinueShopping}>Continue Shopping</AppButton>
    </View>
    {summary.note ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted,
      fontSize: 11, lineHeight: 17, marginTop: 11 }}>{summary.note}</AppText> : null}
  </View>;
}
