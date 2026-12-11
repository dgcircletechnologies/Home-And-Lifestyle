import type { ShopFilters } from '../types';

export type BrowseFilters = Pick<ShopFilters, 'category' | 'collection' | 'min' | 'max' | 'colour' | 'material' | 'room' | 'style' | 'size' | 'finish' | 'tag' | 'stock' | 'sale'>;
export type BrowseFilterKey = keyof BrowseFilters;
export const filterGroups = [
  ['category', 'Category'], ['collection', 'Collection'], ['colour', 'Colour'],
  ['material', 'Material'], ['room', 'Room'], ['style', 'Style'],
  ['size', 'Size'], ['finish', 'Finish'], ['tag', 'Tag'],
] as const;
export const titleCase = (value: string) => value.replace(/[-_]+/g, ' ').replace(/\b\w/g, character => character.toUpperCase());
export const selectedFilterValues = (filters: BrowseFilters) => filterGroups.flatMap(([key]) =>
  (filters[key] ?? '').split(',').filter(Boolean).map(value => ({ key, value }))) as { key: BrowseFilterKey; value: string }[];
export const filterCount = (filters: BrowseFilters) => selectedFilterValues(filters).length +
  Number(filters.min !== undefined || filters.max !== undefined) + Number(Boolean(filters.stock)) + Number(Boolean(filters.sale));
export const removeBrowseFilter = (filters: BrowseFilters, key: BrowseFilterKey, value?: string): BrowseFilters => {
  if (key === 'min' || key === 'max') return { ...filters, min: undefined, max: undefined };
  if (value === undefined) return { ...filters, [key]: undefined };
  const remaining = String(filters[key] ?? '').split(',').filter(item => item && item !== value).join(',');
  return { ...filters, [key]: remaining || undefined };
};
export const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
] as const;
export type BrowseSort = typeof sortOptions[number]['value'];
