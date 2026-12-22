import React, { useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Tag, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { useCart } from '../state/CartContext';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';
import type { Cart } from '../types';

export function CouponBox({ embedded = false, onApplied }: { embedded?: boolean; onApplied?: (cart: Cart) => void }) {
  const { summary, couponError, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const applied = summary?.coupon?.valid ? summary.coupon : null;
  const apply = async () => {
    if (pending.current) return;
    if (!code.trim()) { setMessage('Enter a coupon code.'); return; }
    pending.current = true; setBusy(true); setMessage(null);
    try {
      const result = await applyCoupon(code.trim().toUpperCase());
      setCode('');
      if (result.coupon?.valid) onApplied?.(result);
    }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Coupon could not be checked.'); }
    finally { pending.current = false; setBusy(false); }
  };
  const remove = async () => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setMessage(null);
    try { await removeCoupon(); setCode(''); }
    catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Coupon could not be removed.'); }
    finally { pending.current = false; setBusy(false); }
  };
  return <View style={embedded ? undefined : { padding: 16, borderRadius: theme.radii.lg, borderWidth: 1,
    borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 }}>
      <Tag color={theme.colors.accent} size={16} weight="regular" />
      <AppText variant="cardTitle">Have a coupon?</AppText>
    </View>
    {applied ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      gap: 8, borderRadius: theme.radii.pill, paddingHorizontal: 12, paddingVertical: 8,
      backgroundColor: 'rgba(229, 214, 196, 0.55)' }}>
      <AppText variant="navLabel" style={{ flex: 1, color: theme.colors.ink,
        fontVariant: ['tabular-nums', 'lining-nums'], fontFamily: theme.fonts.manropeSemiBold }}>
        {applied.code} — {formatInr(applied.savingsPaise)} saved
      </AppText>
      <Pressable accessibilityRole="button" accessibilityLabel="Remove coupon" disabled={busy}
        onPress={() => { void remove(); }} style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
        <X size={17} weight="regular" color={theme.colors.ink} />
      </Pressable>
    </View> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4,
      minHeight: 48, borderRadius: theme.radii.pill, borderWidth: 1,
      borderColor: theme.colors.borderStrong, backgroundColor: 'rgba(244, 239, 230, 0.6)' }}>
      <TextInput accessibilityLabel="Coupon code" value={code}
        onChangeText={value => { setCode(value.toUpperCase()); setMessage(null); }}
        autoCapitalize="characters" autoCorrect={false} maxLength={40}
        placeholder="Enter promo code" placeholderTextColor={theme.colors.inkMuted}
        returnKeyType="done" onSubmitEditing={() => { void apply(); }}
        style={{ flex: 1, minWidth: 0, height: 40, paddingHorizontal: 12,
          borderRadius: theme.radii.pill, color: theme.colors.charcoal,
          fontFamily: theme.fonts.manropeRegular, fontSize: 13 }} />
      <Pressable accessibilityRole="button" disabled={busy || !code.trim()}
        onPress={() => { void apply(); }} style={({ pressed }) => ({ minWidth: 68, height: 40,
          alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14,
          borderRadius: theme.radii.pill, borderWidth: 1, borderColor: theme.colors.caramelBrown,
          backgroundColor: code.trim() ? theme.colors.caramelBrown : 'transparent', opacity: pressed ? 0.85 : 1 })}>
        <AppText variant="button" style={{ fontSize: 13, fontFamily: theme.fonts.manropeSemiBold,
          color: code.trim() ? theme.colors.creamText : theme.colors.caramelBrown }}>{busy ? 'Checking…' : 'Apply'}</AppText>
      </Pressable>
    </View>}
    {message || couponError ? <AppText variant="navLabel" accessibilityRole="alert"
      style={{ color: theme.colors.error, marginTop: 8 }}>{message || couponError}</AppText> : null}
  </View>;
}
