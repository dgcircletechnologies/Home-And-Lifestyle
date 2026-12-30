import React from 'react';
import { Pressable, View } from 'react-native';
import { theme } from '../config/theme';
import type { Order } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';
import { StorefrontImage } from './StorefrontVisuals';
import { OrderStatusBadge } from './OrderStatusBadge';
import { canRetryPayment, formatIst } from './orderDisplay';

export type OrderCardProps = {
  order: Order;
  onView: (order: Order) => void;
  onRetry?: (order: Order) => void;
  retryBusy?: boolean;
  canReturn?: boolean;
  onCancel?: (order: Order) => void;
  onReturn?: (order: Order) => void;
};

const actionContent = { minHeight: 36, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 };
const actionText = { fontSize: 12.5, lineHeight: 16, fontFamily: theme.fonts.manropeMedium };

export function OrderCard({
  order,
  onView,
  onRetry,
  retryBusy = false,
  canReturn = false,
  onCancel,
  onReturn,
}: OrderCardProps) {
  const pieceCount = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  const showRetry = Boolean(onRetry && canRetryPayment(order));
  const showCancel = Boolean(order.canCancel && onCancel);
  const showReturn = Boolean(canReturn && onReturn);

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.radii.xl,
        ...theme.shadows.card,
      }}
    >
      <View style={{ padding: 14, backgroundColor: theme.colors.cream, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
        <View style={{ minWidth: 0 }}>
          <AppText
            variant="navLabel"
            style={{ fontSize: 10.5, lineHeight: 14, letterSpacing: 1.4, textTransform: 'uppercase', color: '#887D70' }}
          >
            Order ID
          </AppText>
          <AppText
            variant="cardTitle"
            selectable
            style={{
              fontFamily: theme.fonts.manropeSemiBold,
              fontSize: 15.5,
              lineHeight: 20,
              color: '#25221F',
              fontVariant: ['tabular-nums', 'lining-nums'],
              marginTop: 2,
            }}
          >
            {order.orderNumber}
          </AppText>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          <OrderStatusBadge status={order.status} />
          <OrderStatusBadge status={order.paymentStatus} payment />
        </View>

        <View
          style={{
            flexDirection: 'row',
            gap: 8,
            marginTop: 10,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <AppText style={{ fontFamily: theme.fonts.manropeMedium, fontSize: 11, lineHeight: 14, color: '#887D70', textTransform: 'uppercase' }}>
              Date
            </AppText>
            <AppText
              numberOfLines={1}
              style={{
                fontFamily: theme.fonts.manropeMedium,
                fontSize: 12.5,
                lineHeight: 17,
                color: '#25221F',
                fontVariant: ['tabular-nums', 'lining-nums'],
                marginTop: 2,
              }}
            >
              {formatIst(order.createdAt)}
            </AppText>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <AppText style={{ fontFamily: theme.fonts.manropeMedium, fontSize: 11, lineHeight: 14, color: '#887D70', textTransform: 'uppercase' }}>
              Total
            </AppText>
            <AppText
              numberOfLines={1}
              style={{
                fontFamily: theme.fonts.manropeSemiBold,
                fontSize: 13,
                lineHeight: 17,
                color: '#4C341E',
                fontVariant: ['tabular-nums', 'lining-nums'],
                marginTop: 2,
              }}
            >
              {formatInr(order.totalPaise)}
            </AppText>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <AppText style={{ fontFamily: theme.fonts.manropeMedium, fontSize: 11, lineHeight: 14, color: '#887D70', textTransform: 'uppercase' }}>
              Items
            </AppText>
            <AppText
              numberOfLines={1}
              style={{
                fontFamily: theme.fonts.manropeMedium,
                fontSize: 12.5,
                lineHeight: 17,
                color: '#25221F',
                fontVariant: ['tabular-nums', 'lining-nums'],
                marginTop: 2,
              }}
            >
              {pieceCount} {pieceCount === 1 ? 'piece' : 'pieces'}
            </AppText>
          </View>
        </View>
      </View>

      <View style={{ padding: 14 }}>
        {order.lines.length <= 1 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {order.lines[0] ? (
              <StorefrontImage
                image={order.lines[0].image}
                alt={order.lines[0].productName}
                style={{ width: 68, height: 68, aspectRatio: 1, borderRadius: 12 }}
              />
            ) : null}
            <View style={{ flex: 1, minWidth: 0 }}>
              <AppText variant="navLabel" numberOfLines={2} style={{ fontSize: 14, lineHeight: 19, fontFamily: theme.fonts.manropeSemiBold, color: '#25221F' }}>
                {order.lines[0]?.productName ?? 'Order details'}
              </AppText>
              {order.lines[0] ? (
                <AppText
                  variant="navLabel"
                  style={{ color: '#887D70', fontSize: 12, lineHeight: 17, marginTop: 2, fontVariant: ['tabular-nums', 'lining-nums'] }}
                >
                  SKU {order.lines[0].sku} · Qty {order.lines[0].quantity}
                </AppText>
              ) : null}
            </View>
          </View>
        ) : (
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {order.lines.slice(0, 4).map((line, index) => {
                const hiddenCount = order.lines.length - 4;
                const showOverlay = index === 3 && hiddenCount > 0;
                return (
                  <View key={line.id} style={{ position: 'relative', width: 64, height: 64, borderRadius: 12, overflow: 'hidden', backgroundColor: '#EFE5D8' }}>
                    <StorefrontImage
                      image={line.image}
                      alt={line.productName}
                      style={{ width: 64, height: 64, aspectRatio: 1 }}
                    />
                    {showOverlay ? (
                      <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(37, 34, 31, 0.65)', alignItems: 'center', justifyContent: 'center' }}>
                        <AppText style={{ color: '#FFFFFF', fontSize: 12, fontFamily: theme.fonts.manropeSemiBold, fontVariant: ['tabular-nums', 'lining-nums'] }}>
                          +{hiddenCount}
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
            <View style={{ marginTop: 10 }}>
              <AppText variant="navLabel" numberOfLines={1} style={{ fontSize: 14, lineHeight: 19, fontFamily: theme.fonts.manropeSemiBold, color: '#25221F' }}>
                {order.lines[0].productName}
              </AppText>
              <AppText
                variant="navLabel"
                style={{ color: '#887D70', fontSize: 12, lineHeight: 17, marginTop: 2, fontVariant: ['tabular-nums', 'lining-nums'] }}
              >
                Qty {order.lines[0].quantity} · +{order.lines.length - 1} more {order.lines.length - 1 === 1 ? 'item' : 'items'}
              </AppText>
            </View>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          {showRetry ? (
            <>
              <AppButton
                variant="primary"
                size="sm"
                style={{ flex: 1 }}
                contentStyle={actionContent}
                textStyle={{ ...actionText, color: theme.colors.white }}
                loading={retryBusy}
                onPress={() => onRetry?.(order)}
              >
                Retry Payment
              </AppButton>
              <AppButton
                variant="outline"
                size="sm"
                style={{ flex: 1 }}
                contentStyle={{ ...actionContent, borderColor: '#D5BCA1', backgroundColor: '#FFFFFF' }}
                textStyle={{ ...actionText, color: '#4C341E' }}
                onPress={() => onView(order)}
              >
                View Details
              </AppButton>
            </>
          ) : (
            <AppButton
              variant="primary"
              size="sm"
              style={{ flex: 1 }}
              contentStyle={actionContent}
              textStyle={{ ...actionText, color: theme.colors.white }}
              onPress={() => onView(order)}
            >
              View Details
            </AppButton>
          )}
        </View>

        {showCancel || showReturn ? (
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 18, marginTop: 10 }}>
            {showCancel ? (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => onCancel?.(order)}>
                <AppText
                  style={{
                    fontFamily: theme.fonts.manropeMedium,
                    fontSize: 12.5,
                    lineHeight: 16,
                    color: '#DC2626',
                    textDecorationLine: 'underline',
                  }}
                >
                  Cancel Order
                </AppText>
              </Pressable>
            ) : null}
            {showReturn ? (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => onReturn?.(order)}>
                <AppText
                  style={{
                    fontFamily: theme.fonts.manropeMedium,
                    fontSize: 12.5,
                    lineHeight: 16,
                    color: '#887D70',
                    textDecorationLine: 'underline',
                  }}
                >
                  Return Items
                </AppText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}
