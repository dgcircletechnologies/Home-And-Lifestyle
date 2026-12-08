import React from 'react';
import { View } from 'react-native';
import { theme } from '../config/theme';
import type { Product, ProductVariant } from '../types';
import { AppText } from './AppText';

type Spec = { title: string; value: string };
const label = (value: string) => value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ')
  .replace(/^./, first => first.toUpperCase());
function dimensions(value: unknown): Spec[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
  return Object.entries(value).flatMap(([key, raw]) => typeof raw === 'string' || typeof raw === 'number'
    ? [{ title: label(key), value: String(raw) }] : []);
}
function SpecSection({ heading, items }: { heading: string; items: Spec[] }) {
  if (!items.length) return null;
  return <View style={{ marginTop: 23 }}>
    <AppText variant="cardTitle" style={{ fontSize: 16, marginBottom: 9 }}>{heading}</AppText>
    {items.map((item, index) => <View key={`${item.title}-${index}`} style={{ flexDirection: 'row',
      justifyContent: 'space-between', gap: 12, paddingVertical: 7 }}>
      <AppText variant="navLabel" style={{ color: theme.colors.inkSecondary, flex: 1 }}>{item.title}</AppText>
      <AppText variant="navLabel" style={{ color: theme.colors.ink, flex: 1, textAlign: 'right',
        fontFamily: theme.fonts.manropeSemiBold }}>{item.value}</AppText>
    </View>)}
  </View>;
}
export type ProductAboutTabProps = { product: Product; variant?: ProductVariant | null };
export function ProductAboutTab({ product, variant }: ProductAboutTabProps) {
  const features = Array.isArray(variant?.attributes) ? variant.attributes.filter(item => item.title && item.value) : [];
  const measurements = dimensions(variant?.dimensions ?? product.dimensions);
  const details: Spec[] = [
    ...(variant?.sku ? [{ title: 'SKU', value: variant.sku }] : []),
    ...(product.materials?.length ? [{ title: 'Materials', value: product.materials.join(', ') }] : []),
    ...(product.careInstructions?.trim() ? [{ title: 'Care', value: product.careInstructions.trim() }] : []),
    ...(product.categories.length ? [{ title: 'Categories', value: product.categories.map(item => item.name).join(', ') }] : []),
    ...(product.collections?.length ? [{ title: 'Collections', value: product.collections.join(', ') }] : []),
    ...(product.attributes ?? []).filter(item => item.key && item.value).map(item => ({ title: label(item.key), value: item.value })),
  ];
  return <View style={{ paddingTop: 20, paddingBottom: 26 }}>
    {product.description?.trim() || product.story?.trim() ? <View>
      <AppText variant="sectionHeading" style={{ fontSize: 28, lineHeight: 33, marginBottom: 9 }}>The story</AppText>
      {product.description?.trim() ? <AppText variant="body">{product.description.trim()}</AppText> : null}
      {product.story?.trim() ? <AppText variant="body" style={{ marginTop: 10 }}>{product.story.trim()}</AppText> : null}
    </View> : null}
    <SpecSection heading="Selected variant features" items={features} />
    <SpecSection heading="Dimensions" items={measurements} />
    <SpecSection heading="Details" items={details} />
  </View>;
}
