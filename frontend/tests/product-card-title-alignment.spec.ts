import { expect, test, type Locator } from '@playwright/test';

const image = { url: '/images/auth-interior.png', altText: 'Styled room' };
const longTitle = 'Handcrafted sculptural stoneware table lamp with a very long descriptive product name';
const products = [longTitle, 'Small lamp', 'Textured ceramic table lamp'].map((name, index) => ({
  id: `title-piece-${index}`, slug: `title-piece-${index}`, name, description: 'A piece for home.', story: null,
  image, primaryImage: image, images: [image], minPricePaise: 199900, maxPricePaise: 199900,
  compareAtPricePaise: null, available: true, variantCount: 1, giftWrapEligible: false,
  categories: [{ name: 'A category name that could otherwise wrap', slug: 'sample-category' }],
  variants: [{ id: `variant-${index}`, sku: `TITLE-${index}`, pricePaise: 199900, effectivePricePaise: 199900,
    compareAtPricePaise: null, stockQuantity: 3, attributes: [], optionCombinationKey: '[]', available: true }],
}));
const category = { id: 'category', name: 'Sample Category', slug: 'sample-category', parentId: null, image, showOnHomePage: true };
const home = {
  categories: [category], featured: products, latest: products, giftable: [], collections: [], offers: [],
  categoryRows: [{ slug: category.slug, products }],
  videoProducts: products.map(product => ({ ...product, videoUrl: '/test-product-video.webm' })),
};

async function expectAlignedCards(cards: Locator) {
  await expect(cards).toHaveCount(3);
  const measurements = await cards.evaluateAll(elements => elements.map(card => {
    const title = card.querySelector<HTMLElement>('.store-product-name')!;
    const photo = card.querySelector<HTMLElement>('.store-product-photo,.store-motion-media')!;
    const price = card.querySelector<HTMLElement>('.store-product-price-row')!;
    const style = getComputedStyle(title);
    return {
      cardHeight: card.getBoundingClientRect().height,
      photoHeight: photo.getBoundingClientRect().height,
      titleHeight: title.getBoundingClientRect().height,
      lineHeight: Number.parseFloat(style.lineHeight),
      clamp: style.webkitLineClamp,
      whiteSpace: style.whiteSpace,
      priceOffset: price.getBoundingClientRect().top - card.getBoundingClientRect().top,
    };
  }));
  for (const item of measurements) {
    expect(item.clamp).toBe('2');
    expect(item.whiteSpace).toBe('normal');
    expect(item.titleHeight).toBeCloseTo(item.lineHeight * 2, 0);
  }
  for (const item of measurements.slice(1)) {
    expect(Math.abs(item.cardHeight - measurements[0].cardHeight)).toBeLessThan(1);
    expect(Math.abs(item.photoHeight - measurements[0].photoHeight)).toBeLessThan(1);
    expect(Math.abs(item.priceOffset - measurements[0].priceOffset)).toBeLessThan(1);
  }
  await expect(cards.first().locator('.store-product-name')).toHaveAttribute('aria-label', longTitle);
  await expect(cards.first().locator('.store-product-name')).toHaveText(longTitle);
}

test('Home product rows and motion cards align short and long names', async ({ page }) => {
  await page.route('**/api/storefront/home', route => route.fulfill({ json: home }));
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await expectAlignedCards(page.locator('.store-arrivals .store-product-card'));
    await expectAlignedCards(page.locator('.store-home-category-row .store-product-card'));
    await expectAlignedCards(page.locator('.store-motion .store-product-card'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('Shop, category, collection and search use the same title and price alignment', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route('**/api/storefront/shop?*', route => route.fulfill({ json: {
    items: products, total: products.length, totalPages: 1, page: 1, pageSize: 20,
    highestPricePaise: 199900, onSale: false, filters: {},
  } }));
  await page.route('**/api/storefront/categories/sample-category', route => route.fulfill({ json: {
    name: category.name, slug: category.slug, description: null, parent: null,
  } }));
  await page.route('**/api/storefront/categories', route => route.fulfill({ json: [category] }));
  await page.route('**/api/storefront/collections/sample-edit', route => route.fulfill({ json: {
    name: 'Sample Edit', slug: 'sample-edit', description: null,
  } }));
  for (const path of ['/shop', '/categories/sample-category', '/collections/sample-edit', '/search?q=lamp']) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expectAlignedCards(page.locator('.store-product-grid .store-product-card'));
  }
  for (const width of [768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/shop');
    await expectAlignedCards(page.locator('.store-product-grid .store-product-card'));
  }
});

test('Similar Pieces keeps two-line card titles and the PDP keeps the full title', async ({ page }) => {
  await page.route('**/api/storefront/products/title-piece-0', route => route.fulfill({ json: products[0] }));
  await page.route('**/api/storefront/products/title-piece-0/reviews?page=1', route => route.fulfill({ json: {
    summary: { averageRating: null, reviewCount: 0 }, items: [], page: 1, pageSize: 10,
  } }));
  await page.route('**/api/storefront/products?*', route => route.fulfill({ json: {
    items: products.slice(1), total: 2, page: 1, pageSize: 20,
  } }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/products/title-piece-0');
  await expect(page.locator('.store-pdp-summary h1')).toHaveText(longTitle);
  const similar = page.locator('.store-product-card-similar');
  await expect(similar).toHaveCount(2);
  const titleBox = await similar.first().locator('.store-product-name').evaluate(element => {
    const style = getComputedStyle(element);
    return { height: element.getBoundingClientRect().height, lineHeight: Number.parseFloat(style.lineHeight), clamp: style.webkitLineClamp };
  });
  expect(titleBox.clamp).toBe('2');
  expect(titleBox.height).toBeCloseTo(titleBox.lineHeight * 2, 0);
});
