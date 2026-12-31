import React, { useCallback, useState } from 'react';
import { Linking, Modal, Pressable, RefreshControl, ScrollView, Share, View } from 'react-native';
import { DownloadSimple, Gift, X } from 'phosphor-react-native';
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
import { BrandedLoader } from '../components/BrandedLoader';
import { ErrorState } from '../components/ErrorState';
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
    <AppText variant="sectionHeading" style={{ fontSize: 22, lineHeight: 27, paddingBottom: 8, marginBottom: 10,
      borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>{title}</AppText>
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
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const customer = auth.user?.role === 'CUSTOMER';
  const initialLoading = auth.isRestoring || (customer && loading && !order);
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
  const canDownloadInvoice = Boolean(order && (order.paymentStatus === 'PAID'
    || ['CONFIRMED', 'ACCEPTED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status)));
  const shareInvoice = async () => {
    if (!order) return;
    const linesText = order.lines
      .map(l => `• ${l.productName} (Qty ${l.quantity}) — ${formatInr(l.effectiveUnitPricePaise * l.quantity)}`)
      .join('\n');
    const summary = [
      `Home & Lifestyle India — Order Invoice`,
      `Order ID: ${order.orderNumber}`,
      `Date: ${formatIst(order.createdAt)}`,
      `Payment: ${order.paymentStatus}`,
      '',
      linesText,
      '',
      `Item Total: ${formatInr(order.subtotalPaise)}`,
      order.automaticDiscountPaise > 0 ? `Product Discount: −${formatInr(order.automaticDiscountPaise)}` : null,
      order.couponDiscountPaise > 0 ? `Coupon${order.couponCode ? ` (${order.couponCode})` : ''}: −${formatInr(order.couponDiscountPaise)}` : null,
      order.giftFeePaise > 0 ? `Gift Wrapping: ${formatInr(order.giftFeePaise)}` : null,
      `Shipping: ${order.shippingPaise > 0 ? formatInr(order.shippingPaise) : 'Free'}`,
      `${order.paymentStatus === 'PAID' ? 'Total Paid' : 'Order Total'}: ${formatInr(order.totalPaise)}`,
    ].filter(Boolean).join('\n');
    try { await Share.share({ message: summary, title: `Invoice ${order.orderNumber}` }); } catch {}
  };
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="Order Details" items={[
      { label: 'My Orders', onPress: () => navigation.navigate('OrderList') },
      { label: order?.orderNumber ?? 'Order Details' },
    ]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {initialLoading ? null
        : !customer ? <View style={{ padding: 16, gap: 12 }}>
            <AppText variant="sectionHeading">Sign in to view this order</AppText>
            <AppButton variant="primary" onPress={() => navigation.navigate('Login',
              { returnTo: { screen: 'OrderDetail', params: { orderId: route.params.orderId } } })}>
              Sign In</AppButton>
          </View>
          : error && !order ? <ErrorState title="Unable to load order" message={error}
                onRetry={() => { void load(); }} />
              : order ? <ScrollView showsVerticalScrollIndicator={false}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
                    tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
                  contentContainerStyle={{ padding: 16, paddingBottom: tabBarClearance, gap: 15 }}>
                  <View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <AppText variant="eyebrow">YOUR ORDER</AppText>
                        <EditorialHeading title="Order Details" />
                        <AppText variant="pageHeading" selectable accessibilityRole="header"
                          style={{ flexShrink: 1, minWidth: 0, fontFamily: theme.fonts.manropeBold,
                            fontSize: 19, lineHeight: 25, fontVariant: ['tabular-nums', 'lining-nums'] }}>
                          {order.orderNumber}</AppText>
                        <AppText variant="navLabel" style={{ color: theme.colors.inkMuted,
                          fontVariant: ['tabular-nums', 'lining-nums'] }}>Placed {formatIst(order.createdAt)}</AppText>
                      </View>
                      {canDownloadInvoice ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Download Invoice"
                          onPress={() => setInvoiceOpen(true)}
                          style={({ pressed }) => ({
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            height: 32,
                            paddingHorizontal: 12,
                            borderRadius: 999,
                            borderWidth: 1,
                            borderColor: pressed ? '#8B5E3C' : '#D5BCA1',
                            backgroundColor: pressed ? '#FAF6F1' : '#FFFFFF',
                            flexShrink: 0,
                            transform: [{ scale: pressed ? 0.97 : 1 }],
                          })}
                        >
                          <DownloadSimple size={14} color="#4C341E" weight="regular" />
                          <AppText style={{ fontSize: 12.5, fontWeight: '500', color: '#4C341E' }}>Invoice</AppText>
                        </Pressable>
                      ) : null}
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 14 }}>
                      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                        <AppText variant="navLabel" style={{ fontSize: 11, lineHeight: 14, color: theme.colors.softGrey }}>
                          Order Status</AppText>
                        <OrderStatusBadge status={order.status} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                        <AppText variant="navLabel" style={{ fontSize: 11, lineHeight: 14, color: theme.colors.softGrey }}>
                          Payment Status</AppText>
                        <OrderStatusBadge status={order.paymentStatus} payment />
                      </View>
                      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                        <AppText variant="navLabel" style={{ fontSize: 11, lineHeight: 14, color: theme.colors.softGrey }}>
                          Order Total</AppText>
                        <AppText variant="navLabel" style={{ fontSize: 13.5, lineHeight: 18,
                          fontFamily: theme.fonts.manropeBold, color: '#4C341E',
                          fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatInr(order.totalPaise)}</AppText>
                      </View>
                    </View>
                  </View>
                  {error || retry.error ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.error }}>{retry.error || error}</AppText> : null}
                  {canRetryPayment(order) ? <AppButton variant="primary"
                    loading={retry.busyId === order.id}
                    onPress={() => { void retry.retry(order.id); }}>Retry Payment</AppButton> : null}
                  {order.canCancel ? <Pressable accessibilityRole="button" onPress={() => setCancelOpen(true)}
                    style={{ alignSelf: 'center', paddingVertical: 4 }}>
                    <AppText style={{ fontFamily: theme.fonts.manropeMedium, fontSize: 12.5, color: '#DC2626',
                      textDecorationLine: 'underline' }}>Cancel Order</AppText>
                  </Pressable> : null}
                  <OrderStatusTimeline order={order} />
                  {tracking.map(shipment => <View key={shipment.id} style={{ ...card,
                    backgroundColor: '#FFFFFF', borderColor: '#DFD0BC' }}>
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
                        </View>
                        <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
                            {line.unitPricePaise > line.effectiveUnitPricePaise ? <AppText variant="startsFrom"
                              style={{ fontSize: 11, color: theme.colors.priceOriginalStrike,
                                textDecorationLine: 'line-through', textDecorationColor: theme.colors.priceOriginalStrike,
                                fontVariant: ['tabular-nums', 'lining-nums'] }}>
                              {formatInr(line.unitPricePaise * line.quantity)}</AppText> : null}
                            <AppText variant="price" style={{ textAlign: 'right', color: '#4C341E',
                              fontVariant: ['tabular-nums', 'lining-nums'] }}>
                              {formatInr(line.effectiveUnitPricePaise * line.quantity)}</AppText>
                          </View>
                          {line.quantity > 1 ? <AppText variant="navLabel"
                            style={{ fontSize: 11, color: theme.colors.inkMuted,
                              fontVariant: ['tabular-nums', 'lining-nums'] }}>
                            {formatInr(line.effectiveUnitPricePaise)} × {line.quantity}</AppText> : null}
                        </View>
                      </View>
                      {line.giftWrapEnabled ? <View style={{ marginTop: 10, padding: 12,
                        borderRadius: 12, borderWidth: 1, borderColor: '#E5D6C4',
                        borderLeftWidth: 4, borderLeftColor: '#8B5E3C', backgroundColor: '#FBF8F3' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                            <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#F4EFE6',
                              alignItems: 'center', justifyContent: 'center' }}>
                              <Gift size={18} weight="regular" color="#8B5E3C" />
                            </View>
                            <AppText variant="cardTitle" style={{ fontSize: 14, lineHeight: 18,
                              fontFamily: theme.fonts.manropeSemiBold, color: '#25221F' }}>Gift Wrapping</AppText>
                          </View>
                          <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: '#F4EFE6' }}>
                            <AppText variant="navLabel" style={{ fontSize: 12, fontFamily: theme.fonts.manropeSemiBold,
                              color: '#4C341E', fontVariant: ['tabular-nums', 'lining-nums'] }}>
                              {line.giftWrapFeePaise > 0 ? formatInr(line.giftWrapFeePaise) : 'Added'}
                            </AppText>
                          </View>
                        </View>
                        {line.giftMessage ? <View style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1,
                          borderTopColor: 'rgba(229, 214, 196, 0.7)' }}>
                          <AppText variant="navLabel" style={{ fontSize: 12.5, lineHeight: 17, color: '#6E6459' }}>
                            “{line.giftMessage}”
                          </AppText>
                        </View> : null}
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
                    <DetailRow label="Item Total" value={formatInr(order.subtotalPaise)} />
                    {order.automaticDiscountPaise > 0 ? <DetailRow label="Product Discount"
                      value={`−${formatInr(order.automaticDiscountPaise)}`} saving /> : null}
                    {order.couponDiscountPaise > 0 ? <DetailRow
                      label={order.couponCode ? `Coupon (${order.couponCode})` : 'Coupon'}
                      value={`−${formatInr(order.couponDiscountPaise)}`} saving /> : null}
                    {order.discountPaise > 0 && !order.automaticDiscountPaise && !order.couponDiscountPaise
                      ? <DetailRow label="Discount" value={`−${formatInr(order.discountPaise)}`} saving /> : null}
                    {order.giftFeePaise > 0 ? <DetailRow label="Gift Wrapping"
                      value={formatInr(order.giftFeePaise)} /> : null}
                    <DetailRow label="Shipping" value={order.shippingPaise > 0 ? formatInr(order.shippingPaise) : 'Free'} />
                    <View style={{ borderTopWidth: 1, borderTopColor: '#E5D6C4', marginTop: 8, paddingTop: 9 }}>
                      <DetailRow label={order.paymentStatus === 'PAID' ? 'Total Paid' : 'Order Total'}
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
                </ScrollView> : null}
    </View>
    {initialLoading ? <Modal visible animationType="none" statusBarTranslucent
      onRequestClose={() => navigation.goBack()}>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <BrandedLoader visible />
      </View>
    </Modal> : null}
    <RazorpayCheckoutModal launch={retry.launch} onEvent={event => { void retry.onEvent(event); }} />
    {cancelOpen && order ? <CancelOrderModal orderId={order.id} paidPaise={order.paidAmountPaise ?? 0}
      onClose={() => setCancelOpen(false)} onCancelled={async () => { await load(true); }} /> : null}
    <Modal visible={invoiceOpen && Boolean(order)} transparent animationType="fade" onRequestClose={() => setInvoiceOpen(false)}>
      <View style={{ flex: 1, backgroundColor: 'rgba(37, 34, 31, 0.45)', justifyContent: 'center', padding: 18 }}>
        <View style={{ ...card, maxHeight: '85%', padding: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View>
              <AppText variant="eyebrow">ORDER INVOICE</AppText>
              <AppText variant="cardTitle" style={{ fontSize: 16 }}>{order?.orderNumber}</AppText>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Close invoice" onPress={() => setInvoiceOpen(false)}
              style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: '#E5D6C4', alignItems: 'center', justifyContent: 'center' }}>
              <X size={16} color="#25221F" />
            </Pressable>
          </View>
          {order ? (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 12 }}>
              <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, marginBottom: 6 }}>
                Placed {formatIst(order.createdAt)} · Payment: {order.paymentStatus}
              </AppText>
              {order.lines.map(line => (
                <DetailRow key={line.id} label={`${line.productName} × ${line.quantity}`}
                  value={formatInr(line.effectiveUnitPricePaise * line.quantity)} />
              ))}
              <View style={{ borderTopWidth: 1, borderTopColor: '#E5D6C4', marginTop: 8, paddingTop: 8 }}>
                <DetailRow label="Item Total" value={formatInr(order.subtotalPaise)} />
                {order.automaticDiscountPaise > 0 ? <DetailRow label="Product Discount" value={`−${formatInr(order.automaticDiscountPaise)}`} saving /> : null}
                {order.couponDiscountPaise > 0 ? <DetailRow label={order.couponCode ? `Coupon (${order.couponCode})` : 'Coupon'} value={`−${formatInr(order.couponDiscountPaise)}`} saving /> : null}
                {order.giftFeePaise > 0 ? <DetailRow label="Gift Wrapping" value={formatInr(order.giftFeePaise)} /> : null}
                <DetailRow label="Shipping" value={order.shippingPaise > 0 ? formatInr(order.shippingPaise) : 'Free'} />
                <View style={{ borderTopWidth: 1, borderTopColor: '#E5D6C4', marginTop: 6, paddingTop: 8 }}>
                  <DetailRow label={order.paymentStatus === 'PAID' ? 'Total Paid' : 'Order Total'} value={formatInr(order.totalPaise)} />
                </View>
              </View>
            </ScrollView>
          ) : null}
          <AppButton variant="primary" onPress={() => { void shareInvoice(); }}>Share / Save Invoice</AppButton>
        </View>
      </View>
    </Modal>
  </View>;
}
