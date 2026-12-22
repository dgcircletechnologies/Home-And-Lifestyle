import React from 'react';
import { Pressable, View } from 'react-native';
import { theme } from '../config/theme';
import type { ProductVariant } from '../types';
import { AppText } from './AppText';
import { formatInr } from './PriceDisplay';

export type VariantPriceSelectorProps = { variants: ProductVariant[]; selectedId: string | null;
  onSelect: (variantId: string) => void };
export function preferredVariant(variants: ProductVariant[]) {
  const sorted = [...variants].sort((a, b) => a.effectivePricePaise - b.effectivePricePaise || a.id.localeCompare(b.id));
  return sorted.find(variant => variant.stockQuantity > 0) ?? sorted[0] ?? null;
}
export function VariantPriceSelector({ variants, selectedId, onSelect }: VariantPriceSelectorProps) {
  if (!variants.length) return null;
  const selected = variants.find(variant => variant.id === selectedId);
  return <View style={{ marginTop: 21 }}>
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
      <AppText variant="cardTitle" style={{ fontSize: 16 }}>{variants.length > 1 ? 'Select your piece' : 'Your piece'}</AppText>
      {selected?.sku ? <AppText variant="navLabel" style={{ color: theme.colors.inkMuted }} numberOfLines={1}>SKU {selected.sku}</AppText> : null}
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
      {variants.map(variant => {
        const active = variant.id === selectedId;
        const stock = variant.stockQuantity;
        const stockLabel = stock <= 0 ? 'Out of Stock' : stock <= 5 ? 'Low Stock' : 'In Stock';
        return <Pressable key={variant.id} accessibilityRole="button" accessibilityState={{ selected: active }}
          accessibilityLabel={`${variant.sku}, ${formatInr(variant.effectivePricePaise)}, ${stockLabel}`}
          onPress={() => onSelect(variant.id)} style={({ pressed }) => ({ width: '47%', minWidth: 136,
            minHeight: 70, paddingHorizontal: 16, paddingVertical: 10, gap: 2,
            alignItems: 'center', justifyContent: 'center', borderRadius: theme.radii.md,
            borderWidth: active ? 2 : 1, borderColor: active ? theme.colors.accent : theme.colors.borderStrong,
            backgroundColor: pressed ? theme.colors.surfaceMuted : theme.colors.surface,
            opacity: stock <= 0 ? 0.55 : 1 })}>
          <AppText variant="price" style={{ textAlign: 'center', fontSize: 18,
            lineHeight: 24, fontVariant: ['tabular-nums', 'lining-nums'] }}>{formatInr(variant.effectivePricePaise)}</AppText>
          {variant.compareAtPricePaise && variant.compareAtPricePaise > variant.effectivePricePaise ?
            <AppText variant="startsFrom" style={{ textAlign: 'center', color: theme.colors.priceOriginalStrike,
              textDecorationLine: 'line-through', fontVariant: ['tabular-nums', 'lining-nums'] }}>
              {formatInr(variant.compareAtPricePaise)}
            </AppText> : null}
        </Pressable>;
      })}
    </View>
  </View>;
}
