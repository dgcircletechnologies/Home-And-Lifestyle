import React from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import type { Order } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';
import { StorefrontImage } from './StorefrontVisuals';
import { OrderStatusBadge } from './OrderStatusBadge';
import { canRetryPayment, formatIst } from './orderDisplay';

export type OrderCardProps = { order: Order; onView: (order: Order) => void;
  onRetry?: (order: Order) => void; retryBusy?: boolean };
export function OrderCard({ order, onView, onRetry, retryBusy = false }: OrderCardProps) {
  return <View style={{ backgroundColor: theme.colors.surface, padding: 16,
    borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.xl,
    ...theme.shadows.card }}>
    <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'space-between' }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText variant="navLabel" style={{ color: theme.colors.inkMuted,
          fontVariant: ['tabular-nums'] }}>Placed {formatIst(order.createdAt)}</AppText>
        <AppText variant="cardTitle" selectable style={{ fontVariant: ['tabular-nums'],
          flexShrink: 1, marginTop: 2 }}>{order.orderNumber}</AppText>
      </View>
      <AppText variant="price" style={{ flexShrink: 0, fontVariant: ['tabular-nums'] }}>
        {formatInr(order.totalPaise)}</AppText>
    </View>
    <View style={{ gap: 9, marginTop: 14 }}>
      {order.lines.slice(0, 3).map(line => <View key={line.id} style={{ flexDirection: 'row',
        alignItems: 'center', gap: 10 }}>
        <StorefrontImage image={line.image} alt={line.productName}
          style={{ width: 52, height: 52, aspectRatio: 1, borderRadius: theme.radii.sm }} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="navLabel" numberOfLines={2} style={{ fontFamily: theme.fonts.manropeSemiBold }}>
            {line.productName}</AppText>
          <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 11,
            fontVariant: ['tabular-nums'] }}>SKU {line.sku} · Qty {line.quantity}</AppText>
        </View>
      </View>)}
      {order.lines.length > 3 ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted }}>
        +{order.lines.length - 3} more pieces</AppText> : null}
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14 }}>
      <OrderStatusBadge status={order.status} />
      <OrderStatusBadge status={order.paymentStatus} payment />
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 15 }}>
      <AppButton variant="outline" size="sm" onPress={() => onView(order)}>View Details →</AppButton>
      {onRetry && canRetryPayment(order) ? <AppButton variant="accent" size="sm"
        loading={retryBusy} onPress={() => onRetry(order)}>Retry Payment</AppButton> : null}
    </View>
  </View>;
}
