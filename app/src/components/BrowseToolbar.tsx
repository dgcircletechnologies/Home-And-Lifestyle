import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ArrowUpDown, ChevronDown, SlidersHorizontal, X } from 'lucide-react-native';
import { theme } from '../config/theme';
import type { ShopPage } from '../types';
import { AppText } from './AppText';
import { type BrowseFilterKey, type BrowseFilters, type BrowseSort, filterCount, filterGroups, sortOptions, titleCase } from './browseFilters';

export type BrowseToolbarProps = { filters: BrowseFilters; sort: BrowseSort; facets?: ShopPage['filters'];
  shown: number; total: number; showFilters?: boolean; onOpenFilters?: () => void;
  onOpenSort: () => void; onRemoveFilter?: (key: BrowseFilterKey) => void };
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export function BrowseToolbar({ filters, sort, facets = {}, shown, total, showFilters = true, onOpenFilters,
  onOpenSort, onRemoveFilter }: BrowseToolbarProps) {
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
  return <View style={{ backgroundColor: theme.colors.background, borderBottomWidth: 1,
    borderBottomColor: theme.colors.border, paddingBottom: 9 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 16, minHeight: 49 }}>
      {showFilters ? <Pressable accessibilityRole="button" accessibilityLabel="Open filters" onPress={onOpenFilters}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, minHeight: 36,
          borderRadius: theme.radii.pill, borderWidth: 1, borderColor: theme.colors.borderStrong,
          backgroundColor: theme.colors.surface }}>
        <SlidersHorizontal color={theme.colors.ink} size={14} strokeWidth={1.7} />
        <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold }}>Filters</AppText>
        {active ? <View style={{ minWidth: 19, height: 19, borderRadius: theme.radii.pill,
          backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center' }}>
          <AppText variant="navLabel" style={{ color: theme.colors.white, fontSize: 10,
            lineHeight: 15, fontVariant: ['tabular-nums'] }}>{active}</AppText>
        </View> : null}
      </Pressable> : null}
      <AppText variant="navLabel" numberOfLines={1} style={{ flex: 1, fontSize: 11,
        color: theme.colors.inkSecondary, fontVariant: ['tabular-nums'] }}>
        {total ? `Showing 1–${number.format(shown)} of ${number.format(total)}` : 'Showing 0 products'}
      </AppText>
      <Pressable accessibilityRole="button" accessibilityLabel={`Sort by ${sortOptions.find(item => item.value === sort)?.label}`}
        onPress={onOpenSort} style={{ minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 5,
          paddingHorizontal: 10, borderRadius: theme.radii.pill, borderWidth: 1,
          borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.surface }}>
        <ArrowUpDown color={theme.colors.ink} size={13} strokeWidth={1.7} />
        <AppText variant="navLabel" style={{ fontFamily: theme.fonts.manropeSemiBold, fontSize: 11 }}>Sort by</AppText>
        <ChevronDown color={theme.colors.inkSecondary} size={13} strokeWidth={1.7} />
      </Pressable>
    </View>
    {entries.length && onRemoveFilter ? <ScrollView horizontal showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 7, paddingTop: 5, paddingBottom: 3 }}>
      {entries.map(([key, value]) => <Pressable key={key} accessibilityRole="button"
        accessibilityLabel={`Remove ${labelFor(key, value)} filter`} onPress={() => onRemoveFilter(key)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: theme.radii.pill,
          backgroundColor: theme.colors.surfaceMuted, paddingVertical: 7, paddingHorizontal: 10,
          borderWidth: 1, borderColor: theme.colors.border }}>
        <AppText variant="navLabel" style={{ fontSize: 11 }}>{labelFor(key, value)}</AppText>
        <X color={theme.colors.inkSecondary} size={12} strokeWidth={1.7} />
      </Pressable>)}
    </ScrollView> : null}
  </View>;
}
