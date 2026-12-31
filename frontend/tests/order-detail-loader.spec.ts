import { expect, test } from '@playwright/test';

const id = '11111111-1111-4111-8111-111111111111';
const order = {
  id, orderNumber: 'HL-LOAD-TEST', createdAt: '2026-12-31T04:45:00.000Z',
  status: 'PENDING_PAYMENT', paymentStatus: 'FAILED', currency: 'INR', sourceMode: 'DIRECT',
  subtotalPaise: 10000, discountPaise: 0, automaticDiscountPaise: 0, couponDiscountPaise: 0,
  shippingPaise: 0, giftFeePaise: 0, totalPaise: 10000, couponCode: null,
  shippingAddress: null, billingAddress: null, lines: [], statusHistory: [],
  payments: [{ id: 'attempt-1', status: 'FAILED', providerPaymentId: null,
    failureCode: 'CHECKOUT_DISMISSED', failureReason: 'Payment window was closed.', paidAt: null }],
};

for (const [width, height] of [[390, 844], [1280, 720]]) {
  test(`payment result to order details keeps one visible loader at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    let delayOrder = false;
    await page.route('**/api/**', async route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/api/auth/refresh') return route.fulfill({ json: { user: { id: 'user-1', name: 'Asha', email: 'asha@example.test', role: 'CUSTOMER' }, accessToken: 'test-token', expiresIn: 900 } });
      if (path === `/api/orders/${id}`) {
        if (delayOrder) await new Promise(resolve => setTimeout(resolve, 750));
        return route.fulfill({ json: order });
      }
      if (path === `/api/orders/${id}/returns`) return route.fulfill({ json: { eligible: false, returnableItems: [], returns: [] } });
      if (path === '/api/storefront/navigation') return route.fulfill({ json: { categories: [], directory: [], collections: [] } });
      if (path === '/api/storefront/offers') return route.fulfill({ json: [] });
      return route.fulfill({ json: {} });
    });
    await page.goto(`/checkout/result?orderId=${id}`);
    await expect(page.getByRole('link', { name: 'View Order Details' })).toBeVisible();
    await expect(page.locator('#initial-splash')).toHaveCount(0);
    await page.evaluate(() => {
      type Sample = { brand: number; skeleton: number; detail: boolean; path: string };
      const store = window as typeof window & { __orderLoaderTrace?: Sample[] };
      store.__orderLoaderTrace = [];
      const sample = () => {
        const next = { brand: document.querySelectorAll('.branded-loader').length,
          skeleton: document.querySelectorAll('.skeleton-shimmer').length,
          detail: Boolean(document.querySelector('.store-order-page .store-flow-heading')),
          path: location.pathname };
        const previous = store.__orderLoaderTrace!.at(-1);
        if (!previous || Object.keys(next).some(key => next[key as keyof Sample] !== previous[key as keyof Sample])) store.__orderLoaderTrace!.push(next);
      };
      new MutationObserver(sample).observe(document.body, { subtree: true, childList: true, attributes: true });
      sample();
    });
    delayOrder = true;
    await page.getByRole('link', { name: 'View Order Details' }).click();
    await expect(page).toHaveURL(new RegExp(`/account/orders/${id}$`), { timeout: 15_000 });
    await expect(page.locator('.store-order-page .store-flow-heading')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('[data-navigation-loader]')).toHaveCount(0);
    const trace = await page.evaluate(() => (window as typeof window & { __orderLoaderTrace?: { brand: number; skeleton: number; detail: boolean; path: string }[] }).__orderLoaderTrace ?? []);
    const firstLoader = trace.findIndex(sample => sample.brand > 0);
    const loaded = trace.findIndex(sample => sample.detail && sample.path.startsWith('/account/orders/'));
    expect(firstLoader).toBeGreaterThanOrEqual(0);
    expect(loaded).toBeGreaterThan(firstLoader);
    expect(trace.slice(firstLoader, loaded).every(sample => sample.brand > 0)).toBe(true);
    expect(trace.every(sample => sample.skeleton === 0)).toBe(true);
    await expect.poll(() => page.evaluate(() => [document.documentElement.style.overflow, document.body.style.overflow])).toEqual(['', '']);
    await page.evaluate(() => window.scrollTo(0, 200));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });
}

test('missing order releases the loader and shows a back link', async ({ page }) => {
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/refresh') return route.fulfill({ json: { user: { id: 'user-1', name: 'Asha', email: 'asha@example.test', role: 'CUSTOMER' }, accessToken: 'test-token', expiresIn: 900 } });
    if (path === '/api/orders/missing') return route.fulfill({ status: 404, json: { message: 'Order not found' } });
    if (path === '/api/orders/missing/returns') return route.fulfill({ json: { eligible: false, returnableItems: [], returns: [] } });
    return route.fulfill({ json: {} });
  });
  await page.goto('/account/orders/missing');
  await expect(page.getByRole('heading', { name: 'We Couldn’t Find This Order.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View My Orders' })).toBeVisible();
  await expect(page.locator('.branded-loader')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => [document.documentElement.style.overflow, document.body.style.overflow])).toEqual(['', '']);
});
