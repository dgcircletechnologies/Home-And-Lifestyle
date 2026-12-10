const { test } = require('node:test');
const assert = require('node:assert/strict');
const { productSearchWhere } = require('../dist/src/storefront/product-search.js');

test('public search requires every word and can match words in different product fields', () => {
  const where = productSearchWhere('  brass   wall  ');
  assert.equal(where.AND.length, 2);
  for (const [index, word] of ['brass', 'wall'].entries()) {
    const fields = where.AND[index].OR;
    assert.equal(fields[0].name.contains, word);
    assert.equal(fields[0].name.mode, 'insensitive');
    assert.equal(fields[1].description.contains, word);
    assert.equal(fields[2].story.contains, word);
    assert.equal(fields[3].tags.some.tag.OR[0].name.contains, word);
    assert.equal(fields[4].categories.some.category.OR[0].name.contains, word);
    assert.equal(fields[5].variants.some.OR[0].sku.contains, word);
    assert.equal(fields[5].variants.some.OR[1].selections.some.value.label.contains, word);
    assert.match(JSON.stringify(fields), /"mode":"insensitive"/);
  }
});
