import React, { useCallback, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { AppText } from '../components/AppText';
import { BreadcrumbHeader } from '../components/BreadcrumbHeader';
import { CartItemRow } from '../components/CartItemRow';
import { CouponAppliedModal, type AppliedCoupon } from '../components/CouponAppliedModal';
import { CouponOffersSheet } from '../components/CouponOffersSheet';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { CartPageSkeleton } from '../components/Skeletons';
import { OrderSummaryCard } from '../components/OrderSummaryCard';
import { useTabBarClearance } from '../components/TabBar';
import { useCart } from '../state/CartContext';

export function CartScreen() {
  const tabBarClearance = useTabBarClearance();
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const cart = useCart();
  const [refreshing, setRefreshing] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [offersOpen, setOffersOpen] = useState(false);
  const closeCouponModal = useCallback(() => setAppliedCoupon(null), []);
  const giftFlushers = useRef(new Map<string, () => Promise<void>>());
  const registerGiftFlush = useCallback((key: string, flush: () => Promise<void>) => {
    giftFlushers.current.set(key, flush);
    return () => { if (giftFlushers.current.get(key) === flush) giftFlushers.current.delete(key); };
  }, []);
  const shop = () => navigation.navigate('Main', { screen: 'Shop' });
  const refresh = async () => {
    setRefreshing(true);
    setActionError(null);
    try { await cart.refresh(); } finally { setRefreshing(false); }
  };
  const mutate = async (key: string, task: () => Promise<void>) => {
    setBusyKey(key); setActionError(null);
    try { await task(); }
    catch (cause) { setActionError(cause instanceof Error ? cause.message : 'Could not update your cart.'); }
    finally { setBusyKey(null); }
  };
  const checkout = async () => {
    if (!cart.summary?.canCheckout || cart.hasStockIssues || checkingOut) return;
    setCheckingOut(true); setActionError(null);
    try {
      for (const flush of giftFlushers.current.values()) await flush();
      navigation.navigate('Checkout', { mode: 'CART' });
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Please save your gift message before checkout.');
    } finally { setCheckingOut(false); }
  };

  return <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
    <BreadcrumbHeader title="Cart" items={[{ label: 'Cart' }]} />
    <View style={{ flex: 1 }}>
      <AmbientBackdrop variant="quiet" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {cart.isLoading && !cart.summary ? <CartPageSkeleton />
          : cart.error && !cart.summary ? <ErrorState title="Unable to load your cart" message={cart.error}
              onRetry={() => { void cart.refresh(); }} />
            : <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void refresh(); }}
                  tintColor={theme.colors.accent} colors={[theme.colors.accent]} />}
                contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: tabBarClearance + 16, flexGrow: 1 }}>
                <AppText variant="pageHeading" accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBoldItalic,
                  marginBottom: 13 }}>Cart ({cart.totalCount})</AppText>
                {cart.error || actionError ? <AppText variant="navLabel" accessibilityRole="alert"
                  style={{ color: theme.colors.error, marginBottom: 12 }}>{actionError ?? cart.error}</AppText> : null}
                {cart.mergeNotes.map((note, index) => <AppText key={`${index}-${note}`} variant="navLabel"
                  style={{ color: theme.colors.inkSecondary, marginBottom: 8 }}>{note}</AppText>)}
                {!cart.items.length ? <EmptyState title="Your cart is empty"
                  message="Thoughtful pieces are waiting to be discovered."
                  actionLabel="Explore Shop All →" onAction={shop} />
                  : <View style={{ gap: 14 }}>
                    {cart.items.map(item => {
                      const key = item.itemId ?? item.variantId;
                      return <CartItemRow key={key} item={item} busy={busyKey === key}
                        onQuantity={quantity => { void mutate(key, () => cart.updateQuantity(key, quantity)); }}
                        onRemove={() => { void mutate(key, () => cart.removeItem(key)); }}
                        onGiftChange={(enabled, message) => cart.setGiftWrap(key, enabled, message)}
                        registerGiftFlush={registerGiftFlush} />;
                    })}
                    {cart.summary ? <OrderSummaryCard summary={cart.summary} hasStockIssues={cart.hasStockIssues}
                      checkingOut={checkingOut} showCoupon onViewOffers={() => setOffersOpen(true)} onCheckout={() => { void checkout(); }}
                      onCouponApplied={result => {
                        if (result.coupon?.valid) setAppliedCoupon({ code: result.coupon.code, savingsPaise: result.couponDiscountPaise, description: result.coupon.description });
                      }} /> : null}
                  </View>}
              </ScrollView>}
      </KeyboardAvoidingView>
    </View>
    <CouponAppliedModal coupon={appliedCoupon} onClose={closeCouponModal} />
    <CouponOffersSheet visible={offersOpen} onClose={() => setOffersOpen(false)}
      onApplied={(code, savingsPaise) => { setOffersOpen(false); setAppliedCoupon({ code, savingsPaise }); }} />
  </View>;
}
