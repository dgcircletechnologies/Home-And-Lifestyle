import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Percent } from 'lucide-react-native';
import { theme } from '../config/theme';
import type { Cart } from '../types';
import { offersApi, type AvailableCoupon } from '../services/offersApi';
import { useCart } from '../state/CartContext';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export function CartCouponTicket({ summary, onApplied }: { summary: Cart; onApplied?: (cart: Cart) => void }) {
  const cart = useCart();
  const [best, setBest] = useState<AvailableCoupon | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void offersApi.available(summary.subtotalPaise).then(value => { if (live) setBest(value.coupons.find(item => item.eligible) ?? null); })
      .catch(() => { if (live) setBest(null); });
    return () => { live = false; };
  }, [summary.subtotalPaise]);
  const applied = summary.coupon?.valid ? summary.coupon : null;
  if (!best && !applied) return null;
  const code = applied?.code ?? best?.code ?? '';
  const savings = applied ? summary.couponDiscountPaise : (best?.estimatedSavings ?? 0) * 100;
  const change = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try { if (applied) await cart.removeCoupon(); else { const result = await cart.applyCoupon(code); onApplied?.(result); } }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Coupon could not be applied.'); }
    finally { setBusy(false); }
  };
  return <View style={{ padding: 16, borderRadius: 18, borderWidth: 1, borderColor: theme.colors.softBeige,
    backgroundColor: theme.colors.white, overflow: 'hidden' }}>
    <View pointerEvents="none" style={{ position: 'absolute', left: -9, top: '50%', width: 18, height: 18,
      borderRadius: 9, borderWidth: 1, borderColor: theme.colors.softBeige, backgroundColor: theme.colors.white }} />
    <View pointerEvents="none" style={{ position: 'absolute', right: -9, top: '50%', width: 18, height: 18,
      borderRadius: 9, borderWidth: 1, borderColor: theme.colors.softBeige, backgroundColor: theme.colors.white }} />
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><Percent size={20} color={theme.colors.eucalyptus} />
      <AppText style={{ color: theme.colors.eucalyptus, fontFamily: theme.fonts.manropeBold, fontSize: 16 }}>
        {applied ? `Applied — You saved ${formatInr(savings)}` : `Save ${formatInr(savings)}`}</AppText></View>
    <View style={{ marginTop: 12, borderTopWidth: 1, borderStyle: 'dashed', borderColor: theme.colors.softBeige,
      paddingTop: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <AppText style={{ color: theme.colors.charcoal, fontFamily: theme.fonts.manropeBold }}>{code}</AppText>
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => { void change(); }}>
        <AppText style={{ color: theme.colors.caramelBrown, fontFamily: theme.fonts.manropeBold }}>{applied ? '✓ Applied · Remove' : 'Apply'}</AppText>
      </Pressable>
    </View>
    {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.error, marginTop: 8 }}>{error}</AppText> : null}
  </View>;
}
