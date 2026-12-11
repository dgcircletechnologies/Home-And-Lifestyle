import { expect, test } from '@playwright/test';

const products = Array.from({ length: 4 }, (_, index) => ({
  id: `piece-${index}`, slug: `piece-${index}`, name: `Piece ${index + 1}`, image: null, images: [],
  minPricePaise: 10000, maxPricePaise: 10000, compareAtPricePaise: null, available: true,
  categories: [{ name: 'Home Décor', slug: 'home-decor' }],
}));
const facets = {
  room: [{ value: 'balcony', label: 'Balcony' }, { value: 'living-room', label: 'Living Room' }],
  colour: [{ value: 'amber', label: 'Amber' }, { value: 'cobalt-blue', label: 'Cobalt Blue' }],
  material: [{ value: 'french-flax', label: '100% French Flax Linen' }],
};
const filters = 'room=balcony%2Cliving-room&colour=amber%2Ccobalt-blue&material=french-flax';

for (const route of ['/shop', '/categories/home-decor', '/collections/summer-edit', '/search?q=lamp']) {
  test(`one chip removes only Balcony on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.route('**/api/storefront/categories/home-decor', request => request.fulfill({ json: {
      name: 'Home Décor', slug: 'home-decor', description: null, parent: null,
    } }));
    await page.route('**/api/storefront/categories', request => request.fulfill({ json: [
      { id: 'home', slug: 'home-decor', name: 'Home Décor', parentId: null },
    ] }));
    await page.route('**/api/storefront/collections/summer-edit', request => request.fulfill({ json: {
      name: 'Summer Edit', slug: 'summer-edit', description: null,
    } }));
    const requests: string[] = [];
    await page.route('**/api/storefront/shop?*', request => {
      requests.push(request.request().url());
      return request.fulfill({ json: { items: products, total: 4, totalPages: 1, page: 1, pageSize: 20,
        highestPricePaise: 10000, onSale: false, filters: facets } });
    });
    await page.goto(`${route}${route.includes('?') ? '&' : '?'}${filters}&page=2`);
    await expect(page.getByRole('button', { name: 'Remove Room: Balcony filter' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Room: Living Room filter' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Colour: Amber filter' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Colour: Cobalt Blue filter' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove Material: 100% French Flax Linen filter' })).toBeVisible();
    await expect(page.locator('.shop-filter-count')).toHaveText('(5)');
    await page.getByRole('button', { name: 'Remove Room: Balcony filter' }).click();
    await expect(page.locator('.shop-filter-count')).toHaveText('(4)');
    await expect(page.getByRole('button', { name: 'Remove Room: Balcony filter' })).toHaveCount(0);
    const query = new URL(page.url()).searchParams;
    expect(query.get('room')).toBe('living-room');
    expect(query.get('colour')).toBe('amber,cobalt-blue');
    expect(query.get('material')).toBe('french-flax');
    expect(query.has('page')).toBe(false);
    await expect.poll(() => new URL(requests.at(-1)!).searchParams.get('room')).toBe('living-room');
    await expect(page.locator('.store-product-card')).toHaveCount(4);
    const columns = await page.locator('.store-product-card').evaluateAll(cards => cards.map(card => ({
      top: Math.round(card.getBoundingClientRect().top), left: Math.round(card.getBoundingClientRect().left),
    })));
    expect(Math.abs(columns[0].top - columns[1].top)).toBeLessThanOrEqual(3);
    expect(columns[0].left).toBeLessThan(columns[1].left);
    expect(Math.abs(columns[2].top - columns[3].top)).toBeLessThanOrEqual(3);
    expect(columns[2].top).toBeGreaterThan(columns[0].top);
    if (route === '/shop') {
      await page.setViewportSize({ width: 750, height: 812 });
      await expect.poll(() => page.locator('.store-product-grid').evaluate(grid =>
        getComputedStyle(grid).gridTemplateColumns.split(' ').length)).toBe(2);
      await page.goto('/shop');
      await expect(page.locator('.store-product-card')).toHaveCount(4);
      await expect.poll(() => page.locator('.store-product-grid').evaluate(grid =>
        getComputedStyle(grid).gridTemplateColumns.split(' ').length)).toBe(2);
    }
  });
}
