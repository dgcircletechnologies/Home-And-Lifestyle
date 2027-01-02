import React, { useRef, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { theme } from '../config/theme';
import { ApiError } from '../services/apiClient';
import type { Address, AddressInput } from '../types';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { FormField } from './FormField';

type Field = keyof AddressInput;
type AddressDraft = AddressInput & { line2: string; label: 'Home' | 'Office' | 'Other'; isDefault: boolean };
const blank: AddressDraft = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '',
  pinCode: '', label: 'Home', isDefault: false };
const fromAddress = (address?: Address): AddressDraft => address ? {
  fullName: address.fullName, phone: address.phone, line1: address.line1, line2: address.line2 ?? '',
  city: address.city, state: address.state, pinCode: address.pinCode,
  label: address.label ?? 'Other', isDefault: address.isDefault,
} : { ...blank };
const required = (value: string, max: number) => !value.trim() ? 'This field is required.'
  : value.trim().length > max ? `Use ${max} characters or fewer.` : undefined;
export function validateAddress(value: AddressDraft): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  errors.fullName = required(value.fullName, 100);
  errors.line1 = required(value.line1, 200);
  errors.city = required(value.city, 100);
  errors.state = required(value.state, 100);
  if (value.line2.trim().length > 200) errors.line2 = 'Use 200 characters or fewer.';
  if (!/^[6-9][0-9]{9}$/.test(value.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (!/^[1-9][0-9]{5}$/.test(value.pinCode)) errors.pinCode = 'Enter a valid 6-digit Indian PIN code.';
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => !!message)) as Partial<Record<Field, string>>;
}
export type AddressFormProps = { initial?: Address; title?: string;
  onSave: (input: AddressInput) => Promise<void>; onCancel: () => void };

export function AddressForm({ initial, title = 'Add a new address', onSave, onCancel }: AddressFormProps) {
  const [value, setValue] = useState<AddressDraft>(() => fromAddress(initial));
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState('');
  const [isSaving, setSaving] = useState(false);
  const locked = useRef(false);
  const change = <K extends keyof AddressDraft>(field: K, next: AddressDraft[K]) => {
    setValue(previous => ({ ...previous, [field]: next }));
    setErrors(previous => ({ ...previous, [field]: undefined }));
    setError('');
  };
  const submit = async () => {
    if (locked.current) return;
    const problems = validateAddress(value);
    setErrors(problems); setError('');
    if (Object.keys(problems).length) return;
    locked.current = true; setSaving(true);
    try {
      await onSave({ fullName: value.fullName.trim(), phone: value.phone,
        line1: value.line1.trim(), line2: value.line2.trim() || null,
        city: value.city.trim(), state: value.state.trim(), pinCode: value.pinCode,
        label: value.label, isDefault: value.isDefault });
    } catch (cause) {
      if (cause instanceof ApiError) setErrors(Object.fromEntries(
        Object.entries(cause.fields).map(([field, messages]) => [field, messages[0]])));
      setError(cause instanceof Error ? cause.message : 'Could not save this address.');
    } finally { locked.current = false; setSaving(false); }
  };
  return <View style={{ padding: 18, borderRadius: theme.radii.xl, backgroundColor: theme.colors.surface,
    borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card, gap: 15 }}>
    <AppText variant="sectionHeading" style={{ fontSize: 30, lineHeight: 35 }}>{title}</AppText>
    <FormField label="Full name *" value={value.fullName} maxLength={100} autoComplete="name"
      error={errors.fullName} onChangeText={text => change('fullName', text)} />
    <FormField label="Phone number *" value={value.phone} keyboardType="phone-pad" maxLength={10}
      autoComplete="tel-national" error={errors.phone}
      onChangeText={text => change('phone', text.replace(/\D/g, '').slice(0, 10))} />
    <FormField label="Address line 1 *" value={value.line1} maxLength={200}
      autoComplete="street-address" error={errors.line1} onChangeText={text => change('line1', text)} />
    <FormField label="Address line 2 / landmark" hint="Optional" value={value.line2} maxLength={200}
      error={errors.line2} onChangeText={text => change('line2', text)} />
    <FormField label="City *" value={value.city} maxLength={100}
      error={errors.city} onChangeText={text => change('city', text)} />
    <FormField label="State *" value={value.state} maxLength={100}
      error={errors.state} onChangeText={text => change('state', text)} />
    <FormField label="PIN code *" value={value.pinCode} keyboardType="number-pad" maxLength={6}
      autoComplete="postal-code" error={errors.pinCode}
      onChangeText={text => change('pinCode', text.replace(/\D/g, '').slice(0, 6))} />
    <View>
      <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold, letterSpacing: 0, marginBottom: 6 }}>Save as</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['Home', 'Office', 'Other'] as const).map(label => {
          const selected = value.label === label;
          return <Pressable key={label}
            accessibilityRole="radio" accessibilityState={{ checked: selected }}
            onPress={() => change('label', label)} style={{ height: 40, paddingHorizontal: 16,
              alignItems: 'center', justifyContent: 'center',
              borderRadius: theme.radii.pill, borderWidth: 1,
              borderColor: selected ? '#4C341E' : '#E5D6C4',
              backgroundColor: selected ? '#4C341E' : '#FFFFFF' }}>
            <AppText variant="navLabel" style={{ fontSize: 13,
              fontFamily: selected ? theme.fonts.manropeSemiBold : theme.fonts.manropeMedium,
              color: selected ? '#FFFFFF' : '#25221F' }}>
              {label}</AppText>
          </Pressable>;
        })}
      </View>
    </View>
    <View style={{ flexDirection: 'row',
        alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 6, minHeight: 48 }}>
      <Pressable accessibilityRole="button" onPress={() => change('isDefault', !value.isDefault)} style={{ flex: 1 }}>
        <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold, letterSpacing: 0 }}>
          Make this my default address</AppText>
      </Pressable>
      <Switch value={value.isDefault} onValueChange={next => change('isDefault', next)}
        trackColor={{ false: theme.colors.surfaceMuted, true: theme.colors.accent }}
        thumbColor={theme.colors.white} />
    </View>
    {error ? <AppText variant="navLabel" accessibilityRole="alert" style={{ color: theme.colors.error }}>{error}</AppText> : null}
    <View style={{ gap: 9 }}>
      <AppButton variant="primary" loading={isSaving} onPress={() => { void submit(); }}>Save Address</AppButton>
      <AppButton variant="ghost" disabled={isSaving} onPress={onCancel}>Cancel</AppButton>
    </View>
  </View>;
}
