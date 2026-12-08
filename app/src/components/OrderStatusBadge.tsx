import React from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import { AppText } from './AppText';

export type OrderStatusBadgeProps = { status: string; payment?: boolean };
const orders: Record<string, string> = {
  NEW: 'Confirmed', ACCEPTED: 'Accepted', PROCESSING: 'Processing', READY_TO_SHIP: 'Packed',
  SHIPPED: 'Shipped', DELIVERED: 'Delivered', PENDING_PAYMENT: 'Pending Payment',
  ON_HOLD: 'On Hold', CANCELLED: 'Cancelled', REJECTED: 'Rejected',
  PAYMENT_EXCEPTION: 'Needs Attention',
};
const payments: Record<string, string> = { PAID: 'Paid', SUCCEEDED: 'Paid', PENDING: 'Pending',
  FAILED: 'Failed', EXCEPTION: 'Needs Attention' };
export function OrderStatusBadge({ status, payment = false }: OrderStatusBadgeProps) {
  const label = (payment ? payments : orders)[status] ?? status.toLowerCase().replace(/_/g, ' ')
    .replace(/\b\w/g, character => character.toUpperCase());
  const danger = ['FAILED', 'CANCELLED', 'REJECTED'].includes(status);
  const good = ['PAID', 'SUCCEEDED', 'NEW', 'ACCEPTED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED'].includes(status);
  const foreground = danger ? theme.colors.error : good ? theme.colors.price : theme.colors.warning;
  return <View style={{ alignSelf: 'flex-start', borderRadius: theme.radii.pill,
    paddingHorizontal: 10, paddingVertical: 5, backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1, borderColor: theme.colors.border }}>
    <AppText variant="navLabel" style={{ color: foreground, fontFamily: theme.fonts.manropeSemiBold,
      fontSize: 11, lineHeight: 16 }}>{label}</AppText>
  </View>;
}
