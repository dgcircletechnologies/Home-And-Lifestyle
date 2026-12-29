import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Gift } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { CartLine } from '../types';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export type GiftWrapOptionProps = { item: CartLine; disabled?: boolean;
  onChange: (enabled: boolean, message: string | null) => Promise<void>;
  registerFlush?: (key: string, flush: () => Promise<void>) => () => void };
export function GiftWrapOption({ item, disabled = false, onChange, registerFlush }: GiftWrapOptionProps) {
  const [draft, setDraft] = useState(item.giftMessage ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const draftRef = useRef(draft);
  const serverMessage = useRef(item.giftMessage ?? '');
  const variantId = useRef(item.variantId);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const key = item.itemId ?? item.variantId;
  useEffect(() => {
    const incoming = item.giftMessage ?? '';
    if (variantId.current !== item.variantId || draftRef.current === serverMessage.current) {
      setDraft(incoming);
      draftRef.current = incoming;
    }
    variantId.current = item.variantId;
    serverMessage.current = incoming;
  }, [item.giftMessage, item.variantId]);
  const flush = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (!item.giftWrapSelected || !item.allowGiftMessage) return;
    const message = draftRef.current.trim() || null;
    if (message === item.giftMessage) return;
    setSaving(true); setError(null);
    try { await onChange(true, message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Gift message could not be saved.'); throw cause; }
    finally { setSaving(false); }
  }, [item.allowGiftMessage, item.giftMessage, item.giftWrapSelected, onChange]);
  useEffect(() => registerFlush?.(key, flush), [key, flush, registerFlush]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  if (!item.isGiftWrapEligible) return null;
  const change = (value: string) => {
    setDraft(value); draftRef.current = value; setError(null);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flush().catch(() => undefined); }, 550);
  };
  const toggle = async () => {
    if (disabled || saving) return;
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const next = !item.giftWrapSelected;
    setSaving(true); setError(null);
    try { await onChange(next, next ? draftRef.current.trim() || null : null); if (!next) { setDraft(''); draftRef.current = ''; } }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Gift options could not be saved.'); }
    finally { setSaving(false); }
  };
  return <View style={{ marginTop: 12, paddingVertical: 8 }}>
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: item.giftWrapSelected, disabled: disabled || saving }}
      onPress={() => { void toggle(); }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 34 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1, minWidth: 0 }}>
        <View style={{ width: 35, height: 21, borderRadius: theme.radii.pill,
          backgroundColor: item.giftWrapSelected ? theme.colors.accent : theme.colors.borderStrong,
          justifyContent: 'center', paddingHorizontal: 2 }}>
          <View style={{ width: 17, height: 17, borderRadius: theme.radii.pill,
            backgroundColor: theme.colors.white, alignSelf: item.giftWrapSelected ? 'flex-end' : 'flex-start' }} />
        </View>
        <Gift color={item.giftWrapSelected ? theme.colors.accent : theme.colors.inkSecondary} size={16} weight="regular" />
        <AppText variant="navLabel" numberOfLines={1} style={{ flexShrink: 1, fontFamily: theme.fonts.manropeSemiBold, fontSize: 12.5, lineHeight: 17 }}>
          Add gift wrapping
        </AppText>
      </View>
      <AppText style={{ flexShrink: 0, fontFamily: theme.fonts.manropeSemiBold, fontSize: 12, lineHeight: 17,
        color: theme.colors.price, fontVariant: ['tabular-nums', 'lining-nums'] }}>
        {item.giftWrapPricePaise === 0 ? 'Free' : `+${formatInr(item.giftWrapPricePaise)}${item.quantity > 1 ? ' each' : ''}`}
      </AppText>
    </Pressable>
    {item.giftWrapSelected && item.allowGiftMessage ? <View style={{ marginTop: 11 }}>
      <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold, marginBottom: 6 }}>
        Custom Gift Message <AppText variant="navLabel" style={{ color: theme.colors.inkMuted }}>(optional)</AppText>
      </AppText>
      <TextInput multiline maxLength={250} value={draft} onChangeText={change}
        onBlur={() => { void flush().catch(() => undefined); }} editable={!disabled}
        accessibilityLabel="Custom gift message" placeholder="Add a personal note for the recipient (optional)"
        placeholderTextColor={theme.colors.inkMuted} selectionColor={theme.colors.accent}
        style={{ minHeight: 84, padding: 11, borderWidth: 1, borderColor: theme.colors.borderStrong,
          borderRadius: theme.radii.md, backgroundColor: theme.colors.surface,
          color: theme.colors.ink, fontFamily: theme.fonts.manropeRegular, fontSize: 13,
          textAlignVertical: 'top' }} />
      <AppText variant="navLabel" style={{ textAlign: 'right', color: theme.colors.inkMuted,
        fontSize: 11, fontVariant: ['tabular-nums', 'lining-nums'], marginTop: 4 }}>{draft.length}/250</AppText>
    </View> : null}
    {saving ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted }}>Saving gift options…</AppText> : null}
    {error ? <AppText variant="navLabel" style={{ color: theme.colors.error }}>{error}</AppText> : null}
  </View>;
}
