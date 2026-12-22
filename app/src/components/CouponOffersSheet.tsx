import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Lock, Percent } from 'lucide-react-native';
import { theme } from '../config/theme';
import { offersApi, type AvailableCoupon, type AvailableOffers } from '../services/offersApi';
import { useCart } from '../state/CartContext';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

const rupees = (value: number) => formatInr(value * 100);
export function CouponOffersSheet({ visible, onClose, onApplied }: { visible: boolean; onClose: () => void; onApplied: (code: string, savingsPaise: number) => void }) {
  const cart = useCart();
  const [offers, setOffers] = useState<AvailableOffers | null>(null);
  const [tab, setTab] = useState<'All' | 'Coupons' | 'Offers'>('All');
  const [manual, setManual] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!visible) return;
    let live = true;
    void offersApi.available(cart.summary?.subtotalPaise ?? 0).then(value => { if (live) setOffers(value); })
      .catch(cause => { if (live) setError(cause instanceof Error ? cause.message : 'Offers could not be loaded.'); });
    return () => { live = false; };
  }, [visible, cart.summary?.subtotalPaise]);
  const apply = async (code: string) => {
    if (!code.trim() || busy) return;
    setBusy(true); setError('');
    try {
      const result = await cart.applyCoupon(code.trim().toUpperCase());
      if (result.coupon?.valid) { onApplied(result.coupon.code, result.couponDiscountPaise); setManual(''); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Coupon could not be applied.'); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true); setError('');
    try { await cart.removeCoupon(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Coupon could not be removed.'); }
    finally { setBusy(false); }
  };
  const ticket = (coupon: AvailableCoupon) => {
    const active = cart.summary?.coupon?.valid && cart.summary.coupon.code === coupon.code;
    return <View key={coupon.id} style={{ borderWidth: 1, borderColor: theme.colors.softBeige, borderRadius: 18,
      backgroundColor: theme.colors.white, padding: 16, marginBottom: 12, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        {coupon.eligible ? <Percent size={21} color={theme.colors.eucalyptus} /> : <Lock size={20} color={theme.colors.softGrey} />}
        <View style={{ flex: 1 }}><AppText style={{ fontFamily: theme.fonts.manropeBold, fontSize: 16,
          color: coupon.eligible ? theme.colors.eucalyptus : theme.colors.charcoal }}>{coupon.eligible ? `Save ${rupees(coupon.estimatedSavings)}` : coupon.name}</AppText>
          <AppText variant="navLabel">{coupon.subtitle}</AppText></View>
      </View>
      <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: theme.colors.softBeige,
        marginTop: 13, paddingTop: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText style={{ fontFamily: theme.fonts.manropeBold, color: theme.colors.charcoal }}>{coupon.code}</AppText>
        {coupon.eligible ? <Pressable accessibilityRole="button" disabled={busy} onPress={() => { void (active ? remove() : apply(coupon.code)); }}>
          <AppText style={{ color: theme.colors.caramelBrown, fontFamily: theme.fonts.manropeBold }}>{active ? '✓ Applied · Remove' : 'Apply'}</AppText>
        </Pressable> : <AppText style={{ color: theme.colors.softGrey, fontFamily: theme.fonts.manropeSemiBold }}>Add {rupees(coupon.shortfallAmount)} more ›</AppText>}
      </View>
    </View>;
  };
  return <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.cream }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderBottomWidth: 1, borderColor: theme.colors.softBeige }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close coupons and offers" onPress={onClose}><ArrowLeft size={24} color={theme.colors.charcoal} /></Pressable>
        <AppText style={{ fontFamily: theme.fonts.cormorantBold, fontSize: 30, color: theme.colors.charcoal }}>Coupons & Offers</AppText>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.softBeige,
          backgroundColor: theme.colors.white, borderRadius: 999, paddingLeft: 16, paddingRight: 5, marginBottom: 18 }}>
          <TextInput accessibilityLabel="Enter coupon code" placeholder="Enter coupon code" placeholderTextColor={theme.colors.softGrey}
            value={manual} onChangeText={setManual} autoCapitalize="characters" autoCorrect={false} maxLength={40}
            style={{ flex: 1, minWidth: 0, height: 48, color: theme.colors.charcoal, fontFamily: theme.fonts.manropeMedium }} />
          <Pressable accessibilityRole="button" disabled={busy || !manual.trim()} onPress={() => { void apply(manual); }}
            style={{ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, backgroundColor: theme.colors.caramelBrown }}>
            <AppText style={{ color: theme.colors.white, fontFamily: theme.fonts.manropeBold }}>Apply</AppText>
          </Pressable>
        </View>
        {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</AppText> : null}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
          {(['All', 'Coupons', ...(offers?.autoOffers.length ? ['Offers'] : [])] as ('All' | 'Coupons' | 'Offers')[]).map(value =>
            <Pressable key={value} onPress={() => setTab(value)} style={{ borderRadius: 999, paddingHorizontal: 15, paddingVertical: 8,
              backgroundColor: tab === value ? theme.colors.softBeige : theme.colors.white }}><AppText style={{ color: theme.colors.charcoal }}>{value}</AppText></Pressable>)}
        </View>
        {tab !== 'Offers' && offers?.coupons.map(ticket)}
        {tab !== 'Coupons' && offers?.autoOffers.map(offer => <View key={offer.id} style={{ padding: 16, marginBottom: 12,
          borderRadius: 18, borderWidth: 1, borderColor: theme.colors.softBeige, backgroundColor: theme.colors.white }}>
          <AppText style={{ color: theme.colors.eucalyptus, fontFamily: theme.fonts.manropeBold }}>{offer.headline}</AppText>
          <AppText variant="navLabel">Applied automatically when eligible</AppText>
        </View>)}
        {offers && !offers.coupons.length && !offers.autoOffers.length ? <AppText variant="body">No public offers right now. You can still enter a personal code above.</AppText> : null}
      </ScrollView>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderTopWidth: 1, borderColor: theme.colors.softBeige, backgroundColor: theme.colors.white }}>
        <AppText style={{ flex: 1, color: theme.colors.eucalyptus, fontFamily: theme.fonts.manropeBold,
          fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatInr(cart.summary?.couponDiscountPaise ?? 0)} Coupon savings</AppText>
        <AppButton onPress={onClose}>View Cart</AppButton>
      </View>
    </SafeAreaView>
  </Modal>;
}
