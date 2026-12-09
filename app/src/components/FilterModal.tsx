import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { ShopPage } from '../types';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { type BrowseFilters, filterGroups, titleCase } from './browseFilters';

export type FilterModalProps = { visible: boolean; value: BrowseFilters; facets?: ShopPage['filters'];
  lockedCategory?: string; categoryOptions?: { value: string; label: string }[];
  onApply: (filters: BrowseFilters) => void; onClose: () => void };
export function FilterModal({ visible, value, facets = {}, lockedCategory, categoryOptions = [], onApply, onClose }: FilterModalProps) {
  const [draft, setDraft] = useState<BrowseFilters>(value);
  const [minimum, setMinimum] = useState('');
  const [maximum, setMaximum] = useState('');
  const [priceError, setPriceError] = useState('');
  useEffect(() => {
    if (!visible) return;
    setDraft(value);
    setMinimum(value.min === undefined ? '' : String(value.min));
    setMaximum(value.max === undefined ? '' : String(value.max));
    setPriceError('');
  }, [visible, value]);
  const apply = () => {
    const min = minimum.trim() === '' ? undefined : Number(minimum);
    const max = maximum.trim() === '' ? undefined : Number(maximum);
    if ([min, max].some(number => number !== undefined && (!Number.isInteger(number) || number < 0 || number > 10000000)) ||
      (min !== undefined && max !== undefined && min > max)) {
      setPriceError('Enter whole-number prices from 0 to 10,000,000, with minimum no greater than maximum.');
      return;
    }
    onApply({ ...draft, min, max });
    onClose();
  };
  const clear = () => { setDraft({}); setMinimum(''); setMaximum(''); setPriceError(''); };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss filters" onPress={onClose} style={{ flex: 1 }} />
      <SafeAreaView edges={['bottom']} style={{ height: '82%', backgroundColor: theme.colors.background,
        borderTopLeftRadius: theme.radii.xl, borderTopRightRadius: theme.radii.xl, overflow: 'hidden' }}>
        <AmbientBackdrop variant="quiet" />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20,
          paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
          <AppText variant="sectionHeading" style={{ fontSize: 30 }}>Filters</AppText>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close filters" hitSlop={10}
            style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
            <X color={theme.colors.ink} size={22} weight="regular" />
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
          {filterGroups.filter(([key]) => key !== 'category' || !lockedCategory || categoryOptions.length > 0).map(([key, label]) => {
            const options = key === 'category' && lockedCategory ? [...categoryOptions] : [...(facets[key] ?? [])];
            const selected = (draft[key] ?? '').split(',').filter(Boolean);
            for (const item of selected) if (!(key === 'category' && lockedCategory) && !options.some(option => option.value === item))
              options.unshift({ value: item, label: titleCase(item) });
            if (!options.length) return null;
            return <View key={key} style={{ paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
              <AppText variant="cardTitle" style={{ marginBottom: 10 }}>{label}</AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {options.map(option => {
                  const active = selected.includes(option.value);
                  return <Pressable key={option.value} accessibilityRole="button" accessibilityState={{ selected: active }}
                    onPress={() => setDraft(previous => {
                      const values = new Set((previous[key] ?? '').split(',').filter(Boolean));
                      if (values.has(option.value)) values.delete(option.value); else values.add(option.value);
                      return { ...previous, [key]: [...values].join(',') || undefined };
                    })}
                    style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: theme.radii.pill, borderWidth: 1,
                      borderColor: active ? theme.colors.ink : theme.colors.borderStrong,
                      backgroundColor: active ? theme.colors.ink : theme.colors.surface }}>
                    <AppText variant="navLabel" style={{ color: active ? theme.colors.white : theme.colors.ink }}>
                      {titleCase(option.label || option.value)}
                    </AppText>
                  </Pressable>;
                })}
              </View>
            </View>;
          })}
          <View style={{ paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
            <AppText variant="cardTitle" style={{ marginBottom: 10 }}>Price Range</AppText>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {([['Minimum', minimum, setMinimum], ['Maximum', maximum, setMaximum]] as const).map(([label, current, setter]) =>
                <View key={label} style={{ flex: 1 }}>
                  <AppText variant="navLabel" style={{ marginBottom: 5 }}>{label}</AppText>
                  <TextInput accessibilityLabel={`${label} price in INR`} keyboardType="number-pad" value={current}
                    onChangeText={text => { setter(text); setPriceError(''); }} placeholder={label === 'Minimum' ? '₹ Min' : '₹ Max'}
                    placeholderTextColor={theme.colors.inkMuted} style={{ color: theme.colors.ink, fontFamily: theme.fonts.manropeMedium,
                      fontVariant: ['tabular-nums'], backgroundColor: theme.colors.surface, borderWidth: 1,
                      borderColor: theme.colors.borderStrong, borderRadius: theme.radii.md, paddingHorizontal: 12, height: 46 }} />
                </View>)}
            </View>
            {priceError ? <AppText variant="navLabel" style={{ color: theme.colors.error, marginTop: 7 }}>{priceError}</AppText> : null}
          </View>
          <View style={{ paddingVertical: 16 }}>
            <AppText variant="cardTitle" style={{ marginBottom: 10 }}>Availability</AppText>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: Boolean(draft.stock) }}
              onPress={() => setDraft(previous => ({ ...previous, stock: previous.stock ? undefined : true }))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
              <View style={{ width: 21, height: 21, borderWidth: 1, borderRadius: 5, borderColor: theme.colors.accent,
                backgroundColor: draft.stock ? theme.colors.accent : theme.colors.surface,
                alignItems: 'center', justifyContent: 'center' }}>
                {draft.stock ? <Check color={theme.colors.white} size={14} weight="regular" /> : null}
              </View><AppText variant="bodyMedium">In Stock Only</AppText>
            </Pressable>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: Boolean(draft.sale) }}
              onPress={() => setDraft(previous => ({ ...previous, sale: previous.sale ? undefined : true }))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
              <View style={{ width: 21, height: 21, borderWidth: 1, borderRadius: 5, borderColor: theme.colors.accent,
                backgroundColor: draft.sale ? theme.colors.accent : theme.colors.surface,
                alignItems: 'center', justifyContent: 'center' }}>
                {draft.sale ? <Check color={theme.colors.white} size={14} weight="regular" /> : null}
              </View><AppText variant="bodyMedium">On Sale Only</AppText>
            </Pressable>
          </View>
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 9,
          backgroundColor: theme.colors.surface, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
          <View style={{ flex: 1 }}><AppButton variant="outline" onPress={clear}>Clear All</AppButton></View>
          <View style={{ flex: 1 }}><AppButton variant="primary" onPress={apply}>Apply Filters</AppButton></View>
        </View>
      </SafeAreaView>
    </View>
  </Modal>;
}
