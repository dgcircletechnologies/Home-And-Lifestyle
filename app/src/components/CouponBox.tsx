import React, { useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Tag } from 'phosphor-react-native';
import { theme } from '../config/theme';
import { useCart } from '../state/CartContext';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export function CouponBox() {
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
    try { await applyCoupon(code.trim().toUpperCase()); setCode(''); }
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
  return <View style={{ padding: 16, borderRadius: theme.radii.xl, borderWidth: 1,
    borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 }}>
      <Tag color={theme.colors.accent} size={16} weight="regular" />
      <AppText variant="cardTitle">Have a coupon?</AppText>
    </View>
    {applied ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      gap: 8, borderRadius: theme.radii.md, paddingHorizontal: 12, paddingVertical: 10,
      backgroundColor: theme.colors.surfaceMuted }}>
      <AppText variant="navLabel" style={{ flex: 1, color: theme.colors.ink,
        fontVariant: ['tabular-nums'], fontFamily: theme.fonts.manropeSemiBold }}>
        {applied.code} — {formatInr(applied.savingsPaise)} saved
      </AppText>
      <Pressable accessibilityRole="button" accessibilityLabel="Remove coupon" disabled={busy}
        onPress={() => { void remove(); }} style={{ minHeight: 36, justifyContent: 'center' }}>
        <AppText variant="navLabel" style={{ color: theme.colors.accent,
          fontFamily: theme.fonts.manropeBold }}>Remove</AppText>
      </Pressable>
    </View> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <TextInput accessibilityLabel="Coupon code" value={code}
        onChangeText={value => { setCode(value.toUpperCase()); setMessage(null); }}
        autoCapitalize="characters" autoCorrect={false} maxLength={40}
        placeholder="Enter coupon code" placeholderTextColor={theme.colors.inkMuted}
        returnKeyType="done" onSubmitEditing={() => { void apply(); }}
        style={{ flex: 1, minWidth: 0, height: 44, paddingHorizontal: 12,
          borderRadius: theme.radii.md, borderWidth: 1, borderColor: theme.colors.borderStrong,
          backgroundColor: theme.colors.surface, color: theme.colors.ink,
          fontFamily: theme.fonts.manropeMedium, fontSize: 13 }} />
      <AppButton variant="primary" size="sm" loading={busy} style={{ height: 44 }}
        onPress={() => { void apply(); }}>Apply</AppButton>
    </View>}
    {message || couponError ? <AppText variant="navLabel" accessibilityRole="alert"
      style={{ color: theme.colors.error, marginTop: 8 }}>{message || couponError}</AppText> : null}
  </View>;
}
