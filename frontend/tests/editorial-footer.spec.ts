import { expect, test } from '@playwright/test';

const realRoutes = new Set(['/', '/about', '/blog', '/faq', '/privacy-policy', '/terms-and-conditions', '/shop', '/categories', '/shop?collection=new-arrivals', '/account', '/wishlist', '/cart', '/checkout', '/account/orders', '/account/addresses', '/contact', '/shipping-policy', '/cancellation-and-returns']);
const storeConfig = { storeName: 'Home & Lifestyle', supportEmail: 'care@example.com', supportPhone: '+91 98765 43210', publicAddress: 'Bengaluru, India', market: 'India', currency: 'INR', language: 'English', timezone: 'Asia/Kolkata', gifting: { giftMessagesAvailable: true, giftReceiptsAvailable: false, giftWrapFeePaise: 0 } };

test('editorial footer remains within each viewport and preserves routes, icons and payment logos', async ({ page }) => {
  await page.route('**/api/store/config', route => route.fulfill({ json: storeConfig }));
  await page.route('**/api/social-links', route => route.fulfill({ json: [{ id: 'ig', platform: 'instagram', url: 'https://instagram.com/homeandlifestyle', sortOrder: 1 }, { id: 'fb', platform: 'facebook', url: 'https://facebook.com/homeandlifestyle', sortOrder: 2 }] }));
  await page.route('**/api/auth/refresh', route => route.fulfill({ status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } }));
  await page.route('**/api/coupons/popup', route => route.fulfill({ json: [] }));
  await page.route('**/api/storefront/offers', route => route.fulfill({ json: [] }));
  await page.goto('/about');
  const footer = page.locator('footer.store-footer');
  await expect(footer).toBeVisible();
  await expect(footer).toHaveCSS('background-color', 'rgb(37, 34, 31)');
  await expect(footer.getByRole('heading', { name: 'Information' })).toHaveCSS('font-style', 'italic');
  await expect(footer.getByRole('heading', { name: 'Explore' })).toHaveCSS('font-style', 'italic');
  await expect(footer.getByRole('heading', { name: 'Explore' })).toHaveCSS('color', 'rgb(213, 188, 161)');
  await expect(footer.locator('.store-footer-payment-card img')).toHaveCount(4);
  await expect(footer.locator('.store-footer-monogram')).toHaveText('H&L.');
  await expect(footer.locator('.store-footer-copyright .store-footer-accent')).toHaveCount(0);
  const links = await footer.locator('a[href^="/"]').evaluateAll(elements => elements.map(element => element.getAttribute('href')));
  expect(links.every(href => href && realRoutes.has(href))).toBe(true);
  for (const route of realRoutes) expect(links).toContain(route);
  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const columns = await footer.locator('.store-footer-columns').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(width >= 1024 ? 4 : width >= 640 ? 2 : 1);
    const divider = footer.locator('.store-footer-divided').first();
    await expect(divider).toHaveCSS('border-left-width', width >= 1024 ? '1px' : '0px');
    const box = await footer.locator('.store-footer-wordmark').boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  const instagram = footer.getByRole('link', { name: 'Follow us on Instagram' });
  const facebook = footer.getByRole('link', { name: 'Follow us on Facebook' });
  await expect(instagram.locator('linearGradient stop')).toHaveCount(4);
  await expect(facebook.locator('svg').last().locator('circle')).toHaveAttribute('fill', '#1877F2');
  await instagram.hover();
  await expect(instagram.locator('svg').last()).toHaveCSS('opacity', '1');
  await expect(instagram.locator('span')).toHaveCSS('scale', '1.25');
  expect(await instagram.locator('span').evaluate(element => getComputedStyle(element).filter)).toContain('drop-shadow');
  await facebook.focus();
  await expect(facebook.locator('svg').last()).toHaveCSS('opacity', '1');
});
