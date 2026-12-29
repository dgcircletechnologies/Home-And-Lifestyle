import React from 'react';
import { View } from 'react-native';
import { ShieldCheck } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { Cart } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { CartCouponTicket } from './CartCouponTicket';
import { Pressable } from 'react-native';
import { formatInr } from './PriceDisplay';

export type OrderSummaryCardProps = { summary: Cart; hasStockIssues: boolean;
  checkingOut?: boolean; disabled?: boolean; checkoutLabel?: string; showCoupon?: boolean;
  onCheckout: () => void; onCouponApplied?: (cart: Cart) => void; onViewOffers?: () => void };

function Line({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'baseline', gap: 10, paddingVertical: 4 }}>
    <AppText style={{ flex: 1, textAlign: 'left', fontFamily: theme.fonts.manropeRegular,
      fontSize: 12, lineHeight: 17, color: accent ? theme.colors.price : theme.colors.inkSecondary }}>{label}</AppText>
    <AppText style={{ flexShrink: 0, textAlign: 'right', fontFamily: theme.fonts.manropeSemiBold,
      fontSize: 12, lineHeight: 17, color: accent ? theme.colors.price : theme.colors.charcoal,
      fontVariant: ['tabular-nums', 'lining-nums'] }}>{value}</AppText>
  </View>;
}

export function OrderSummaryCard({ summary, hasStockIssues, checkingOut = false,
  disabled = false, checkoutLabel = 'Proceed to Checkout →', showCoupon = false,
  onCheckout, onCouponApplied, onViewOffers }: OrderSummaryCardProps) {
  const canCheckout = summary.canCheckout && !hasStockIssues && !checkingOut && !disabled;
  return <View style={{ padding: 16, borderRadius: theme.radii.lg,
    borderWidth: 1, borderColor: theme.colors.borderSubtle, backgroundColor: theme.colors.white,
    ...theme.shadows.card }}>
    <AppText style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 11, lineHeight: 15,
      letterSpacing: 1.5, textTransform: 'uppercase', color: theme.colors.inkSecondary }}>THE DETAILS</AppText>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
      justifyContent: 'space-between', gap: 8, marginTop: 4, marginBottom: 12 }}>
      <AppText accessibilityRole="header" style={{ flexShrink: 1, fontFamily: theme.fonts.cormorantSemiBold,
        fontSize: 26, lineHeight: 31, color: theme.colors.ink }}>Order summary</AppText>
      <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: theme.radii.pill,
        backgroundColor: 'rgba(229, 214, 196, 0.55)' }}>
        <AppText style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 12,
          lineHeight: 16, color: theme.colors.ink }}>{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</AppText>
      </View>
    </View>
    <Line label={`Subtotal (${summary.itemCount} ${summary.itemCount === 1 ? 'item' : 'items'})`}
      value={formatInr(summary.subtotalPaise)} />
    {summary.automaticDiscountPaise > 0 ? <Line label="Product savings"
      value={`−${formatInr(summary.automaticDiscountPaise)}`} accent /> : null}
    {summary.couponDiscountPaise > 0 ? <Line label="Coupon savings"
      value={`−${formatInr(summary.couponDiscountPaise)}`} accent /> : null}
    {summary.items.some(item => item.giftWrapSelected) ? <Line label="Gift Wrapping"
      value={formatInr(summary.giftWrapTotalPaise)} /> : null}
    <Line label="Shipping" value="Included" accent />
    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.borderSubtle,
      marginTop: 8, paddingTop: 12, flexDirection: 'row', alignItems: 'center',
      justifyContent: 'space-between', gap: 10 }}>
      <AppText style={{ flex: 1, fontFamily: theme.fonts.manropeSemiBold,
        fontSize: 16, lineHeight: 22, color: theme.colors.charcoal }}>Estimated Total</AppText>
      <AppText style={{ flexShrink: 0, fontFamily: theme.fonts.manropeBold,
        fontSize: 19, lineHeight: 25, fontVariant: ['tabular-nums', 'lining-nums'],
        color: theme.colors.price }}>{formatInr(summary.estimatedTotalPaise)}</AppText>
    </View>
    {showCoupon ? <View style={{ marginTop: 14 }}><CartCouponTicket summary={summary} onApplied={onCouponApplied} onOpenOffers={onViewOffers} /></View> : null}
    {hasStockIssues ? <AppText variant="navLabel" style={{ color: theme.colors.error,
      marginTop: 10 }}>Adjust or remove unavailable items before checkout.</AppText> : null}
    <View style={{ marginTop: showCoupon ? 12 : 19 }}>
      <AppButton variant="primary" size="lg" disabled={!canCheckout} loading={checkingOut}
        contentStyle={showCoupon ? { paddingVertical: 14 } : undefined}
        onPress={onCheckout} textStyle={{ fontFamily: theme.fonts.manropeSemiBold,
          fontSize: showCoupon ? 16 : undefined, fontWeight: showCoupon ? '600' : undefined,
          color: theme.colors.creamText }}>{checkoutLabel}</AppButton>
    </View>
    {showCoupon ? <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center',
      gap: 6, marginTop: 10 }}>
      <View style={{ marginTop: 2 }}><ShieldCheck size={14} weight="regular" color={theme.colors.inkSecondary} /></View>
      <AppText style={{ flexShrink: 1, textAlign: 'left', fontFamily: theme.fonts.manropeRegular,
        fontSize: 11, lineHeight: 16, color: theme.colors.inkSecondary }}>
        Prices &amp; stock verified at checkout · Secure Razorpay payment
      </AppText>
    </View> : summary.note ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted,
      fontSize: 11, lineHeight: 16, marginTop: 10 }}>{summary.note}</AppText> : null}
  </View>;
}
