import { expect, test } from '@playwright/test';

const product = (index: number) => ({
  id: `lamp-${index}`, name: `Amber lamp ${index}`, slug: `amber-lamp-${index}`,
  image: null, primaryImage: null, categories: [{ name: 'Lighting', slug: 'lighting' }],
  minPricePaise: 129900 + index * 10000,
});

for (const width of [800, 1280, 1440]) {
  test(`desktop search uses dark glass and legible suggestions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/api/auth/refresh', route => route.fulfill({ status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } }));
    await page.route('**/api/storefront/shop?**', route => route.fulfill({ json: {
      items: Array.from({ length: 6 }, (_, index) => product(index + 1)), total: 6,
      page: 1, pageSize: 6, totalPages: 1, onSale: false, highestPricePaise: 189900, filters: {},
    } }));
    await page.goto('/about');
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    await page.getByRole('button', { name: 'Search products' }).click();
    await expect(page.locator('.store-search-toggle')).toHaveAttribute('aria-expanded', 'true');

    const panel = page.getByRole('dialog', { name: 'Search products' });
    const backdrop = page.locator('.store-search-backdrop');
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS('position', 'fixed');
    expect(await panel.evaluate(element => element.getBoundingClientRect().top)).toBe(0);
    await expect(panel).toHaveCSS('background-color', 'rgba(20, 20, 20, 0.42)');
    await expect(panel).toHaveCSS('backdrop-filter', /blur\(40px\) saturate\(1.5\)/);
    await expect(backdrop).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.25)');
    await expect(backdrop).toHaveCSS('backdrop-filter', /blur\(2px\)/);
    await expect(panel.locator('.store-search-input-row')).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.1)');
    await expect(panel.locator('.store-search-input-row')).toHaveCSS('border-color', 'rgb(213, 188, 161)');
    await expect(panel.locator('.store-search-input-row svg').first()).toHaveCSS('color', 'rgba(244, 239, 230, 0.8)');
    await expect(panel.locator('.store-search-input-row button')).toHaveCSS('color', 'rgb(244, 239, 230)');

    const links = panel.locator('.store-search-quicklinks a');
    await expect(links).toHaveCount(6);
    await expect(links.first()).toHaveCSS('font-size', width < 1024 ? '17px' : '18px');
    await expect(links.first()).toHaveCSS('color', 'rgb(244, 239, 230)');
    await expect(panel.getByRole('heading', { name: 'Quick links' })).toHaveCSS('color', 'rgb(213, 188, 161)');
    await expect(panel.getByRole('heading', { name: 'Quick links' })).toHaveCSS('font-size', '12px');
    await expect(panel.locator('.store-search-input-row button')).toHaveCount(1);

    await panel.getByRole('textbox', { name: 'Search for products' }).fill('lamp');
    await expect(panel.getByRole('heading', { name: 'Suggested products' })).toBeVisible();
    await expect(panel.locator('.store-search-keywords button').first()).toBeVisible();
    await expect(panel.locator('.store-search-keywords button').first()).toHaveCSS('color', 'rgba(244, 239, 230, 0.85)');
    await expect(panel.locator('.store-search-product')).toHaveCount(6);
    await expect(panel.locator('.store-search-product').first()).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.1)');
    await expect(panel.locator('.store-search-product-copy strong').first()).toHaveCSS('color', 'rgb(244, 239, 230)');
    await expect(panel.locator('.store-search-product-copy small').first()).toHaveCSS('color', 'rgba(244, 239, 230, 0.65)');
    await expect(panel.locator('.store-search-product-copy b').first()).toHaveCSS('color', 'rgb(213, 188, 161)');
    await expect(panel.locator('.store-search-product-copy b').first()).toContainText('₹1,399');
    await expect(panel.getByRole('button', { name: 'See all products' })).toHaveClass(/btn-primary-gradient/);
    await expect(panel.getByRole('button', { name: 'See all products' })).toHaveCSS('background-image', /linear-gradient/);
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
  });
}

test('mobile search keeps its light surface and original quick-link size', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/api/auth/refresh', route => route.fulfill({ status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } }));
  await page.goto('/about');
  await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
  await page.getByRole('button', { name: 'Search products' }).click();
  const panel = page.getByRole('dialog', { name: 'Search products' });
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS('background-color', 'rgba(244, 239, 230, 0.75)');
  await expect(panel.locator('.store-search-quicklinks a').first()).toHaveCSS('font-size', '16px');
  await expect(panel.getByRole('heading', { name: 'Quick links' })).toHaveCSS('color', 'rgb(37, 34, 31)');
});

test('transparent desktop glass reveals Home imagery and Shop content behind it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route('**/api/auth/refresh', route => route.fulfill({ status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } }));
  await page.route('**/api/storefront/home', route => route.fulfill({ json: {
    categories: [], featured: [], latest: [], giftable: [], collections: [], categoryRows: [], offers: [],
  } }));
  await page.route('**/api/storefront/shop?**', route => route.fulfill({ json: {
    items: Array.from({ length: 6 }, (_, index) => product(index + 1)), total: 6,
    page: 1, pageSize: 20, totalPages: 1, onSale: false, highestPricePaise: 189900, filters: {},
  } }));

  for (const path of ['/', '/shop']) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
    const behind = path === '/' ? page.locator('.store-hero-photo img').first() : page.locator('.store-product-card').first();
    await expect(behind).toBeVisible();
    await page.getByRole('button', { name: 'Search products' }).click();
    const panel = page.getByRole('dialog', { name: 'Search products' });
    await expect(panel).toBeVisible();
    const glass = await panel.evaluate((element, selector) => {
      const style = getComputedStyle(element);
      const behind = document.querySelector(selector)!;
      const panelBox = element.getBoundingClientRect();
      const behindBox = behind.getBoundingClientRect();
      const inner = ['.store-search-content', '.store-search-results', '.store-search-aside'];
      return {
        alpha: Number(style.backgroundColor.match(/,\s*([\d.]+)\)$/)?.[1]),
        blur: style.backdropFilter,
        top: panelBox.top,
        overlapsContent: behindBox.top < panelBox.bottom && behindBox.bottom > panelBox.top,
        innerBackgrounds: inner.map(part => getComputedStyle(element.querySelector(part)!).backgroundColor),
      };
    }, path === '/' ? '.store-hero-photo img' : '.store-product-card');
    expect(glass.alpha).toBeGreaterThanOrEqual(0.4);
    expect(glass.alpha).toBeLessThanOrEqual(0.45);
    expect(glass.blur).toContain('blur(40px)');
    expect(glass.top).toBe(0);
    expect(glass.overlapsContent).toBe(true);
    expect(glass.innerBackgrounds).toEqual(['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
    await expect(panel.locator('.store-search-quicklinks a').first()).toHaveCSS('font-size', '18px');
  }
});
