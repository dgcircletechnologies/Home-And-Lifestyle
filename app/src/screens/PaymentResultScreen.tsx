import React, { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { WarningCircle, CheckCircle, Clock } from 'phosphor-react-native';
import { CommonActions, useFocusEffect, useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import { env } from '../config/env';
import type { StoreStackParams } from '../navigation';
import { orderApi } from '../services/orderApi';
import { settleRazorpayEvent, type PaymentOutcome } from '../services/paymentFlow';
import { useCart } from '../state/CartContext';
import type { Order, PaymentLaunch } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { LoadingState } from '../components/LoadingState';
import { formatInr } from '../components/PriceDisplay';
import { RazorpayCheckoutModal, type RazorpayEvent } from '../components/RazorpayCheckoutModal';

export function PaymentResultScreen() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'PaymentResult'>>();
  const cart = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [outcome, setOutcome] = useState<PaymentOutcome | null>(null);
  const [launch, setLaunch] = useState<PaymentLaunch | null>(null);
  const [loading, setLoading] = useState(!!route.params?.orderId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const orderId = route.params?.orderId;
  const refresh = useCallback(async () => {
    if (!orderId) return;
    setLoading(true); setError('');
    try { setOrder(await orderApi.getOrderById(orderId)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Order status could not be loaded.'); }
    finally { setLoading(false); }
  }, [orderId]);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  const retry = async () => {
    if (!orderId || busy || launch) return;
    setBusy(true); setError('');
    try {
      if (!env.razorpayCheckoutScriptUrl.startsWith('https://'))
        throw new Error('Online payment is unavailable because its checkout script is not configured.');
      setLaunch(await orderApi.retryPayment(orderId));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Payment could not be retried.'); }
    finally { setBusy(false); }
  };
  const finish = async (event: RazorpayEvent) => {
    if (!launch || busy) return;
    const current = launch;
    setLaunch(null); setBusy(true);
    const result = await settleRazorpayEvent(current, event);
    setOutcome(result);
    if (result.status === 'success') await cart.refresh();
    await refresh();
    setBusy(false);
  };
  const status = error && outcome ? outcome.status
    : order?.paymentStatus === 'PAID' ? 'success'
    : order?.paymentStatus === 'EXCEPTION' || order?.status === 'PAYMENT_EXCEPTION' ? 'exception'
      : order?.paymentStatus === 'FAILED' ? 'failure'
        : order ? 'pending' : outcome?.status ?? route.params?.status ?? 'pending';
  const success = status === 'success';
  const failed = status === 'failure';
  const pending = status === 'pending';
  const title = success ? 'Payment Successful' : failed ? 'Payment Unsuccessful'
    : pending ? 'Checking Payment' : 'Payment Needs Review';
  const message = success ? 'Your order is confirmed.'
    : status === 'exception' ? 'Your payment needs manual review. Please do not pay again.'
      : failed ? outcome?.reason ?? route.params?.reason ?? order?.payments.find(payment => payment.failureReason)?.failureReason
        ?? 'Your payment was not completed. You can try again.'
        : 'We are checking the latest payment status. Refresh before trying again.';
  const number = order?.orderNumber ?? outcome?.orderNumber ?? route.params?.orderNumber;
  const amount = order?.totalPaise ?? outcome?.amount ?? route.params?.amount;
  const paymentId = order?.payments.find(payment => payment.providerPaymentId)?.providerPaymentId
    ?? outcome?.paymentId ?? route.params?.paymentId;
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="Payment Result" items={[{ label: 'Payment Result' }]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {loading && !order && !outcome ? <LoadingState label="Checking payment…" />
        : <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36, flexGrow: 1, justifyContent: 'center' }}>
            <View style={{ backgroundColor: theme.colors.surface, padding: 23, borderRadius: theme.radii.xl,
              borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', ...theme.shadows.card }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.surfaceMuted,
                alignItems: 'center', justifyContent: 'center' }}>
                {success ? <CheckCircle color={theme.colors.success} size={30} weight="regular" />
                  : failed ? <WarningCircle color={theme.colors.error} size={30} weight="regular" />
                    : <Clock color={theme.colors.warning} size={30} weight="regular" />}
              </View>
              <AppText variant="pageHeading" accessibilityRole="header" style={{ textAlign: 'center',
                marginTop: 12 }}>{title}</AppText>
              <AppText variant="body" style={{ textAlign: 'center', fontSize: 14,
                marginTop: 6 }}>{message}</AppText>
              {number ? <AppText variant="navLabel" style={{ marginTop: 17,
                fontVariant: ['tabular-nums', 'lining-nums'] }}>Order {number}</AppText> : null}
              {success && paymentId ? <AppText variant="navLabel" selectable style={{ marginTop: 5,
                color: theme.colors.inkMuted, fontSize: 11 }}>Payment ID {paymentId}</AppText> : null}
              {success && typeof amount === 'number' ? <AppText variant="price" style={{ marginTop: 9,
                fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatInr(amount)}</AppText> : null}
              {error ? <AppText variant="navLabel" accessibilityRole="alert" style={{ color: theme.colors.error,
                marginTop: 12, textAlign: 'center' }}>{error}</AppText> : null}
              <View style={{ alignSelf: 'stretch', gap: 9, marginTop: 24 }}>
                {failed && orderId ? <AppButton variant="accent" loading={busy} onPress={() => { void retry(); }}>
                  Retry Payment</AppButton> : null}
                {pending && orderId ? <AppButton variant="primary" loading={loading} onPress={() => { void refresh(); }}>
                  Refresh Status</AppButton> : null}
                <AppButton variant={success ? 'primary' : 'outline'}
                  onPress={() => navigation.dispatch(CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'Main', params: { screen: 'Account', params: { screen: 'OrderList' } } }],
                  }))}>View My Orders</AppButton>
                {success ? <AppButton variant="outline"
                  onPress={() => navigation.dispatch(CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'Main', params: { screen: 'Shop' } }],
                  }))}>Continue Shopping</AppButton> : null}
              </View>
            </View>
          </ScrollView>}
    </View>
    <RazorpayCheckoutModal launch={launch} onEvent={event => { void finish(event); }} />
  </View>;
}
