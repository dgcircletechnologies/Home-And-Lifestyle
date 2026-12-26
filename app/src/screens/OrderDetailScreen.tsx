import React, { useCallback, useState } from 'react';
import { Linking, RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { useOrderRetry } from '../hooks/useOrderRetry';
import { orderApi } from '../services/orderApi';
import { useAuth } from '../state/AuthContext';
import type { Order } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { useTabBarClearance } from '../components/TabBar';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { OrderStatusTimeline } from '../components/OrderStatusTimeline';
import { addressSnapshot, canRetryPayment, formatIst } from '../components/orderDisplay';
import { formatInr, PriceDisplay } from '../components/PriceDisplay';
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal';
import { StorefrontImage } from '../components/StorefrontVisuals';
import { OrderReturns } from '../components/OrderReturns';
import { CancelOrderModal } from '../components/CancelOrderModal';
import { EditorialHeading } from '../components/EditorialHeading';

const card = { backgroundColor: theme.colors.surface, padding: 16, borderRadius: theme.radii.xl,
  borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card };
function DetailRow({ label, value, saving = false }: { label: string; value: string; saving?: boolean }) {
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline',
    gap: 10, paddingVertical: 5 }}>
    <AppText variant="navLabel" style={{ flex: 1, minWidth: 0, color: theme.colors.inkSecondary }}>{label}</AppText>
    <AppText variant="navLabel" style={{ flexShrink: 1, textAlign: 'right',
      color: saving ? theme.colors.price : theme.colors.ink,
      fontFamily: theme.fonts.manropeSemiBold, fontVariant: ['tabular-nums', 'lining-nums'] }}>{value}</AppText>
  </View>;
}
function AddressBlock({ title, snapshot }: { title: string; snapshot: unknown }) {
  const address = addressSnapshot(snapshot);
  return <View style={card}>
    <AppText variant="sectionHeading" style={{ fontSize: 26, lineHeight: 31, marginBottom: 8 }}>{title}</AppText>
    {address ? <>
      {address.name ? <AppText variant="cardTitle">{address.name}</AppText> : null}
      {address.lines.map((line, index) => <AppText key={`${line}-${index}`} variant="navLabel"
        style={{ color: theme.colors.inkSecondary }}>{line}</AppText>)}
      {address.phone ? <AppText variant="navLabel" style={{ marginTop: 4,
        color: theme.colors.inkSecondary, fontVariant: ['tabular-nums', 'lining-nums'] }}>+91 {address.phone}</AppText> : null}
    </> : <AppText variant="navLabel">Address details unavailable.</AppText>}
  </View>;
}

export function OrderDetailScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'OrderDetail'>>();
  const auth = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const customer = auth.user?.role === 'CUSTOMER';
  const load = useCallback(async (refresh = false) => {
    if (!customer) return;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try { setOrder(await orderApi.getOrderById(route.params.orderId)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Order could not be loaded.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [customer, route.params.orderId]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const retry = useOrderRetry(async result => {
    await load(true);
    navigation.navigate('PaymentResult', result);
  });
  const tracking = order?.shipments?.filter(shipment => shipment.carrier || shipment.trackingNumber
    || shipment.trackingUrl) ?? [];
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="Order Details" items={[
      { label: 'My Orders', onPress: () => navigation.navigate('OrderList') },
      { label: order?.orderNumber ?? 'Order Details' },
    ]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {auth.isRestoring ? <LoadingState label="Loading your order…" />
        : !customer ? <View style={{ padding: 16, gap: 12 }}>
            <AppText variant="sectionHeading">Sign in to view this order</AppText>
            <AppButton variant="primary" onPress={() => navigation.navigate('Login',
              { returnTo: { screen: 'OrderDetail', params: { orderId: route.params.orderId } } })}>
              Sign In</AppButton>
          </View>
          : loading && !order ? <LoadingState label="Loading your order…" />
            : error && !order ? <ErrorState title="Unable to load order" message={error}
                onRetry={() => { void load(); }} />
              : order ? <ScrollView showsVerticalScrollIndicator={false}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
                    tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
                  contentContainerStyle={{ padding: 16, paddingBottom: tabBarClearance, gap: 15 }}>
                  <View>
                    <AppText variant="eyebrow">YOUR ORDER</AppText>
                    <EditorialHeading title="Order Details" />
                    <AppText variant="pageHeading" selectable accessibilityRole="header"
                      style={{ flexShrink: 1, minWidth: 0, fontFamily: theme.fonts.manropeBold,
                        fontSize: 19, lineHeight: 25, fontVariant: ['tabular-nums', 'lining-nums'] }}>
                      {order.orderNumber}</AppText>
                    <AppText variant="navLabel" style={{ color: theme.colors.inkMuted,
                      fontVariant: ['tabular-nums', 'lining-nums'] }}>Placed {formatIst(order.createdAt)}</AppText>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 10 }}>
                      <View><AppText variant="navLabel" style={{ color: theme.colors.softGrey }}>Order Status</AppText>
                        <OrderStatusBadge status={order.status} /></View>
                      <View><AppText variant="navLabel" style={{ color: theme.colors.softGrey }}>Payment Status</AppText>
                        <OrderStatusBadge status={order.paymentStatus} payment /></View>
                    </View>
                  </View>
                  {error || retry.error ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.error }}>{retry.error || error}</AppText> : null}
                  {canRetryPayment(order) ? <AppButton variant="accent"
                    loading={retry.busyId === order.id}
                    onPress={() => { void retry.retry(order.id); }}>Retry Payment</AppButton> : null}
                  {order.canCancel ? <AppButton variant="outline" onPress={() => setCancelOpen(true)}>Cancel Order</AppButton> : null}
                  <OrderStatusTimeline order={order} />
                  {tracking.map(shipment => <View key={shipment.id} style={{ ...card,
                    backgroundColor: theme.colors.surfaceMuted }}>
                    <AppText variant="sectionHeading" style={{ fontSize: 26, lineHeight: 31 }}>
                      Tracking & Courier</AppText>
                    {shipment.carrier ? <DetailRow label="Courier" value={shipment.carrier} /> : null}
                    {shipment.trackingNumber ? <DetailRow label="Tracking ID" value={shipment.trackingNumber} /> : null}
                    {shipment.dispatchedAt ? <DetailRow label="Dispatched"
                      value={formatIst(shipment.dispatchedAt)} /> : null}
                    {shipment.estimatedDeliveryAt ? <DetailRow label="Estimated Delivery"
                      value={formatIst(shipment.estimatedDeliveryAt)} /> : null}
                    {shipment.trackingUrl?.startsWith('https://') ? <AppButton variant="outline"
                      onPress={() => { void Linking.openURL(shipment.trackingUrl!).catch(() =>
                        setError('Tracking link could not be opened.')); }}>Track Package →</AppButton> : null}
                  </View>)}
                  <View style={card}>
                    <AppText variant="sectionHeading" style={{ fontSize: 26, lineHeight: 31 }}>
                      Pieces in This Order</AppText>
                    {order.lines.map(line => <View key={line.id} style={{ paddingVertical: 12,
                      borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                      <View style={{ flexDirection: 'row', gap: 11, alignItems: 'flex-start' }}>
                        <StorefrontImage image={line.image} alt={line.productName}
                          style={{ width: 72, height: 72, aspectRatio: 1,
                            borderRadius: theme.radii.md }} />
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <AppText variant="cardTitle">{line.productName}</AppText>
                          <AppText variant="navLabel" selectable style={{ color: theme.colors.inkMuted,
                            fontSize: 11, fontVariant: ['tabular-nums', 'lining-nums'] }}>SKU {line.sku} · Qty {line.quantity}</AppText>
                          {line.attributes?.length ? <AppText variant="navLabel"
                            style={{ color: theme.colors.inkSecondary, fontSize: 11 }}>
                            {line.attributes.filter(pair => pair.title && pair.value)
                              .map(pair => `${pair.title}: ${pair.value}`).join(' · ')}</AppText> : null}
                          <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'nowrap' }}>
                            <PriceDisplay price={line.effectiveUnitPricePaise}
                              originalPrice={line.unitPricePaise > line.effectiveUnitPricePaise
                                ? line.unitPricePaise : null} />
                            <AppText numberOfLines={1} style={{ marginLeft: 4, fontSize: 12, color: theme.colors.softGrey }}>each</AppText>
                          </View>
                        </View>
                        <AppText variant="price" style={{ flexShrink: 1, textAlign: 'right',
                          fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatInr(line.totalPaise)}</AppText>
                      </View>
                      {line.giftWrapEnabled ? <View style={{ marginTop: 9, padding: 10,
                        borderRadius: theme.radii.md, backgroundColor: theme.colors.surfaceMuted }}>
                        <AppText variant="navLabel" style={{ color: theme.colors.accent,
                          fontFamily: theme.fonts.manropeSemiBold }}>Gift Wrapped · {formatInr(line.giftWrapFeePaise)}</AppText>
                        {line.giftMessage ? <AppText variant="navLabel" style={{ marginTop: 4 }}>
                          Custom Gift Message: {line.giftMessage}</AppText> : null}
                      </View> : null}
                    </View>)}
                  </View>
                  <OrderReturns orderId={order.id} orderTotalPaise={order.totalPaise}
                    initialOpen={route.params.openReturn}
                    onSubmitted={route.params.openReturn ? () => navigation.navigate('OrderList') : undefined} />
                  <AddressBlock title="Shipping Address" snapshot={order.shippingAddress} />
                  <AddressBlock title="Billing Address" snapshot={order.billingAddress} />
                  <View style={card}>
                    <AppText variant="sectionHeading" style={{ fontSize: 26, lineHeight: 31,
                      marginBottom: 8 }}>Price Details</AppText>
                    <DetailRow label="Subtotal" value={formatInr(order.subtotalPaise)} />
                    {order.automaticDiscountPaise > 0 ? <DetailRow label="Product Discount"
                      value={`−${formatInr(order.automaticDiscountPaise)}`} saving /> : null}
                    {order.couponDiscountPaise > 0 ? <DetailRow
                      label={`Coupon Discount${order.couponCode ? ` · ${order.couponCode}` : ''}`}
                      value={`−${formatInr(order.couponDiscountPaise)}`} saving /> : null}
                    {order.discountPaise > 0 && !order.automaticDiscountPaise && !order.couponDiscountPaise
                      ? <DetailRow label="Discount" value={`−${formatInr(order.discountPaise)}`} saving /> : null}
                    {order.giftFeePaise > 0 ? <DetailRow label="Gift Wrapping"
                      value={formatInr(order.giftFeePaise)} /> : null}
                    <DetailRow label="Shipping" value="Shipping included in cost" />
                    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border, marginTop: 8, paddingTop: 9 }}>
                      <DetailRow label={order.paymentStatus === 'PAID' ? 'Total Paid' : 'Total'}
                        value={formatInr(order.totalPaise)} />
                    </View>
                  </View>
                  {order.payments.find(payment => payment.providerPaymentId)?.providerPaymentId
                    ? <View style={card}>
                        <AppText variant="navLabel" style={{ color: theme.colors.inkMuted }}>Razorpay Payment ID</AppText>
                        <AppText variant="navLabel" selectable style={{ flexShrink: 1,
                          fontVariant: ['tabular-nums', 'lining-nums'] }}>
                          {order.payments.find(payment => payment.providerPaymentId)?.providerPaymentId}</AppText>
                      </View> : null}
                  <AppButton onPress={() => navigation.navigate('OrderList')}>View My Orders</AppButton>
                </ScrollView> : null}
    </View>
    <RazorpayCheckoutModal launch={retry.launch} onEvent={event => { void retry.onEvent(event); }} />
    {cancelOpen && order ? <CancelOrderModal orderId={order.id} paidPaise={order.paidAmountPaise ?? 0}
      onClose={() => setCancelOpen(false)} onCancelled={async () => { await load(true); }} /> : null}
  </View>;
}
