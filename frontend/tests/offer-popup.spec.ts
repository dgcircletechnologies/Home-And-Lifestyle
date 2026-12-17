import { test, expect, type Page } from '@playwright/test';
test.setTimeout(90000);
const coupon = { id: 'coupon-1', code: 'SAVE20', title: 'Your 20% off is waiting.', discountType: 'PERCENTAGE', discountValue: 20, minOrderAmount: null, expiresAt: null };
const offers = [{ id: 'offer-1', title: 'Lamp offer', discountType: 'PERCENTAGE', discountValue: 10, targetType: 'PRODUCT', targetId: 'lamp', targetName: 'Lamp', targetSlug: 'lamp', endDate: null }, { id: 'offer-2', title: 'Kitchen offer', discountType: 'FIXED', discountValue: 200, targetType: 'CATEGORY', targetId: 'kitchen', targetName: 'Kitchen', targetSlug: 'kitchen', endDate: null }];
async function mock(page: Page, coupons: typeof coupon[], activeOffers: typeof offers, signedIn = false) {
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/refresh') return route.fulfill(signedIn ? { json: { user: { id: 'user-1', name: 'A Customer', email: 'a@example.com', role: 'CUSTOMER' }, accessToken: 'test-token', expiresIn: 900 } } : { status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } });
    if (path === '/api/coupons/popup') return route.fulfill({ json: coupons });
    if (path === '/api/storefront/offers') return route.fulfill({ json: activeOffers });
    if (path === '/api/newsletter/subscribe') return route.fulfill({ json: { subscribed: true, alreadySubscribed: false } });
    if (path === '/api/storefront/navigation') return route.fulfill({ json: { categories: [] } });
    return route.fulfill({ json: {} });
  });
}
test('empty queue stays empty at desktop and mobile widths', async ({ page }) => {
  await mock(page, [], []);
  for (const width of [1280, 375]) { await page.setViewportSize({ width, height: 800 }); await page.goto('/about'); await page.waitForTimeout(11000); await expect(page.locator('.offer-popup-enter')).toHaveCount(0); }
});
test('guest reveals coupon and the next offer follows without overlap', async ({ page }) => {
  await mock(page, [coupon], offers); await page.setViewportSize({ width: 375, height: 800 }); await page.goto('/about');
  await expect(page.getByRole('button', { name: 'Get my discount' })).toBeVisible({ timeout: 15000 });
  await page.getByPlaceholder('Enter your email address').fill('guest@example.com'); await page.getByRole('button', { name: 'Get my discount' }).click();
  await expect(page.getByText('SAVE20')).toBeVisible(); await expect(page.getByRole('button', { name: 'Copy', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close offer' }).click(); await expect(page.locator('.offer-popup-enter')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Click here to avail' })).toBeVisible({ timeout: 50000 }); await expect(page.locator('.offer-popup-enter')).toHaveCount(1);
});
test('signed-in customer skips coupon and offer uses marquee route', async ({ page }) => {
  await mock(page, [coupon], offers, true); await page.setViewportSize({ width: 1280, height: 800 }); await page.goto('/about');
  await expect(page.getByRole('button', { name: 'Click here to avail' })).toBeVisible({ timeout: 15000 }); await expect(page.getByPlaceholder('Enter your email address')).toHaveCount(0);
  await page.getByRole('button', { name: 'Click here to avail' }).click(); await expect(page).toHaveURL(/\/products\/lamp$/);
});
test('admin coupon toggle saves and list marks popup eligibility', async ({ page }) => {
  const id = '11111111-1111-4111-8111-111111111111';
  let saved: Record<string, unknown> | null = null;
  await page.route('**/api/**', route => {
    const url = new URL(route.request().url()); const path = url.pathname;
    if (path === '/api/auth/refresh') return route.fulfill({ json: { user: { id: 'admin-1', name: 'Admin', email: 'admin@example.com', role: 'ADMIN' }, accessToken: 'test-token', expiresIn: 900 } });
    if (path === `/api/admin/promotions/coupon/${id}` && route.request().method() === 'GET') return route.fulfill({ json: { id, type: 'COUPON', name: 'Welcome offer', code: 'WELCOME10', kind: 'PERCENTAGE', amountPaise: null, percentBasisPoints: 1000, lifecycle: 'PUBLISHED', enabled: true, showInPopup: false, scope: 'CART', allowStacking: true, products: [], categories: [], collections: [] } });
    if (path === `/api/admin/promotions/coupon/${id}` && route.request().method() === 'PATCH') { saved = route.request().postDataJSON(); return route.fulfill({ json: { id, ...saved } }); }
    if (path === '/api/admin/promotions' && route.request().method() === 'GET') return route.fulfill({ json: { items: [{ id, type: 'COUPON', name: 'Welcome offer', code: 'WELCOME10', kind: 'PERCENTAGE', percentBasisPoints: 1000, effectiveStatus: 'ACTIVE', lifecycle: 'PUBLISHED', showInPopup: true }], total: 1, page: 1, pageSize: 20 } });
    if (path === '/api/admin/promotions/options') return route.fulfill({ json: [] });
    if (path === '/api/admin/promotions/verified-customers-count') return route.fulfill({ json: { count: 0 } });
    return route.fulfill({ json: {} });
  });
  await page.setViewportSize({ width: 1280, height: 800 }); await page.goto(`/admin/promotions/coupon/${id}`);
  await page.getByText('Show in Storefront Popup').click(); await page.getByRole('button', { name: 'Save changes' }).click();
  await expect.poll(() => saved?.showInPopup).toBe(true);
  await page.goto('/admin/promotions?type=COUPON'); await expect(page.getByText('Popup', { exact: true })).toBeVisible();
});
