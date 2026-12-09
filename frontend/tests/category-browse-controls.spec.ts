import { expect, test } from '@playwright/test';

const categories = [
  { id: 'root', slug: 'lighting', name: 'Lighting', parentId: null },
  { id: 'lamps', slug: 'lamps', name: 'Lamps', parentId: 'root' },
  { id: 'pendants', slug: 'pendants', name: 'Pendants', parentId: 'root' },
  { id: 'other', slug: 'kitchen', name: 'Kitchen', parentId: null },
];
const piece = { id: 'lamp', slug: 'lamp', name: 'Table Lamp', image: null, images: [],
  minPricePaise: 10000, maxPricePaise: 10000, compareAtPricePaise: null, available: true,
  categories: [{ name: 'Lamps', slug: 'lamps' }] };

test('category filters and sort stay in the route scope and survive navigation', async ({ page }) => {
  const requestedCategories: string[] = [];
  await page.route('**/api/storefront/categories/lighting', route => route.fulfill({ json: {
    name: 'Lighting', slug: 'lighting', description: 'Light for every room.', parent: null,
  } }));
  await page.route('**/api/storefront/categories', route => route.fulfill({ json: categories }));
  await page.route('**/api/storefront/shop?*', route => {
    const query = new URL(route.request().url()).searchParams;
    requestedCategories.push(query.get('category') ?? '');
    const empty = Number(query.get('min') ?? 0) > 1000;
    const pageNumber = Number(query.get('page') ?? 1);
    return route.fulfill({ json: {
      items: empty ? [] : [piece], total: empty ? 0 : 21, totalPages: empty ? 0 : 2,
      page: pageNumber, pageSize: 20, onSale: false,
      filters: { category: categories.map(item => ({ value: item.slug, label: item.name })),
        material: [{ value: 'brass', label: 'Brass' }] },
    } });
  });
  await page.goto('/categories/lighting?page=2');
  await expect(page.getByRole('heading', { level: 1, name: 'Lighting' })).toBeVisible();
  await expect(page.locator('.store-product-card')).toHaveCount(1);
  await expect(page.getByRole('button', { name: /Sort by:/ })).toBeVisible();
  await page.getByRole('button', { name: /Sort by:/ }).click();
  await page.getByRole('option', { name: 'Price: Low to high' }).click();
  await expect(page).toHaveURL(/sort=price-asc/);
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
  await page.getByRole('button', { name: 'Filters' }).click();
  await expect(page.getByText('Category and subcategory')).toBeVisible();
  await expect(page.getByLabel('Kitchen', { exact: true })).toHaveCount(0);
  await page.getByLabel('Lamps', { exact: true }).check();
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page).toHaveURL(/category=lamps/);
  await expect(page.locator('.shop-filter-count')).toHaveText('1');
  await expect.poll(() => requestedCategories.at(-1)).toBe('lamps');
  await page.goBack();
  await expect.poll(() => requestedCategories.at(-1)).toBe('lighting');
  await page.goto('/categories/lighting?category=kitchen&min=99999');
  await expect(page.getByText('No products match these filters')).toBeVisible();
  expect(requestedCategories.at(-1)).toBe('lighting');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.store-product-card')).toHaveCount(1);
  expect(new URL(page.url()).searchParams.has('min')).toBe(false);
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByRole('button', { name: 'Filters' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Sort by:/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
