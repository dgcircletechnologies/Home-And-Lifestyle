import React from 'react';
import { Pressable, View } from 'react-native';
import { ArrowsDownUp, CaretDown, SlidersHorizontal, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { ShopPage } from '../types';
import { AnimatedIconButton } from './AnimatedIconButton';
import { AppText } from './AppText';
import { type BrowseFilterKey, type BrowseFilters, type BrowseSort, filterCount, filterGroups, selectedFilterValues, sortOptions, titleCase } from './browseFilters';

export type BrowseToolbarProps = { filters: BrowseFilters; sort: BrowseSort; facets?: ShopPage['filters'];
  shown: number; total: number; showFilters?: boolean; onOpenFilters?: () => void;
  onOpenSort: () => void; onRemoveFilter?: (key: BrowseFilterKey, value?: string) => void; onClearAll?: () => void; scopeLabel?: string };
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export function BrowseToolbar({ filters, sort, facets = {}, shown, total, showFilters = true, onOpenFilters,
  onOpenSort, onRemoveFilter, onClearAll, scopeLabel }: BrowseToolbarProps) {
  const active = filterCount(filters);
  const chips: { key: BrowseFilterKey; value?: string; label: string }[] = selectedFilterValues(filters).map(({ key, value }) => ({
    key, value, label: `${filterGroups.find(([group]) => group === key)?.[1] ?? titleCase(key)}: ${facets[key]?.find(option => option.value === value)?.label ?? titleCase(value)}`,
  }));
  if (filters.min !== undefined || filters.max !== undefined) chips.push({ key: 'min', label: `Price: ${filters.min !== undefined ? `₹${number.format(filters.min)}` : 'Any'} – ${filters.max !== undefined ? `₹${number.format(filters.max)}` : 'Any'}` });
  if (filters.stock) chips.push({ key: 'stock', label: 'In Stock' });
  if (filters.sale) chips.push({ key: 'sale', label: 'On Sale' });
  return <View style={{ backgroundColor: theme.colors.background, borderTopWidth: 1, borderBottomWidth: 1,
    borderColor: theme.colors.border, paddingTop: 10, paddingBottom: 16 }}>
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
              lineHeight: 15, fontVariant: ['tabular-nums', 'lining-nums'] }}>({active})</AppText>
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
    <View style={{ marginTop: 10, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <AppText variant="navLabel" numberOfLines={1} style={{ flexShrink: 1, fontSize: 12,
        color: theme.colors.inkSecondary, fontVariant: ['tabular-nums', 'lining-nums'] }}>
        {total ? `Showing ${number.format(shown)} of ${number.format(total)} products` : 'Showing 0 products'}
      </AppText>
      {active > 0 && onClearAll ? <Pressable accessibilityRole="button" accessibilityLabel="Clear all filters" onPress={onClearAll} hitSlop={8}>
        <AppText variant="navLabel" style={{ fontSize: 13, fontFamily: theme.fonts.manropeSemiBold, color: theme.colors.caramelBrown }}>Clear all</AppText>
      </Pressable> : null}
    </View>
    {(scopeLabel || chips.length > 0 && onRemoveFilter) ? <View
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginTop: 12 }}>
      {scopeLabel ? <View style={{ justifyContent: 'center', borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.white, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1,
        borderColor: theme.colors.borderSubtle, maxWidth: '100%' }}>
        <AppText variant="navLabel" style={{ fontSize: 13, lineHeight: 18, fontFamily: theme.fonts.manropeSemiBold,
          color: theme.colors.charcoal, flexShrink: 1 }}>{scopeLabel}</AppText>
      </View> : null}
      {onRemoveFilter && chips.map(({ key, value, label }) => <Pressable key={`${key}:${value ?? ''}`} accessibilityRole="button"
        accessibilityLabel={`Remove ${label} filter`} onPress={() => onRemoveFilter(key, value)} hitSlop={6}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: theme.radii.pill,
          backgroundColor: theme.colors.white, paddingVertical: 8, paddingHorizontal: 14,
          borderWidth: 1, borderColor: theme.colors.borderSubtle, maxWidth: '100%' }}>
        <AppText variant="navLabel" style={{ fontSize: 13, lineHeight: 18, fontFamily: theme.fonts.manropeSemiBold,
          color: theme.colors.charcoal, flexShrink: 1 }}>{label}</AppText>
        <View style={{ flexShrink: 0 }}><X color={theme.colors.charcoal} size={14} weight="bold" /></View>
      </Pressable>)}
    </View> : null}
  </View>;
}
