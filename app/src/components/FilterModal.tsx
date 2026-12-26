import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CaretDown, Check, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { ShopPage } from '../types';
import { AppText } from './AppText';
import { type BrowseFilters, filterGroups, titleCase } from './browseFilters';

export type FilterModalProps = { visible: boolean; value: BrowseFilters; facets?: ShopPage['filters'];
  lockedCategory?: string; lockedCollection?: string; highestPricePaise?: number; categoryOptions?: { value: string; label: string }[];
  onApply: (filters: BrowseFilters) => void; onClose: () => void };
const caramel = theme.colors.caramelBrown;
const heading = '#F4EFE6';
const helper = 'rgba(213, 188, 161, 0.85)';
const border = 'rgba(255, 255, 255, 0.12)';
const optionsSurface = { backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: 12,
  paddingHorizontal: 14, paddingVertical: 12, marginHorizontal: 20, marginTop: 6, marginBottom: 10,
  borderLeftWidth: 2, borderLeftColor: 'rgba(213, 188, 161, 0.45)' } as const;
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export function FilterModal({ visible, value, facets = {}, lockedCategory, lockedCollection, highestPricePaise = 0, categoryOptions = [], onApply, onClose }: FilterModalProps) {
  const [draft, setDraft] = useState<BrowseFilters>(value);
  const [minimum, setMinimum] = useState('');
  const [maximum, setMaximum] = useState('');
  const [priceError, setPriceError] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['price']));
  const [trackWidth, setTrackWidth] = useState(0);
  const activeThumb = useRef<'min' | 'max'>('min');
  const highestPrice = Math.ceil(highestPricePaise / 100);
  const priceLimit = Math.max(1, highestPrice);
  const minValue = Math.min(priceLimit, Math.max(0, Number(minimum) || 0));
  const maxValue = Math.max(minValue, Math.min(priceLimit, maximum === '' ? priceLimit : Number(maximum) || 0));
  const trackTravel = Math.max(1, trackWidth - 26);
  const toggle = (key: string) => setExpanded(previous => { const next = new Set(previous); if (next.has(key)) next.delete(key); else next.add(key); return next; });
  const setPrice = (key: 'min' | 'max', text: string) => {
    setPriceError('');
    if (text === '') { (key === 'min' ? setMinimum : setMaximum)(''); return; }
    const amount = Math.min(priceLimit, Math.max(0, Math.floor(Number(text) || 0)));
    if (key === 'min') { setMinimum(String(amount)); if (maximum && Number(maximum) < amount) setMaximum(String(amount)); }
    else { setMaximum(String(amount)); if (minimum && Number(minimum) > amount) setMinimum(String(amount)); }
  };
  const moveThumb = (locationX: number) => {
    if (!trackWidth) return;
    const amount = Math.round(Math.min(1, Math.max(0, (locationX - 13) / trackTravel)) * priceLimit);
    setPrice(activeThumb.current, String(amount));
  };
  const sectionHeader = (key: string, label: string) => <Pressable accessibilityRole="button"
    accessibilityState={{ expanded: expanded.has(key) }} onPress={() => toggle(key)}
    style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 11 }}>
    <AppText style={{ color: expanded.has(key) ? '#D5BCA1' : heading, fontSize: 13, fontFamily: theme.fonts.manropeMedium, fontStyle: 'normal' }}>{label}</AppText>
    <View style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}>
      <CaretDown color={expanded.has(key) ? '#D5BCA1' : heading} size={16} style={{ transform: [{ rotate: expanded.has(key) ? '180deg' : '0deg' }] }} />
    </View>
  </Pressable>;
  const checkbox = (label: string, checked: boolean, onPress: () => void) => <Pressable accessibilityRole="checkbox"
    accessibilityState={{ checked }} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 }}>
    <View style={{ width: 19, height: 19, borderWidth: 1, borderRadius: 5, borderColor: checked ? caramel : 'rgba(244, 239, 230, 0.45)',
      backgroundColor: checked ? caramel : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
      {checked ? <Check color={theme.colors.white} size={13} weight="regular" /> : null}
    </View><AppText variant="bodyMedium" style={{ color: heading, fontSize: 12, lineHeight: 16, fontFamily: theme.fonts.manropeRegular, fontStyle: 'normal' }}>{label}</AppText>
  </Pressable>;
  useEffect(() => {
    if (!visible) return;
    setDraft(value);
    setMinimum(value.min === undefined ? '' : String(value.min));
    setMaximum(value.max === undefined ? '' : String(value.max));
    setPriceError('');
    setExpanded(new Set(['price']));
  }, [visible, value]);
  const apply = () => {
    const min = minimum.trim() === '' ? undefined : Number(minimum);
    const max = maximum.trim() === '' ? undefined : Number(maximum);
    if ([min, max].some(value => value !== undefined && (!Number.isInteger(value) || value < 0 || value > 10000000)) ||
      (min !== undefined && max !== undefined && min > max)) {
      setPriceError('Enter whole-number prices from 0 to 10,000,000, with minimum no greater than maximum.');
      return;
    }
    onApply({ ...draft, min, max });
    onClose();
  };
  const clear = () => { setDraft({}); setMinimum(''); setMaximum(''); setPriceError(''); };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.45)' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss filters" onPress={onClose} style={{ flex: 1 }} />
      <SafeAreaView edges={['bottom']} style={{ height: '82%', backgroundColor: 'transparent',
        borderTopLeftRadius: theme.radii.xl, borderTopRightRadius: theme.radii.xl, overflow: 'hidden',
        borderWidth: 1, borderBottomWidth: 0, borderColor: border }}>
        <BlurView intensity={65} tint="dark" experimentalBlurMethod="dimezisBlurView"
          style={{ flex: 1, backgroundColor: 'rgba(20, 20, 20, 0.72)' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20,
            paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: border }}>
            <AppText variant="sectionHeading" style={{ fontSize: 15, lineHeight: 20, fontFamily: theme.fonts.manropeSemiBold, fontStyle: 'italic', color: heading }}>Filters</AppText>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close filters" hitSlop={10}
              style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
              <X color={heading} size={20} weight="regular" />
            </Pressable>
          </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <View style={{ borderBottomWidth: 1, borderBottomColor: border }}>
            {sectionHeader('price', 'Price')}
            {expanded.has('price') ? <View style={optionsSurface}>
              <AppText style={{ color: helper, fontSize: 11, lineHeight: 15, marginBottom: 12, fontStyle: 'normal', fontVariant: ['tabular-nums', 'lining-nums'] }}>
                The highest price is ₹{number.format(highestPrice)}
              </AppText>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                {([['min', minimum, 'Minimum price'], ['max', maximum, 'Maximum price']] as const).map(([key, value, label], index) => <React.Fragment key={key}>
                  {index === 1 ? <AppText style={{ color: helper, fontSize: 14, fontStyle: 'normal' }}>–</AppText> : null}
                  <View style={{ flex: 1, minWidth: 0, height: 40, borderRadius: 999, borderWidth: 1,
                    borderColor: 'rgba(244, 239, 230, 0.35)', backgroundColor: 'rgba(255, 255, 255, 0.10)', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 }}>
                    <AppText style={{ color: heading, fontSize: 12, fontStyle: 'normal' }}>₹</AppText>
                    <TextInput accessibilityLabel={label} keyboardType="number-pad" value={value}
                      onChangeText={text => setPrice(key, text)} placeholder={index === 0 ? '0' : String(highestPrice)}
                      placeholderTextColor={helper} style={{ flex: 1, minWidth: 0, padding: 0, marginLeft: 4, color: heading,
                        fontFamily: theme.fonts.manropeRegular, fontSize: 12, fontStyle: 'normal', fontVariant: ['tabular-nums', 'lining-nums'] }} />
                  </View>
                </React.Fragment>)}
              </View>
              <View onLayout={event => setTrackWidth(event.nativeEvent.layout.width)}
                onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
                onResponderGrant={event => { const location = event.nativeEvent.locationX;
                  activeThumb.current = Math.abs((location - 13) / trackTravel * priceLimit - minValue) <= Math.abs((location - 13) / trackTravel * priceLimit - maxValue) ? 'min' : 'max'; moveThumb(location); }}
                onResponderMove={event => moveThumb(event.nativeEvent.locationX)}
                accessibilityLabel="Price range slider" style={{ width: '100%', height: 44, marginTop: 16,
                  marginBottom: 8, borderWidth: 0, borderRadius: 0, backgroundColor: 'transparent', justifyContent: 'center' }}>
                <View pointerEvents="none" style={{ position: 'absolute', left: 13, right: 13,
                  height: 3, borderRadius: 3, backgroundColor: 'rgba(255, 255, 255, 0.22)' }} />
                <View pointerEvents="none" style={{ position: 'absolute', left: 13 + minValue / priceLimit * trackTravel,
                  width: (maxValue - minValue) / priceLimit * trackTravel, height: 3, backgroundColor: '#D5BCA1' }} />
                {([minValue, maxValue] as const).map((value, index) => <View key={index} pointerEvents="none"
                  style={{ position: 'absolute', left: value / priceLimit * trackTravel, width: 26, height: 26,
                    borderRadius: 13, borderWidth: 2, borderColor: caramel, backgroundColor: theme.colors.white,
                    alignItems: 'center', justifyContent: 'center', shadowColor: theme.colors.charcoal, shadowOpacity: 0.14,
                    shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
                  <AppText style={{ color: caramel, fontSize: 9, letterSpacing: -1, fontStyle: 'normal' }}>|||</AppText>
                </View>)}
              </View>
              {priceError ? <AppText variant="navLabel" style={{ color: '#FFB4A9', fontStyle: 'normal' }}>{priceError}</AppText> : null}
            </View> : null}
          </View>
          {filterGroups.filter(([key]) => (key !== 'category' || !lockedCategory || categoryOptions.length > 0) && !(key === 'collection' && lockedCollection)).map(([key, label]) => {
            const options = key === 'category' && lockedCategory ? [...categoryOptions] : [...(facets[key] ?? [])];
            const selected = (draft[key] ?? '').split(',').filter(Boolean);
            for (const item of selected) if (!(key === 'category' && lockedCategory) && !options.some(option => option.value === item))
              options.unshift({ value: item, label: titleCase(item) });
            if (!options.length) return null;
            return <View key={key} style={{ borderBottomWidth: 1, borderBottomColor: border }}>
              {sectionHeader(key, lockedCategory && key === 'category' ? 'Subcategories' : label)}
              {expanded.has(key) ? <View style={[optionsSurface, { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }]}>
                {options.map(option => {
                  const active = selected.includes(option.value);
                  return <Pressable key={option.value} accessibilityRole="button" accessibilityState={{ selected: active }}
                    onPress={() => setDraft(previous => {
                      const values = new Set((previous[key] ?? '').split(',').filter(Boolean));
                      if (values.has(option.value)) values.delete(option.value); else values.add(option.value);
                      return { ...previous, [key]: [...values].join(',') || undefined };
                    })}
                    style={{ paddingHorizontal: 11, paddingVertical: 7, borderRadius: theme.radii.pill, borderWidth: 1,
                      borderColor: active ? caramel : 'rgba(244, 239, 230, 0.40)',
                      backgroundColor: active ? caramel : 'transparent' }}>
                    <AppText variant="navLabel" style={{ fontSize: 12, lineHeight: 16, fontFamily: theme.fonts.manropeRegular, fontStyle: 'normal', color: active ? theme.colors.white : heading }}>
                      {titleCase(option.label || option.value)}
                    </AppText>
                  </Pressable>;
                })}
              </View> : null}
            </View>;
          })}
          <View style={{ borderBottomWidth: 1, borderBottomColor: border }}>
            {sectionHeader('availability', 'Availability')}
            {expanded.has('availability') ? <View style={optionsSurface}>
              {checkbox('In Stock Only', Boolean(draft.stock), () => setDraft(previous => ({ ...previous, stock: previous.stock ? undefined : true })))}
            </View> : null}
          </View>
          <View style={{ borderBottomWidth: 1, borderBottomColor: border }}>
            {sectionHeader('offers', 'Offers & Discounts')}
            {expanded.has('offers') ? <View style={optionsSurface}>
              {checkbox('On Sale / Active Offer', Boolean(draft.sale), () => setDraft(previous => ({ ...previous, sale: previous.sale ? undefined : true })))}
            </View> : null}
          </View>
        </ScrollView>
          <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 12,
            backgroundColor: 'rgba(20, 20, 20, 0.88)', borderTopWidth: 1, borderTopColor: border }}>
            <Pressable accessibilityRole="button" onPress={clear} style={{ flex: 1, minHeight: 40, borderRadius: 999,
              borderWidth: 1, borderColor: 'rgba(244, 239, 230, 0.40)', alignItems: 'center', justifyContent: 'center' }}>
              <AppText variant="button" style={{ fontSize: 12, color: heading, fontStyle: 'normal' }}>CLEAR</AppText>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={apply} style={{ flex: 1, minHeight: 40, borderRadius: 999,
              backgroundColor: caramel, alignItems: 'center', justifyContent: 'center' }}>
              <AppText variant="button" style={{ fontSize: 12, color: '#FFFFFF', fontStyle: 'normal' }}>APPLY FILTER</AppText>
            </Pressable>
          </View>
        </BlurView>
      </SafeAreaView>
    </View>
  </Modal>;
}
