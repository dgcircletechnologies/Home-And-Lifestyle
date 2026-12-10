import type { ShopFilters } from '../types';

export type BrowseFilters = Pick<ShopFilters, 'category' | 'collection' | 'min' | 'max' | 'colour' | 'material' | 'room' | 'style' | 'size' | 'finish' | 'tag' | 'stock' | 'sale'>;
export type BrowseFilterKey = keyof BrowseFilters;
export const filterGroups = [
  ['category', 'Category'], ['collection', 'Collection'], ['colour', 'Colour'],
  ['material', 'Material'], ['room', 'Room'], ['style', 'Style'],
  ['size', 'Size'], ['finish', 'Finish'], ['tag', 'Tag'],
] as const;
export const titleCase = (value: string) => value.replace(/[-_]+/g, ' ').replace(/\b\w/g, character => character.toUpperCase());
export const filterCount = (filters: BrowseFilters) => Object.values(filters).reduce<number>((count, value) =>
  count + (typeof value === 'string' ? value.split(',').filter(Boolean).length : value === undefined || value === false ? 0 : 1), 0);
export const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
] as const;
export type BrowseSort = typeof sortOptions[number]['value'];
