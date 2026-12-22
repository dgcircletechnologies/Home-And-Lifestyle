import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { theme } from '../config/theme';
import type { Address } from '../types';
import { AppText } from './AppText';

export type AddressCardProps = {
  address: Address;
  mode?: 'management' | 'selection';
  selected?: boolean;
  busy?: boolean;
  onSelect?: (address: Address) => void;
  onEdit?: (address: Address) => void;
  onSetDefault?: (address: Address) => void;
  onDelete?: (address: Address) => void;
};

export function AddressCard({ address, mode = 'management', selected = false, busy = false,
  onSelect, onEdit, onSetDefault, onDelete }: AddressCardProps) {
  const confirmDelete = () => Alert.alert('Delete address?',
    `Delete the address for ${address.fullName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete?.(address) },
    ]);
  const content = <>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, marginBottom: 7 }}>
      <AppText variant="cardTitle" style={{ flexShrink: 1 }}>{address.fullName}</AppText>
      {address.label ? <View style={{ paddingHorizontal: 8, paddingVertical: 3,
        backgroundColor: theme.colors.surfaceMuted, borderRadius: theme.radii.pill }}>
        <AppText variant="navLabel" style={{ fontSize: 11, color: theme.colors.accent }}>{address.label}</AppText>
      </View> : null}
      {address.isDefault ? <View style={{ paddingHorizontal: 8, paddingVertical: 3,
        backgroundColor: theme.colors.ink, borderRadius: theme.radii.pill }}>
        <AppText variant="navLabel" style={{ fontSize: 11, color: theme.colors.white }}>Default</AppText>
      </View> : null}
      {mode === 'selection' ? <View style={{ marginLeft: 'auto', width: 22, height: 22,
        borderRadius: 11, borderWidth: 2, borderColor: selected ? theme.colors.accent : theme.colors.borderStrong,
        alignItems: 'center', justifyContent: 'center' }}>
        {selected ? <View style={{ width: 11, height: 11, borderRadius: 6,
          backgroundColor: theme.colors.accent }} /> : null}
      </View> : null}
    </View>
    <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary }}>{address.line1}</AppText>
    {address.line2 ? <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary }}>{address.line2}</AppText> : null}
    <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary, fontVariant: ['tabular-nums', 'lining-nums'] }}>
      {address.city}, {address.state} {address.pinCode}
    </AppText>
    <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary, fontVariant: ['tabular-nums', 'lining-nums'], marginTop: 4 }}>
      +91 {address.phone}
    </AppText>
  </>;
  const cardStyle = { padding: 16, minHeight: 190, backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.xl, borderWidth: selected ? 2 : 1,
    borderColor: selected || address.isDefault ? theme.colors.caramelBrown : theme.colors.border, ...theme.shadows.card };
  if (mode === 'selection') return <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected, disabled: busy }}
    accessibilityLabel={`${address.fullName}, ${address.line1}, ${address.city}, ${address.pinCode}`}
    disabled={busy} onPress={() => onSelect?.(address)} style={cardStyle}>{content}</Pressable>;
  const action = (label: string, onPress: () => void, destructive = false) => <Pressable key={label}
    accessibilityRole="button" disabled={busy} onPress={onPress}
    style={{ minHeight: 40, paddingHorizontal: 8, justifyContent: 'center', opacity: busy ? 0.45 : 1 }}>
    <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold,
      color: destructive ? theme.colors.error : theme.colors.accent }}>{label}</AppText>
  </Pressable>;
  return <View style={cardStyle}>{content}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 'auto', paddingTop: 6,
      borderTopWidth: 1, borderTopColor: theme.colors.border }}>
      {onEdit ? action('Edit', () => onEdit(address)) : null}
      {!address.isDefault && onSetDefault ? action('Set as Default', () => onSetDefault(address)) : null}
      {onDelete ? action('Delete', confirmDelete, true) : null}
    </View>
  </View>;
}
