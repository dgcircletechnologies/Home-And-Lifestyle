import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Check } from 'phosphor-react-native';
import { StackActions, useNavigation, useRoute, type NavigationProp, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import { env } from '../config/env';
import type { StoreStackParams } from '../navigation';
import { addressApi } from '../services/addressApi';
import { cartApi } from '../services/cartApi';
import { orderApi } from '../services/orderApi';
import { settleRazorpayEvent } from '../services/paymentFlow';
import { useAuth } from '../state/AuthContext';
import { useCart } from '../state/CartContext';
import type { Address, Cart, CartLine, PaymentLaunch } from '../types';
import { AddressCard } from '../components/AddressCard';
import { AddressFormModal } from '../components/AddressFormModal';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppButton } from '../components/AppButton';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { GiftWrapOption } from '../components/GiftWrapOption';
import { LoadingState } from '../components/LoadingState';
import { OrderSummaryCard } from '../components/OrderSummaryCard';
import { formatInr, PriceDisplay } from '../components/PriceDisplay';
import { RazorpayCheckoutModal, type RazorpayEvent } from '../components/RazorpayCheckoutModal';
import { StorefrontImage } from '../components/StorefrontVisuals';

function CheckoutLine({ item, onGiftChange, registerFlush }: { item: CartLine;
  onGiftChange: (enabled: boolean, message: string | null) => Promise<void>;
  registerFlush: (key: string, flush: () => Promise<void>) => () => void }) {
  const attributes = item.variant?.attributes.filter(row => row.title && row.value)
    .map(row => `${row.title}: ${row.value}`).join(' · ');
  return <View style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
    <View style={{ flexDirection: 'row', gap: 11, alignItems: 'flex-start' }}>
      <StorefrontImage image={item.product?.image} alt={item.product?.name ?? 'Piece'}
        style={{ width: 72, height: 72, aspectRatio: 1, borderRadius: theme.radii.md }} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText variant="cardTitle" numberOfLines={2}>{item.product?.name ?? 'Unavailable piece'}</AppText>
        <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, fontSize: 11,
          fontVariant: ['tabular-nums', 'lining-nums'] }}>SKU {item.variant?.sku ?? '—'} · Qty {item.quantity}</AppText>
        {attributes ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary,
          fontSize: 11 }}>{attributes}</AppText> : null}
        <PriceDisplay price={item.effectiveUnitPricePaise}
          originalPrice={item.effectiveUnitPricePaise < item.unitPricePaise ? item.unitPricePaise : null} />
      </View>
      <AppText variant="price" style={{ fontVariant: ['tabular-nums', 'lining-nums'] }}>
        {formatInr(item.effectiveUnitPricePaise * item.quantity)}</AppText>
    </View>
    {item.warning ? <AppText variant="navLabel" style={{ color: theme.colors.error,
      marginTop: 7 }}>{item.warning}</AppText> : null}
    <GiftWrapOption item={item} onChange={onGiftChange} registerFlush={registerFlush} />
  </View>;
}

export function CheckoutScreen() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const route = useRoute<RouteProp<StoreStackParams, 'Checkout'>>();
  const auth = useAuth();
  const cart = useCart();
  const mode = route.params?.mode === 'DIRECT' ? 'DIRECT' : 'CART';
  const variantId = route.params?.variantId;
  const quantity = route.params?.quantity ?? 1;
  const [summary, setSummary] = useState<Cart | null>(null);
  const summaryRef = useRef<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [shippingId, setShippingId] = useState('');
  const [billingId, setBillingId] = useState('');
  const [sameBilling, setSameBilling] = useState(true);
  const [addingFor, setAddingFor] = useState<'shipping' | 'billing' | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [initiating, setInitiating] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [launch, setLaunch] = useState<PaymentLaunch | null>(null);
  const giftFlushers = useRef(new Map<string, () => Promise<void>>());
  const registerFlush = useCallback((key: string, flush: () => Promise<void>) => {
    giftFlushers.current.set(key, flush);
    return () => { if (giftFlushers.current.get(key) === flush) giftFlushers.current.delete(key); };
  }, []);
  const customer = auth.isAuthenticated && auth.user?.role === 'CUSTOMER';
  const setLiveSummary = (next: Cart) => { summaryRef.current = next; setSummary(next); };
  const refreshAddresses = useCallback(async () => {
    const rows = await addressApi.list();
    setAddresses(rows);
    const first = rows.find(row => row.isDefault) ?? rows[0];
    setShippingId(current => rows.some(row => row.id === current) ? current : first?.id ?? '');
    setBillingId(current => rows.some(row => row.id === current) ? current : first?.id ?? '');
  }, []);
  const load = useCallback(async () => {
    if (!customer) return;
    setLoading(true); setError('');
    try {
      if (mode === 'DIRECT' && (!variantId || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000000))
        throw new Error('Choose a valid piece before checkout.');
      const [next] = await Promise.all([
        mode === 'CART' ? cartApi.getCart(cart.couponCode ?? undefined)
          : cartApi.previewCart([{ variantId: variantId!, quantity }]),
        refreshAddresses(),
      ]);
      setLiveSummary(next);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Checkout could not be prepared.'); }
    finally { setLoading(false); }
  }, [customer, mode, variantId, quantity, cart.couponCode, refreshAddresses]);
  useEffect(() => { void load(); }, [load]);
  const changeGift = async (item: CartLine, enabled: boolean, message: string | null) => {
    try {
      const next = mode === 'CART'
        ? (await cart.setGiftWrap(item.itemId ?? item.variantId, enabled, message),
          await cartApi.getCart(cart.couponCode ?? undefined))
        : await cartApi.previewCart([{ variantId: item.variantId, quantity: item.quantity,
          giftWrapSelected: enabled, giftMessage: enabled ? message : null }]);
      setLiveSummary(next); setError('');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gift options could not be updated.'); throw cause; }
  };
  const startPayment = async () => {
    if (initiating || processing || launch || !customer) return;
    setInitiating(true); setPaymentError('');
    try {
      if (!env.razorpayCheckoutScriptUrl.startsWith('https://'))
        throw new Error('Online payment is unavailable because its checkout script is not configured.');
      for (const flush of Array.from(giftFlushers.current.values())) await flush();
      const current = summaryRef.current;
      if (!current?.items.length) throw new Error('Your order has no available pieces.');
      const fresh = mode === 'CART' ? await cartApi.getCart(cart.couponCode ?? undefined)
        : await cartApi.previewCart(current.items.map(item => ({ variantId: item.variantId,
          quantity: item.quantity, giftWrapSelected: item.giftWrapSelected, giftMessage: item.giftMessage })));
      setLiveSummary(fresh);
      if (!fresh.canCheckout || fresh.items.some(item => item.warning) || fresh.estimatedTotalPaise <= 0)
        throw new Error(fresh.items.find(item => item.warning)?.warning ?? 'Review your order before paying.');
      if (mode === 'CART' && cart.couponCode && !fresh.coupon?.valid)
        throw new Error(fresh.coupon?.message ?? 'Your coupon is no longer valid. Review your cart.');
      const billingAddressId = sameBilling ? shippingId : billingId;
      if (!shippingId || !billingAddressId) throw new Error('Choose shipping and billing addresses.');
      const payload = mode === 'CART'
        ? { mode: 'CART' as const, shippingAddressId: shippingId, billingAddressId,
          ...(fresh.coupon?.valid ? { couponCode: fresh.coupon.code } : {}),
          giftOptions: fresh.items.filter(item => item.isGiftWrapEligible).map(item => ({
            variantId: item.variantId, giftWrapSelected: item.giftWrapSelected, giftMessage: item.giftMessage })) }
        : { mode: 'DIRECT' as const, shippingAddressId: shippingId, billingAddressId,
          variantId: variantId!, quantity, giftWrapSelected: fresh.items[0]?.giftWrapSelected ?? false,
          giftMessage: fresh.items[0]?.giftMessage ?? null };
      setLaunch(await orderApi.checkout(payload));
    } catch (cause) { setPaymentError(cause instanceof Error ? cause.message : 'Payment could not be started.'); }
    finally { setInitiating(false); }
  };
  const finish = async (event: RazorpayEvent) => {
    if (!launch || processing) return;
    const current = launch;
    setLaunch(null); setProcessing(true);
    const result = await settleRazorpayEvent(current, event);
    if (mode === 'CART' && result.status === 'success') await cart.refresh();
    setProcessing(false);
    navigation.dispatch(StackActions.replace('PaymentResult', result));
  };
  const returnTo = { screen: 'Checkout', params: { mode, ...(mode === 'DIRECT' ? { variantId, quantity } : {}) } };
  const selectedBillingId = sameBilling ? shippingId : billingId;
  const picker = (title: string, selectedId: string, select: (id: string) => void,
    section: 'shipping' | 'billing') => <View style={{ gap: 10, marginTop: 19 }}>
      <AppText variant="sectionHeading" style={{ fontSize: 28, lineHeight: 32 }}>{title}</AppText>
      {addresses.map(address => <AddressCard key={address.id} address={address} mode="selection"
        selected={selectedId === address.id} onSelect={picked => select(picked.id)} />)}
      {!addresses.length ? <AppText variant="body" style={{ fontSize: 13 }}>No saved addresses yet. Add one to continue.</AppText> : null}
      <AppButton variant="outline" onPress={() => setAddingFor(section)}>+ Add New Address</AppButton>
    </View>;
  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="Checkout" items={[{ label: mode === 'CART' ? 'Cart' : 'Shop',
      onPress: () => navigation.navigate('Main', { screen: mode === 'CART' ? 'Cart' : 'Shop' }) },
      { label: 'Checkout' }]} />
    <View style={{ flex: 1 }}><AmbientBackdrop variant="quiet" />
      {auth.isRestoring ? <LoadingState label="Preparing checkout…" />
        : !customer ? <View style={{ padding: 16 }}>
            <View style={{ padding: 20, backgroundColor: theme.colors.surface, borderRadius: theme.radii.xl,
              borderWidth: 1, borderColor: theme.colors.border, gap: 10, ...theme.shadows.card }}>
              <AppText variant="eyebrow" style={{ fontSize: 10, lineHeight: 14, letterSpacing: 1.8, color: '#8B5E3C' }}>ONE LITTLE STEP</AppText>
              <AppText variant="pageHeading" style={{ fontSize: 26, lineHeight: 30, color: '#25221F' }}>Make yourself at home.</AppText>
              <AppText variant="body" style={{ fontSize: 13.5, lineHeight: 20, color: '#6B6258' }}>Sign in or create an account to continue to checkout. Your selected pieces will be here when you return.</AppText>
              <View style={{ gap: 10, marginTop: 6 }}>
                <AppButton variant="primary" onPress={() => navigation.navigate('Login', { returnTo })}>Sign In</AppButton>
                <AppButton variant="outline" onPress={() => navigation.navigate('Register', { returnTo })}>Create Account</AppButton>
              </View>
              <AppText style={{ fontFamily: theme.fonts.manropeRegular, fontSize: 11.5, lineHeight: 16, color: '#887D70', marginTop: 2 }}>New accounts need email verification before sign in.</AppText>
            </View>
          </View>
          : loading && !summary ? <LoadingState label="Preparing your order…" />
          : error && !summary ? <ErrorState title="Checkout could not be prepared" message={error}
              onRetry={() => { void load(); }} />
            : <ScrollView keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ padding: 16, paddingBottom: 35 }}>
                <AppText variant="pageHeading" accessibilityRole="header">Checkout</AppText>
                <AppText variant="body" style={{ fontSize: 14, marginBottom: 10 }}>
                  {mode === 'DIRECT' ? 'Review your selected piece and choose where it should go.'
                    : 'Review your cart and choose where your pieces should go.'}</AppText>
                {error ? <AppText variant="navLabel" style={{ color: theme.colors.error }}>{error}</AppText> : null}
                {!summary?.items.length ? <EmptyState title="Your order is empty"
                  message="Choose a piece to continue." actionLabel="Explore Shop All"
                  onAction={() => navigation.navigate('Main', { screen: 'Shop' })} />
                  : <>
                    {picker('Shipping Address', shippingId, setShippingId, 'shipping')}
                    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: sameBilling }}
                      onPress={() => setSameBilling(current => !current)}
                      style={{ marginTop: 21, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 }}>
                      <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1,
                        borderColor: theme.colors.accent,
                        backgroundColor: sameBilling ? theme.colors.accent : theme.colors.surface,
                        alignItems: 'center', justifyContent: 'center' }}>
                        {sameBilling ? <Check color={theme.colors.white} size={14} weight="regular" /> : null}
                      </View>
                      <AppText variant="navLabel" style={{ flex: 1 }}>
                        Billing address same as shipping address</AppText>
                    </Pressable>
                    {!sameBilling ? picker('Billing Address', billingId, setBillingId, 'billing') : null}
                    <View style={{ marginTop: 23, padding: 16, backgroundColor: theme.colors.surface,
                      borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radii.xl }}>
                      <AppText variant="sectionHeading" style={{ fontSize: 29, lineHeight: 34 }}>Your Pieces</AppText>
                      {summary.items.map(item => <CheckoutLine key={item.variantId} item={item}
                        onGiftChange={(enabled, message) => changeGift(item, enabled, message)}
                        registerFlush={registerFlush} />)}
                    </View>
                    <View style={{ marginTop: 16 }}>
                      <OrderSummaryCard summary={summary} hasStockIssues={!summary.canCheckout}
                        checkingOut={initiating || processing} checkoutLabel="Proceed to Payment"
                        disabled={!shippingId || !selectedBillingId || !!launch}
                        onCheckout={() => { void startPayment(); }} />
                    </View>
                    {paymentError ? <AppText variant="navLabel" accessibilityRole="alert"
                      style={{ color: theme.colors.error, marginTop: 10 }}>{paymentError}</AppText> : null}
                    <AppText variant="navLabel" style={{ color: theme.colors.inkMuted, marginTop: 10 }}>
                      Secure online payment via Razorpay. Prices and stock are checked again when payment begins.</AppText>
                  </>}
              </ScrollView>}
    </View>
    <AddressFormModal visible={!!addingFor} onClose={() => setAddingFor(null)}
      onSaved={address => {
        setAddresses(previous => [...previous.filter(row => row.id !== address.id).map(row =>
          address.isDefault ? { ...row, isDefault: false } : row), address]);
        if (addingFor === 'shipping') setShippingId(address.id); else setBillingId(address.id);
        void refreshAddresses().catch(() => setError('Address saved, but the list could not be refreshed.'));
      }} />
    <RazorpayCheckoutModal launch={launch} onEvent={event => { void finish(event); }} />
  </View>;
}
