import { expect, test } from '@playwright/test';

const img1 = { url: '/images/auth-interior.png', altText: 'Living room decor' };
const img2 = { url: '/images/home-hero-placeholder.png', altText: 'Table lamp scene' };

const categories = [
  { id: 'c1', name: 'Home Décor', slug: 'home-decor', parentId: null, image: img1, primaryImage: img1, secondaryImage: img2 },
  { id: 'c2', name: 'Kitchen & Dining', slug: 'kitchen-dining', parentId: null, image: img2, primaryImage: img2 },
  { id: 'c3', name: 'Lighting', slug: 'lighting', parentId: null, image: img1, primaryImage: img1 },
  { id: 'c4', name: 'Planters', slug: 'planters', parentId: null, image: img2, primaryImage: img2 },
];

const offers = [
  { id: 'off-1', title: 'Decor Sale', discountType: 'PERCENTAGE', discountValue: 15, targetType: 'CATEGORY', targetId: 'c1', targetName: 'Home Décor', targetSlug: 'home-decor' },
];

test('navbar links to /categories, homepage CTA links to /categories, and /categories renders vertical mobile grid', async ({ page }) => {
  await page.route('**/api/storefront/home', route => route.fulfill({
    json: { categories, heroProducts: [], featured: [], latest: [], giftable: [], collections: [], categoryRows: [], offers },
  }));
  await page.route('**/api/storefront/navigation', route => route.fulfill({ json: { categories: [] } }));
  await page.route('**/api/storefront/categories', route => route.fulfill({ json: categories }));
  await page.route('**/api/storefront/offers', route => route.fulfill({ json: offers }));

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.locator('.store-categories .store-category-shop-btn')).toHaveCount(4);

  // Desktop navbar order: Home -> Categories -> Shop All
  const desktopLinks = await page.locator('.store-desktop-nav > a').evaluateAll(els => els.map(el => el.textContent?.trim()));
  expect(desktopLinks.slice(0, 3)).toEqual(['Home', 'Categories', 'Shop All']);

  // Homepage "Explore all categories" links to /categories
  const exploreAll = page.locator('.store-categories .store-home-cta');
  await expect(exploreAll).toHaveAttribute('href', '/categories');
  await exploreAll.click();
  await expect(page).toHaveURL(/\/categories$/);

  // Breadcrumb, H1, and 3-column desktop grid
  await expect(page.locator('.store-breadcrumb')).toContainText('Home/Categories');
  await expect(page.getByRole('heading', { level: 1, name: 'Categories' })).toBeVisible();
  const cards = page.locator('.store-categories-grid .store-category-tile');
  await expect(cards).toHaveCount(4);
  await expect(cards.locator('.store-category-shop-btn')).toHaveCount(0);
  await expect(cards.first().locator('.store-category-name')).toBeVisible();
  await expect(cards.first().locator('.store-category-offer-badge')).toHaveText('15% OFF');
  await expect(cards.first()).toHaveAttribute('href', '/categories/home-decor');

  const desktopCols = await page.locator('.store-categories-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(desktopCols).toBe(3);

  // Mobile (~375px): drawer order and compact 2-column vertical grid (no horizontal scroll)
  await page.setViewportSize({ width: 375, height: 844 });
  await page.locator('.store-hamburger').click();
  const drawerLinks = await page.locator('#store-drawer nav > a').evaluateAll(els => els.map(el => el.textContent?.trim()));
  expect(drawerLinks.slice(0, 3)).toEqual(['Home', 'Categories', 'Shop All']);
  await page.locator('#store-drawer [data-close]').click();

  const mobileLayout = await page.locator('.store-categories-grid').evaluate(el => {
    const cs = getComputedStyle(el);
    return {
      cols: cs.gridTemplateColumns.split(' ').length,
      overflowX: cs.overflowX,
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
  expect(mobileLayout.cols).toBe(2);
  expect(mobileLayout.overflowX).not.toBe('auto');
  expect(mobileLayout.scrollWidth).toBeLessThanOrEqual(375);

  const mobileCardBox = await cards.first().boundingBox();
  expect(mobileCardBox).not.toBeNull();
  expect(mobileCardBox!.height).toBeLessThanOrEqual(200);
  await expect(cards.locator('.store-category-shop-btn')).toHaveCount(0);
  await cards.first().click({ position: { x: 20, y: 20 } });
  await expect(page).toHaveURL(/\/categories\/home-decor$/);
});
