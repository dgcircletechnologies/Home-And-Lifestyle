import React from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import type { Order } from '../types';
import { AppText } from './AppText';
import { formatIst } from './orderDisplay';

export type OrderStatusTimelineProps = { order: Pick<Order, 'id' | 'status' | 'createdAt' | 'statusHistory'> };
export function OrderStatusTimeline({ order }: OrderStatusTimelineProps) {
  const events = order.statusHistory?.length ? [...order.statusHistory].sort((a, b) =>
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id.localeCompare(b.id))
    : [{ id: `legacy-${order.id}`, toStatus: order.status,
      label: order.status.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, value => value.toUpperCase()),
      note: null, createdAt: order.createdAt }];
  return <View accessibilityLabel="Order status history" style={{ padding: 17,
    backgroundColor: theme.colors.surface, borderRadius: theme.radii.xl,
    borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card }}>
    <AppText variant="sectionHeading" style={{ fontSize: 18, lineHeight: 23, marginBottom: 12 }}>
      Order Status History</AppText>
    {events.map((event, index) => {
      const current = index === events.length - 1;
      return <View key={event.id} style={{ flexDirection: 'row', minHeight: current ? 40 : 54 }}>
        <View style={{ width: 16, alignItems: 'center' }}>
          <View style={{ width: 9, height: 9, borderRadius: 5, marginTop: 4, borderWidth: current ? 2.5 : 1,
            borderColor: current ? theme.colors.accent : theme.colors.price,
            backgroundColor: current ? theme.colors.surface : theme.colors.price }} />
          {!current ? <View style={{ width: 1, flex: 1, backgroundColor: theme.colors.borderStrong }} /> : null}
        </View>
        <View style={{ flex: 1, minWidth: 0, paddingLeft: 10, paddingBottom: current ? 0 : 12 }}>
          <AppText variant="cardTitle" style={{ fontSize: 13, lineHeight: 18, fontFamily: theme.fonts.manropeSemiBold,
            color: current ? theme.colors.accent : theme.colors.ink }}>{event.label}</AppText>
          <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 11.5, lineHeight: 16,
            marginTop: 2, fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatIst(event.createdAt, true)}</AppText>
          {event.note ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 11.5,
            lineHeight: 16, marginTop: 3 }}>{event.note}</AppText> : null}
        </View>
      </View>;
    })}
  </View>;
}
