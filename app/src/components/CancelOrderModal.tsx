import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../config/theme';
import { orderApi } from '../services/orderApi';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

const reasons = [
  ['ORDERED_BY_MISTAKE', 'Ordered by mistake'],
  ['CHANGED_MY_MIND', 'Changed my mind'],
  ['FOUND_BETTER_PRICE', 'Found a better price'],
  ['DELIVERY_TAKING_TOO_LONG', 'Delivery taking too long'],
  ['WRONG_ADDRESS_OR_ITEM', 'Wrong address or item'],
  ['OTHER', 'Other'],
] as const;

export function CancelOrderModal({ orderId, paidPaise, onClose, onCancelled }: {
  orderId: string; paidPaise: number; onClose: () => void; onCancelled: () => Promise<void>;
}) {
  const [reason, setReason] = useState<string>('ORDERED_BY_MISTAKE');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setBusy(true); setError('');
    try {
      await orderApi.cancel(orderId, { reason, ...(note.trim() ? { note: note.trim() } : {}) });
      await onCancelled();
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not cancel this order. Please refresh and try again.');
    } finally { setBusy(false); }
  };
  return <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={() => { if (!busy) onClose(); }}>
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.cream }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
        <AppText variant="eyebrow">ORDER HELP</AppText>
        <AppText variant="sectionHeading">Cancel Order</AppText>
        <AppText variant="navLabel" style={{ color: theme.colors.inkMuted }}>This action cannot be undone.</AppText>
        <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>Reason for cancellation</AppText>
        {reasons.map(([value, label]) => <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: reason === value }}
          onPress={() => setReason(value)} style={{ paddingHorizontal: 14, paddingVertical: 11, borderRadius: 12,
            borderWidth: 1, borderColor: reason === value ? theme.colors.caramelBrown : theme.colors.softBeige,
            backgroundColor: reason === value ? theme.colors.softBeige : theme.colors.white }}>
          <AppText variant="navLabel">{label}</AppText>
        </Pressable>)}
        <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>Additional note (optional)</AppText>
        <TextInput value={note} onChangeText={setNote} multiline maxLength={500} accessibilityLabel="Additional cancellation note"
          style={{ minHeight: 80, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: theme.colors.sand,
            backgroundColor: theme.colors.white, color: theme.colors.charcoal, textAlignVertical: 'top' }} />
        <View style={{ padding: 12, borderRadius: 12, backgroundColor: theme.colors.softBeige }}>
          <AppText variant="navLabel">{paidPaise > 0
            ? `Refund of ${formatInr(paidPaise)} will be marked pending for processing to your original payment method.`
            : 'No payment charge applies to this order.'}</AppText>
        </View>
        {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.error }}>{error}</AppText> : null}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
          <AppButton variant="outline" size="sm" disabled={busy} style={{ flex: 1 }} contentStyle={{ height: 44, minHeight: 44, paddingHorizontal: 12, paddingVertical: 0, borderRadius: 999 }} onPress={onClose}>Keep Order</AppButton>
          <AppButton variant="primary" size="sm" loading={busy} style={{ flex: 1 }} contentStyle={{ height: 44, minHeight: 44, paddingHorizontal: 12, paddingVertical: 0, borderRadius: 999 }} onPress={() => { void submit(); }}>Confirm Cancel</AppButton>
        </View>
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}
