import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterCount, removeBrowseFilter } from '../src/components/browseFilters.ts';

test('one multi-select value is removed without changing other filters', () => {
  const filters = {
    room: 'balcony,living-room', colour: 'amber,cobalt-blue', material: 'french-flax',
    min: 500, max: 3000, stock: true,
  };
  const next = removeBrowseFilter(filters, 'room', 'balcony');
  assert.deepEqual(next, { ...filters, room: 'living-room' });
  assert.equal(filterCount(filters), 7);
  assert.equal(filterCount(next), 6);
  assert.equal(removeBrowseFilter(next, 'room', 'living-room').room, undefined);
});

test('price removes as a range while stock and sale remain independent', () => {
  const filters = { min: 500, max: 3000, stock: true, sale: true };
  assert.equal(filterCount(filters), 3);
  assert.deepEqual(removeBrowseFilter(filters, 'min'), { min: undefined, max: undefined, stock: true, sale: true });
  assert.deepEqual(removeBrowseFilter(filters, 'stock'), { ...filters, stock: undefined });
});
