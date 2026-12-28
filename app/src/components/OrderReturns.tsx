import React, { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../config/theme';
import { canStartReturn, returnsApi, type OrderReturns as OrderReturnsData } from '../services/returnsApi';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

const reasons = [
  ['DAMAGED_IN_TRANSIT', 'Damaged in transit'], ['DEFECTIVE', 'Defective'], ['WRONG_ITEM', 'Wrong item'],
  ['SIZE_OR_COLOR_MISMATCH', 'Size or colour mismatch'], ['NOT_AS_EXPECTED', 'Not as expected'], ['OTHER', 'Other'],
] as const;
const steps = ['REQUESTED', 'APPROVED', 'PICKUP_SCHEDULED', 'ITEM_RECEIVED', 'COMPLETED'];
export function OrderReturns({ orderId, orderTotalPaise, initialOpen = false, onSubmitted }: {
  orderId: string; orderTotalPaise: number; initialOpen?: boolean; onSubmitted?: () => void;
}) {
  const [data, setData] = useState<OrderReturnsData | null>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [reason, setReason] = useState<string>('DAMAGED_IN_TRANSIT');
  const [resolution, setResolution] = useState<'REFUND' | 'REPLACEMENT'>('REFUND');
  const [details, setDetails] = useState('');
  const [proof, setProof] = useState<{ uri: string; fileName?: string | null; mimeType?: string | null }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const initialOpenHandled = useRef(false);
  const load = useCallback(async () => {
    try { const next = await returnsApi.list(orderId); setData(next); setError(''); return next; }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Returns could not be loaded.'); return null; }
  }, [orderId]);
  useFocusEffect(useCallback(() => {
    void load().then(next => {
      if (initialOpen && !initialOpenHandled.current && canStartReturn(next)) {
        initialOpenHandled.current = true;
        setOpen(true);
      }
    });
  }, [initialOpen, load]));
  const rawEstimate = data?.returnableItems.reduce((sum, item) => sum + Math.round(
    (item.effectiveLinePaidPaise * (selected[item.orderItemId] ?? 0)) / Math.max(1, item.orderedQuantity)), 0) ?? 0;
  const committed = data?.returns.filter(item => !['REJECTED', 'CANCELLED'].includes(item.status))
    .reduce((sum, item) => sum + item.refundAmountPaise, 0) ?? 0;
  const estimated = Math.min(Math.round(rawEstimate / 100) * 100, Math.max(0, orderTotalPaise - committed));
  const chooseProof = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true,
        selectionLimit: Math.max(1, 5 - proof.length), quality: 0.85 });
      if (!result.canceled) setProof(current => [...current, ...result.assets.map(asset => ({ uri: asset.uri,
        fileName: asset.fileName, mimeType: asset.mimeType }))].slice(0, 5));
    } catch { setError('Photos could not be selected.'); }
  };
  const submit = async () => {
    const items = Object.entries(selected).filter(([, quantity]) => quantity > 0).map(([orderItemId, quantity]) => ({ orderItemId, quantity }));
    if (!items.length) { setError('Select at least one item.'); return; }
    if (reason === 'OTHER' && details.trim().length < 3) { setError('Please add a few details for Other.'); return; }
    setBusy(true); setError('');
    try {
      const images = await Promise.all(proof.map(asset => returnsApi.upload(orderId, asset).then(result => result.url)));
      await returnsApi.create(orderId, { items, reason, preferredResolution: resolution,
        ...(details.trim() ? { description: details.trim() } : {}), ...(images.length ? { images } : {}) });
      setOpen(false); setSelected({}); setProof([]); await load(); onSubmitted?.();
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Return request could not be submitted.'); }
    finally { setBusy(false); }
  };
  const cancel = async (id: string) => {
    setBusy(true); setError('');
    try { await returnsApi.cancel(id); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Return request could not be cancelled.'); }
    finally { setBusy(false); }
  };
  return <View style={{ gap: 12 }}>
    <Pressable accessibilityRole="button" onPress={() => { void load(); }} style={{ alignSelf: 'flex-end', paddingVertical: 5 }}><AppText variant="navLabel" style={{ color: theme.colors.caramelBrown }}>Refresh returns</AppText></Pressable>
    {canStartReturn(data) ? <AppButton onPress={() => setOpen(true)}>Return Items</AppButton> : data?.reasonIfIneligible ? <AppText variant="navLabel" style={{ color: theme.colors.softGrey }}>{data.reasonIfIneligible}</AppText> : null}
    {data?.returns.map(request => <View key={request.id} style={{ padding: 16, borderRadius: 18, backgroundColor: theme.colors.white,
      borderWidth: 1, borderColor: theme.colors.softBeige, gap: 8 }}>
      <AppText style={{ fontFamily: theme.fonts.manropeBold, color: theme.colors.charcoal }}>Return {request.returnNumber}</AppText>
      <AppText style={{ color: request.status === 'REJECTED' || request.status === 'CANCELLED' ? theme.colors.terracottaRed : theme.colors.eucalyptus,
        fontFamily: theme.fonts.manropeSemiBold }}>{request.status.replace(/_/g, ' ')}</AppText>
      {request.status !== 'REJECTED' && request.status !== 'CANCELLED' ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
        {steps.map((step, index) => <AppText key={step} style={{ fontSize: 11, color: index <= steps.indexOf(request.status) ? theme.colors.eucalyptus : theme.colors.softGrey }}>
          {index ? '→ ' : ''}{step.replace(/_/g, ' ').toLowerCase()}</AppText>)}
      </View> : null}
      <AppText variant="navLabel">{request.items.map(item => `${item.productName} × ${item.quantity}`).join(', ')}</AppText>
      <AppText variant="navLabel">{request.preferredResolution === 'REFUND' ? 'Refund' : 'Replacement'} · {formatInr(request.refundAmountPaise)}</AppText>
      {request.pickupDate ? <AppText variant="navLabel">Pickup: {new Date(request.pickupDate).toLocaleDateString('en-IN')}</AppText> : null}
      {request.refundReference ? <AppText variant="navLabel">Refund reference: {request.refundReference}</AppText> : null}
      {request.adminNote ? <AppText variant="navLabel">{request.adminNote}</AppText> : null}
      {request.status === 'REQUESTED' ? <AppButton variant="outline" disabled={busy} onPress={() => { void cancel(request.id); }}>Cancel Request</AppButton> : null}
    </View>)}
    {error && !open ? <AppText accessibilityRole="alert" style={{ color: theme.colors.error }}>{error}</AppText> : null}
    <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.cream }}>
        <View style={{ padding: 16, borderBottomWidth: 1, borderColor: theme.colors.softBeige, flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText style={{ fontFamily: theme.fonts.cormorantBold, fontSize: 30, color: theme.colors.charcoal }}>Return Request</AppText>
          <Pressable onPress={() => setOpen(false)} accessibilityRole="button"><AppText>Close ×</AppText></Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
          <AppText style={{ fontFamily: theme.fonts.manropeBold }}>Select pieces and quantity</AppText>
          {data?.returnableItems.filter(item => item.returnableQuantity > 0).map(item => <View key={item.orderItemId}
            style={{ padding: 14, borderRadius: 16, backgroundColor: theme.colors.white, gap: 7 }}>
            <AppText style={{ fontFamily: theme.fonts.manropeSemiBold }}>{item.productName}</AppText>
            <AppText variant="navLabel">Up to {item.returnableQuantity} · {formatInr(item.unitRefundPaise)} each</AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove one ${item.productName}`} onPress={() => setSelected(current => ({ ...current, [item.orderItemId]: Math.max(0, (current[item.orderItemId] ?? 0) - 1) }))}><AppText style={{ fontSize: 24 }}>−</AppText></Pressable>
              <AppText style={{ fontVariant: ['tabular-nums', 'lining-nums'] }}>{selected[item.orderItemId] ?? 0}</AppText>
              <Pressable accessibilityRole="button" accessibilityLabel={`Add one ${item.productName}`} onPress={() => setSelected(current => ({ ...current, [item.orderItemId]: Math.min(item.returnableQuantity, (current[item.orderItemId] ?? 0) + 1) }))}><AppText style={{ fontSize: 24 }}>+</AppText></Pressable>
            </View>
          </View>)}
          <AppText style={{ fontFamily: theme.fonts.manropeBold }}>Reason</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{reasons.map(([value, label]) => <Pressable key={value} onPress={() => setReason(value)}
            style={{ padding: 10, borderRadius: 999, backgroundColor: reason === value ? theme.colors.softBeige : theme.colors.white }}><AppText>{label}</AppText></Pressable>)}</View>
          <AppText style={{ fontFamily: theme.fonts.manropeBold }}>Preferred resolution</AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>{(['REFUND', 'REPLACEMENT'] as const).map(value => <Pressable key={value} onPress={() => setResolution(value)}
            style={{ padding: 10, borderRadius: 999, backgroundColor: resolution === value ? theme.colors.softBeige : theme.colors.white }}><AppText>{value === 'REFUND' ? 'Refund' : 'Replacement'}</AppText></Pressable>)}</View>
          <TextInput accessibilityLabel="Return details" placeholder="Add details (optional)" multiline value={details} onChangeText={setDetails}
            maxLength={1500} style={{ minHeight: 90, padding: 14, textAlignVertical: 'top', backgroundColor: theme.colors.white,
              borderRadius: 14, color: theme.colors.charcoal, fontFamily: theme.fonts.manropeRegular }} />
          {data?.uploadsEnabled ? <View style={{ gap: 8 }}>
            <AppButton variant="outline" onPress={() => { void chooseProof(); }}>Add Proof Photos ({proof.length}/5)</AppButton>
            {proof.map((asset, index) => <View key={`${asset.uri}-${index}`} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText numberOfLines={1} style={{ flex: 1 }}>{asset.fileName ?? `Photo ${index + 1}`}</AppText>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove photo ${index + 1}`} onPress={() => setProof(current => current.filter((_, value) => value !== index))}><AppText>Remove</AppText></Pressable>
            </View>)}
          </View> : null}
          <AppText style={{ fontFamily: theme.fonts.manropeBold, fontVariant: ['tabular-nums', 'lining-nums'] }}>Estimated refund {formatInr(estimated)}</AppText>
          {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.error }}>{error}</AppText> : null}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 10, padding: 16, backgroundColor: theme.colors.white }}>
          <AppButton variant="outline" size="sm" disabled={busy} style={{ flex: 1 }} contentStyle={{ height: 44, minHeight: 44, paddingHorizontal: 12, paddingVertical: 0, borderRadius: 999 }} onPress={close}>Cancel</AppButton>
          <AppButton variant="primary" size="sm" loading={busy} style={{ flex: 1 }} contentStyle={{ height: 44, minHeight: 44, paddingHorizontal: 12, paddingVertical: 0, borderRadius: 999 }} onPress={() => { void submit(); }}>Submit Return</AppButton>
        </View>
      </SafeAreaView>
    </Modal>
  </View>;
}
