import { expect, test, type Locator } from '@playwright/test';

const names = ['Living Room', 'Kitchen & Dining', 'Lighting', 'Bedroom', 'Planters', 'Bathroom', 'Gifting'];
const categories = names.map((name, index) => ({
  id: `root-${index}`, name, slug: `root-${index}`, parentId: null, showInStorefrontNav: true,
  children: [{ id: `child-${index}`, name: index === 2 ? 'Floor Lamps' : `${name} Picks`,
    slug: `child-${index}`, parentId: `root-${index}` }],
}));

async function expectFrostedMenu(panel: Locator, option: Locator) {
  await expect(panel).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.72)');
  await expect(panel).toHaveCSS('backdrop-filter', 'blur(24px)');
  await expect(panel).toHaveCSS('overflow', 'hidden');
  await expect(panel).toHaveCSS('border-top-width', '1px');
  await expect(panel).toHaveCSS('border-top-color', 'rgba(53, 75, 61, 0.2)');
  await expect(panel).toHaveCSS('border-top-left-radius', '12px');
  await expect(panel).toHaveCSS('box-shadow', 'rgba(28, 31, 29, 0.12) 0px 14px 36px 0px');
  await expect(option).toHaveCSS('color', 'rgb(53, 75, 61)');
  await expect(option).toHaveCSS('font-weight', '500');
  await option.hover();
  await expect(option).toHaveCSS('background-color', 'rgba(244, 220, 197, 0.5)');
  await expect(option).toHaveCSS('color', 'rgb(28, 31, 29)');
}

for (const route of ['/', '/shop']) {
  test(`desktop category and More menus use the white panel on ${route}`, async ({ page }) => {
    await page.route('**/api/storefront/navigation', request => request.fulfill({ json: { categories, directory: categories, collections: [] } }));
    await page.route('**/api/storefront/shop?*', request => request.fulfill({ json: {
      items: [], total: 0, totalPages: 0, page: 1, pageSize: 20, filters: {}, highestPricePaise: 0, onSale: false,
    } }));
    await page.route('**/api/storefront/home', request => request.fulfill({ json: {
      categories: [], featured: [], latest: [], giftable: [], collections: [], categoryRows: [], offers: [],
    } }));
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto(route);
    const nav = page.locator('.store-desktop-nav');
    await expect(nav.locator('[data-category-nav]').first()).toBeVisible();
    for (const trigger of await nav.locator('[data-category-nav]').all()) {
      await trigger.hover();
      const panel = trigger.locator('..').locator('.store-nav-dropdown');
      await expectFrostedMenu(panel, panel.locator('.store-nav-dropdown-list a').first());
    }
    await page.setViewportSize({ width: 1100, height: 900 });
    const more = nav.locator('.store-nav-group > button');
    await expect(more).toBeVisible();
    await more.hover();
    const panel = nav.locator('.store-nav-popover');
    await expectFrostedMenu(panel, panel.locator('a').first());
  });
}

test('desktop account menu shares the white panel', async ({ page }) => {
  const user = { id: 'customer-1', name: 'Priya Patel', email: 'priya@example.com', role: 'CUSTOMER', avatarUrl: null,
    emailVerifiedAt: '2026-01-01T00:00:00.000Z' };
  await page.route('**/api/auth/refresh', request => request.fulfill({ json: { user, accessToken: 'test-token', expiresIn: 900 } }));
  await page.route('**/api/auth/me', request => request.fulfill({ json: user }));
  await page.route('**/api/storefront/shop?*', request => request.fulfill({ json: {
    items: [], total: 0, totalPages: 0, page: 1, pageSize: 20, filters: {}, highestPricePaise: 0, onSale: false,
  } }));
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/shop');
  await page.getByRole('button', { name: 'Account menu for Priya Patel' }).click();
  const panel = page.locator('.store-account-popover');
  await expectFrostedMenu(panel, panel.getByRole('menuitem', { name: 'My Account' }));
});
