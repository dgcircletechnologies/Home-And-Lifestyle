import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ArrowsDownUp, SlidersHorizontal, X } from 'phosphor-react-native';
import { theme } from '../config/theme';
import type { ShopPage } from '../types';
import { AppText } from './AppText';
import { useTabBarClearance } from './TabBar';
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
  return <View style={{ backgroundColor: theme.colors.background, borderBottomWidth: 1,
    borderColor: theme.colors.borderSubtle, paddingTop: 6, paddingBottom: 12 }}>
    <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <AppText variant="navLabel" numberOfLines={1} style={{ flexShrink: 1, fontSize: 12,
        color: theme.colors.inkSecondary, fontVariant: ['tabular-nums', 'lining-nums'] }}>
        {total ? `Showing ${number.format(shown)} of ${number.format(total)} products` : 'Showing 0 products'}
      </AppText>
      {active > 0 && onClearAll ? <Pressable accessibilityRole="button" accessibilityLabel="Clear all filters" onPress={onClearAll} hitSlop={8}>
        <AppText variant="navLabel" style={{ fontSize: 12, fontFamily: theme.fonts.manropeSemiBold, color: theme.colors.caramelBrown }}>Clear all</AppText>
      </Pressable> : null}
    </View>
    {(scopeLabel || chips.length > 0 && onRemoveFilter) ? <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginTop: 10 }}
      contentContainerStyle={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingRight: 28 }}>
      {scopeLabel ? <View style={{ justifyContent: 'center', borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.white, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1,
        borderColor: theme.colors.borderSubtle }}>
        <AppText variant="navLabel" style={{ fontSize: 12, lineHeight: 16, fontFamily: theme.fonts.manropeSemiBold,
          color: theme.colors.charcoal }}>{scopeLabel}</AppText>
      </View> : null}
      {onRemoveFilter && chips.map(({ key, value, label }) => <Pressable key={`${key}:${value ?? ''}`} accessibilityRole="button"
        accessibilityLabel={`Remove ${label} filter`} onPress={() => onRemoveFilter(key, value)} hitSlop={6}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: theme.radii.pill,
          backgroundColor: '#F0E7DA', paddingVertical: 6, paddingHorizontal: 12,
          borderWidth: 1, borderColor: '#DCCBB6' }}>
        <AppText variant="navLabel" style={{ fontSize: 12, lineHeight: 16, fontFamily: theme.fonts.manropeSemiBold,
          color: theme.colors.charcoal }}>{label}</AppText>
        <View style={{ flexShrink: 0 }}><X color={theme.colors.charcoal} size={13} weight="bold" /></View>
      </Pressable>)}
    </ScrollView> : null}
  </View>;
}

export function BrowseBottomBar({
  filters,
  sort,
  showFilters = true,
  onOpenFilters,
  onOpenSort,
}: {
  filters: BrowseFilters;
  sort: BrowseSort;
  showFilters?: boolean;
  onOpenFilters?: () => void;
  onOpenSort: () => void;
}) {
  const tabBarClearance = useTabBarClearance();
  const active = filterCount(filters);
  return (
    <View
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: tabBarClearance - 8,
        zIndex: 30,
        height: 52,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FAF6F1',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5D6C4',
        shadowColor: '#25221F',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      {showFilters ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open filters${active ? `, ${active} active` : ''}`}
            onPress={onOpenFilters}
            style={({ pressed }) => ({
              flex: 1,
              height: '100%',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              backgroundColor: pressed ? '#FAF6F1' : 'transparent',
              borderTopLeftRadius: 16,
              borderBottomLeftRadius: 16,
            })}
          >
            <SlidersHorizontal color="#4C341E" size={15} weight="regular" />
            <AppText variant="navLabel" style={{ fontSize: 13, fontFamily: theme.fonts.manropeSemiBold, color: '#4C341E' }}>
              Filter
            </AppText>
            {active > 0 ? (
              <View
                style={{
                  minWidth: 18,
                  height: 18,
                  paddingHorizontal: 5,
                  borderRadius: 9,
                  backgroundColor: '#4C341E',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppText
                  variant="navLabel"
                  style={{
                    color: '#FAF6F1',
                    fontSize: 10,
                    lineHeight: 12,
                    fontFamily: theme.fonts.manropeBold,
                    fontVariant: ['tabular-nums', 'lining-nums'],
                  }}
                >
                  {active}
                </AppText>
              </View>
            ) : null}
          </Pressable>
          <View style={{ width: 1, height: 22, backgroundColor: '#E5D6C4' }} />
        </>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Sort by ${sortOptions.find(item => item.value === sort)?.label}`}
        onPress={onOpenSort}
        style={({ pressed }) => ({
          flex: 1,
          height: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          backgroundColor: pressed ? '#FAF6F1' : 'transparent',
          borderTopRightRadius: 16,
          borderBottomRightRadius: 16,
          borderTopLeftRadius: showFilters ? 0 : 16,
          borderBottomLeftRadius: showFilters ? 0 : 16,
        })}
      >
        <ArrowsDownUp color={theme.colors.charcoal} size={15} weight="regular" />
        <AppText variant="navLabel" style={{ fontSize: 13, fontFamily: theme.fonts.manropeSemiBold, color: theme.colors.charcoal }}>
          Sort
        </AppText>
        {sort !== 'newest' ? (
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.colors.caramelBrown }} />
        ) : null}
      </Pressable>
    </View>
  );
}
