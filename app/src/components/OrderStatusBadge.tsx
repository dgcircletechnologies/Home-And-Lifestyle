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
  const foreground = ['FAILED', 'CANCELLED', 'REJECTED'].includes(status) ? theme.colors.terracottaRed
    : ['DELIVERED', 'PAID', 'SUCCEEDED'].includes(status) ? theme.colors.eucalyptus
      : status === 'SHIPPED' ? theme.colors.slateBlue
        : ['PENDING', 'PENDING_PAYMENT', 'ON_HOLD', 'EXCEPTION', 'PAYMENT_EXCEPTION'].includes(status) ? theme.colors.warmAmber
          : theme.colors.caramelBrown;
  return <View style={{ alignSelf: 'flex-start', paddingVertical: 3 }}>
    <AppText variant="navLabel" style={{ color: foreground, fontFamily: theme.fonts.manropeSemiBold,
      fontSize: 14, lineHeight: 19 }}>{label}</AppText>
  </View>;
}
