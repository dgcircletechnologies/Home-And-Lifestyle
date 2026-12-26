import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { useOrderRetry } from '../hooks/useOrderRetry';
import { orderApi } from '../services/orderApi';
import { canStartReturn, returnsApi, type OrderReturns } from '../services/returnsApi';
import { useAuth } from '../state/AuthContext';
import type { Order } from '../types';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { OrderCard } from '../components/OrderCard';
import { CancelOrderModal } from '../components/CancelOrderModal';
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal';
import { useTabBarClearance } from '../components/TabBar';
import { EditorialHeading } from '../components/EditorialHeading';

export function OrderListScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const auth = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [returnsByOrder, setReturnsByOrder] = useState<Record<string, OrderReturns>>({});
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const customer = auth.user?.role === 'CUSTOMER';
  const retry = useOrderRetry(result => navigation.navigate('PaymentResult', result));
  const load = useCallback(async (refresh = false) => {
    if (!customer) return;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const rows = await orderApi.getOrders();
      setOrders([...rows].sort((a, b) => new Date(b.createdAt).getTime()
        - new Date(a.createdAt).getTime() || b.id.localeCompare(a.id)));
      setLoading(false);
      const delivered = rows.filter(order => order.status === 'DELIVERED');
      const results = await Promise.allSettled(delivered.map(order => returnsApi.list(order.id)));
      const next: Record<string, OrderReturns> = {};
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') next[delivered[index].id] = result.value;
      });
      setReturnsByOrder(next);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Orders could not be loaded.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [customer]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="My Orders" items={[
      { label: 'My Account', onPress: () => navigation.navigate('Main', { screen: 'Account' }) },
      { label: 'My Orders' },
    ]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {auth.isRestoring ? <LoadingState label="Loading your orders…" />
        : !customer ? <View style={{ flex: 1, padding: 16 }}>
            <EmptyState title="Sign in to see your orders"
              message="Your purchases and delivery progress live here."
              actionLabel="Sign In" onAction={() => navigation.navigate('Login',
                { returnTo: { screen: 'OrderList' } })} />
          </View>
          : loading && !orders.length ? <LoadingState label="Loading your orders…" />
            : error && !orders.length ? <ErrorState title="Unable to load orders"
                message={error} onRetry={() => { void load(); }} />
              : <ScrollView showsVerticalScrollIndicator={false}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
                    tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
                  contentContainerStyle={{ padding: 16, paddingBottom: tabBarClearance, flexGrow: 1 }}>
                  <EditorialHeading title="My Orders" />
                  <AppText variant="body" style={{ fontSize: 14, marginBottom: 18 }}>
                    See your pieces, payment progress, and delivery status together.</AppText>
                  {error || retry.error ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.error, marginBottom: 10 }}>{retry.error || error}</AppText> : null}
                  {orders.length ? <View style={{ gap: 14 }}>
                    {orders.map(order => <OrderCard key={order.id} order={order}
                      onView={selected => navigation.navigate('OrderDetail', { orderId: selected.id })}
                      onRetry={selected => { void retry.retry(selected.id); }}
                      retryBusy={retry.busyId === order.id}
                      canReturn={canStartReturn(returnsByOrder[order.id])}
                      onCancel={setCancelOrder}
                      onReturn={selected => navigation.navigate('OrderDetail', { orderId: selected.id, openReturn: true })} />)}
                  </View> : <EmptyState title="No orders yet"
                    message="Find a piece that feels like home."
                    actionLabel="Shop All →" onAction={() => navigation.navigate('Main', { screen: 'Shop' })} />}
                </ScrollView>}
    </View>
    <RazorpayCheckoutModal launch={retry.launch} onEvent={event => { void retry.onEvent(event); }} />
    {cancelOrder ? <CancelOrderModal orderId={cancelOrder.id} paidPaise={cancelOrder.paidAmountPaise ?? 0}
      onClose={() => setCancelOrder(null)} onCancelled={async () => {
        setOrders(current => current.map(row => row.id === cancelOrder.id ? { ...row, status: 'CANCELLED', canCancel: false } : row));
        await load(true);
      }} /> : null}
  </View>;
}
