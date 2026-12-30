import React, { useCallback, useMemo, useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { ArrowsDownUp, CaretDown, Check, X } from 'phosphor-react-native';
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
import { OrderListSkeleton } from '../components/Skeletons';
import { OrderCard } from '../components/OrderCard';
import { CancelOrderModal } from '../components/CancelOrderModal';
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal';
import { useTabBarClearance } from '../components/TabBar';
import { EditorialHeading } from '../components/EditorialHeading';

type OrderSortOption = 'newest' | 'oldest' | 'total_desc' | 'total_asc';
const SORT_OPTIONS: { value: OrderSortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'total_desc', label: 'Total: High to Low' },
  { value: 'total_asc', label: 'Total: Low to High' },
];

export function OrderListScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const auth = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [sortBy, setSortBy] = useState<OrderSortOption>('newest');
  const [sortOpen, setSortOpen] = useState(false);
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
  const sortedOrders = useMemo(() => {
    const copy = [...orders];
    if (sortBy === 'oldest') {
      return copy.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id.localeCompare(b.id));
    }
    if (sortBy === 'total_desc') {
      return copy.sort((a, b) => b.totalPaise - a.totalPaise || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    if (sortBy === 'total_asc') {
      return copy.sort((a, b) => a.totalPaise - b.totalPaise || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id.localeCompare(a.id));
  }, [orders, sortBy]);
  const activeSortLabel = SORT_OPTIONS.find(option => option.value === sortBy)?.label ?? 'Newest First';
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="My Orders" items={[
      { label: 'My Account', onPress: () => navigation.navigate('Main', { screen: 'Account' }) },
      { label: 'My Orders' },
    ]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {auth.isRestoring ? <OrderListSkeleton count={3} />
        : !customer ? <View style={{ flex: 1, padding: 16 }}>
            <EmptyState title="Sign in to see your orders"
              message="Your purchases and delivery progress live here."
              actionLabel="Sign In" onAction={() => navigation.navigate('Login',
                { returnTo: { screen: 'OrderList' } })} />
          </View>
          : loading && !orders.length ? <OrderListSkeleton count={3} />
            : error && !orders.length ? <ErrorState title="Unable to load orders"
                message={error} onRetry={() => { void load(); }} />
              : <ScrollView showsVerticalScrollIndicator={false}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void load(true); }}
                    tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
                  contentContainerStyle={{ padding: 16, paddingBottom: tabBarClearance, flexGrow: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <EditorialHeading title="My Orders" size={28} />
                      <AppText variant="body" style={{ fontSize: 13, lineHeight: 18, color: '#887D70', marginTop: 4 }}>
                        See your pieces, payment progress, and delivery status together.</AppText>
                    </View>
                    {orders.length ? <Pressable accessibilityRole="button" accessibilityLabel={`Sort orders, ${activeSortLabel} selected`}
                      onPress={() => setSortOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6,
                        height: 32, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E5D6C4',
                        backgroundColor: '#FFFFFF', flexShrink: 0 }}>
                      <ArrowsDownUp color="#734D30" size={14} weight="regular" />
                      <AppText variant="navLabel" style={{ color: '#25221F', fontSize: 12.5, lineHeight: 16, fontFamily: theme.fonts.manropeMedium }}>
                        Sort</AppText>
                    </Pressable> : null}
                  </View>
                  {error || retry.error ? <AppText variant="navLabel" accessibilityRole="alert"
                    style={{ color: theme.colors.error, marginBottom: 10 }}>{retry.error || error}</AppText> : null}
                  {sortedOrders.length ? <View style={{ gap: 14 }}>
                    {sortedOrders.map(order => <OrderCard key={order.id} order={order}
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
    <Modal visible={sortOpen} transparent animationType="fade" onRequestClose={() => setSortOpen(false)}>
      <Pressable onPress={() => setSortOpen(false)} style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(37, 34, 31, 0.45)' }}>
        <Pressable onPress={event => event.stopPropagation()} style={{ backgroundColor: '#FFFFFF',
          borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 28,
          borderTopWidth: 1, borderColor: '#E5D6C4', gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
            paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#E5D6C4', marginBottom: 4 }}>
            <AppText variant="cardTitle" style={{ fontSize: 17 }}>Sort By</AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Close sort picker" onPress={() => setSortOpen(false)}
              style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: '#E5D6C4',
                alignItems: 'center', justifyContent: 'center' }}>
              <X color="#25221F" size={16} weight="regular" />
            </Pressable>
          </View>
          {SORT_OPTIONS.map(option => {
            const active = option.value === sortBy;
            return <Pressable key={option.value} accessibilityRole="button"
              onPress={() => { setSortBy(option.value); setSortOpen(false); }}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingHorizontal: 12, paddingVertical: 12, borderRadius: 10,
                backgroundColor: active ? '#FAF6F1' : 'transparent' }}>
              <AppText variant="body" style={{ fontSize: 14, color: active ? '#4C341E' : '#25221F',
                fontFamily: active ? theme.fonts.manropeSemiBold : theme.fonts.manropeRegular }}>
                {option.label}</AppText>
              {active ? <Check color="#4C341E" size={16} weight="bold" /> : null}
            </Pressable>;
          })}
        </Pressable>
      </Pressable>
    </Modal>
    {cancelOrder ? <CancelOrderModal orderId={cancelOrder.id} paidPaise={cancelOrder.paidAmountPaise ?? 0}
      onClose={() => setCancelOrder(null)} onCancelled={async () => {
        setOrders(current => current.map(row => row.id === cancelOrder.id ? { ...row, status: 'CANCELLED', canCancel: false } : row));
        await load(true);
      }} /> : null}
  </View>;
}
