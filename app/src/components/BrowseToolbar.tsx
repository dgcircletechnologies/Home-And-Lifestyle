import React from 'react';
import { Pressable, View } from 'react-native';
import { ArrowsDownUp, CaretDown, SlidersHorizontal, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { ShopPage } from '../types';
import { AnimatedIconButton } from './AnimatedIconButton';
import { AppText } from './AppText';
import { type BrowseFilterKey, type BrowseFilters, type BrowseSort, filterCount, filterGroups, sortOptions, titleCase } from './browseFilters';

export type BrowseToolbarProps = { filters: BrowseFilters; sort: BrowseSort; facets?: ShopPage['filters'];
  shown: number; total: number; showFilters?: boolean; onOpenFilters?: () => void;
  onOpenSort: () => void; onRemoveFilter?: (key: BrowseFilterKey) => void; onClearAll?: () => void; scopeLabel?: string };
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export function BrowseToolbar({ filters, sort, facets = {}, shown, total, showFilters = true, onOpenFilters,
  onOpenSort, onRemoveFilter, onClearAll, scopeLabel }: BrowseToolbarProps) {
  const active = filterCount(filters);
  const entries = Object.entries(filters).filter(([, value]) => value !== undefined && value !== false && value !== '') as [BrowseFilterKey, string | number | boolean][];
  const labelFor = (key: BrowseFilterKey, value: string | number | boolean) => {
    if (key === 'stock') return 'In Stock Only';
    if (key === 'sale') return 'On Sale Only';
    if (key === 'min') return `Price: From ₹${number.format(Number(value))}`;
    if (key === 'max') return `Price: Up to ₹${number.format(Number(value))}`;
    const name = filterGroups.find(([group]) => group === key)?.[1] ?? titleCase(key);
    const values = String(value).split(',').filter(Boolean);
    return `${name}: ${values.map(item => titleCase(facets[key]?.find(option => option.value === item)?.label ?? item)).join(', ')}`;
  };
  return <View style={{ backgroundColor: theme.colors.background, borderTopWidth: 1, borderBottomWidth: 1,
    borderColor: theme.colors.border, paddingVertical: 9 }}>
    <View style={{ flexDirection: 'row', alignItems: 'stretch', gap: 10, paddingHorizontal: 16 }}>
      {showFilters ? <AnimatedIconButton accessibilityRole="button" accessibilityLabel={`Open filters${active ? `, ${active} active` : ''}`} onPress={onOpenFilters} size={44}
        style={{ flex: 1, minWidth: 0, borderRadius: theme.radii.pill, borderWidth: 1, borderColor: theme.colors.borderStrong,
          backgroundColor: theme.colors.surface }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 42 }}>
          <SlidersHorizontal color={theme.colors.ink} size={14} weight="regular" />
          <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>Filters</AppText>
          {active ? <View style={{ minWidth: 26, height: 19, borderRadius: theme.radii.pill,
            backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center' }}>
            <AppText variant="navLabel" style={{ color: theme.colors.white, fontSize: 10,
              lineHeight: 15, fontVariant: ['tabular-nums'] }}>({active})</AppText>
          </View> : null}
        </View>
      </AnimatedIconButton> : null}
      <AnimatedIconButton accessibilityRole="button" accessibilityLabel={`Sort by ${sortOptions.find(item => item.value === sort)?.label}`}
        onPress={onOpenSort} size={44} style={{ flex: 1, minWidth: 0, borderRadius: theme.radii.pill, borderWidth: 1,
          borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.surface }}>
        <View style={{ minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <ArrowsDownUp color={theme.colors.ink} size={13} weight="regular" />
          <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>Sort by</AppText>
          <CaretDown color={theme.colors.inkSecondary} size={13} weight="regular" />
        </View>
      </AnimatedIconButton>
    </View>
    <AppText variant="navLabel" numberOfLines={1} style={{ marginTop: 7, paddingHorizontal: 16, fontSize: 11,
      color: theme.colors.inkSecondary, fontVariant: ['tabular-nums'] }}>
      {total ? `Showing 1–${number.format(shown)} of ${number.format(total)} products` : 'Showing 0 products'}
    </AppText>
    {(scopeLabel || entries.length && onRemoveFilter) ? <View
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 2 }}>
      {scopeLabel ? <View style={{ justifyContent: 'center', borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.backgroundAlt, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1,
        borderColor: 'rgba(53, 75, 61, 0.25)', maxWidth: '100%' }}>
        <AppText variant="navLabel" style={{ fontSize: 13, lineHeight: 18, fontFamily: theme.fonts.manropeSemiBold,
          color: '#1C1F1D', flexShrink: 1 }}>{scopeLabel}</AppText>
      </View> : null}
      {onRemoveFilter && entries.map(([key, value]) => <Pressable key={key} accessibilityRole="button"
        accessibilityLabel={`Remove ${labelFor(key, value)} filter`} onPress={() => onRemoveFilter(key)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: theme.radii.pill,
          backgroundColor: '#FFFFFF', paddingVertical: 6, paddingHorizontal: 14,
          borderWidth: 1, borderColor: 'rgba(53, 75, 61, 0.25)', maxWidth: '100%' }}>
        <AppText variant="navLabel" style={{ fontSize: 13, lineHeight: 18, fontFamily: theme.fonts.manropeSemiBold,
          color: '#1C1F1D', flexShrink: 1 }}>{labelFor(key, value)}</AppText>
        <View style={{ flexShrink: 0 }}><X color="#354B3D" size={14} weight="bold" /></View>
      </Pressable>)}
      {onClearAll && entries.length > 0 ? <Pressable accessibilityRole="button" accessibilityLabel="Clear all filters"
        onPress={onClearAll} style={{ paddingVertical: 6, paddingHorizontal: 2 }}>
        <AppText variant="navLabel" style={{ fontSize: 13, lineHeight: 18, fontFamily: theme.fonts.manropeSemiBold,
          color: '#354B3D', textDecorationLine: 'underline' }}>Clear all filters</AppText>
      </Pressable> : null}
    </View> : null}
  </View>;
}
