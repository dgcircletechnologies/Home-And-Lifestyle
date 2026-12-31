import { expect, test } from '@playwright/test';

const id = '11111111-1111-4111-8111-111111111111';
const order = {
  id, orderNumber: 'HL-INVOICE-TEST', createdAt: '2026-12-31T04:45:00.000Z',
  status: 'CONFIRMED', paymentStatus: 'PAID', currency: 'INR', sourceMode: 'DIRECT',
  subtotalPaise: 200000, discountPaise: 20000, automaticDiscountPaise: 20000,
  couponDiscountPaise: 0, shippingPaise: 10000, giftFeePaise: 0, totalPaise: 190000,
  couponCode: null,
  shippingAddress: { recipient: 'Asha Rao', line1: '12 Green Lane', city: 'Pune', state: 'Maharashtra', pinCode: '411001' },
  billingAddress: { recipient: 'Asha Rao', line1: '12 Green Lane', city: 'Pune', state: 'Maharashtra', pinCode: '411001' },
  lines: [{ id: 'line-1', productName: 'Ceramic Vase', sku: 'VASE-1', quantity: 2,
    unitPricePaise: 100000, effectiveUnitPricePaise: 90000, discountPaise: 20000,
    totalPaise: 180000, attributes: [], image: null, giftWrapEnabled: false,
    giftWrapFeePaise: 0, giftMessage: null }],
  payments: [{ id: 'payment-1', status: 'CAPTURED', providerPaymentId: 'pay_test_123',
    failureCode: null, failureReason: null, paidAt: '2026-12-31T04:47:00.000Z' }],
  statusHistory: [],
};

for (const [width, height] of [[390, 844], [1280, 720]]) {
  test(`invoice print excludes storefront chrome at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route('**/api/**', route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/api/auth/refresh') return route.fulfill({ json: { user: { id: 'user-1', name: 'Asha', email: 'asha@example.test', role: 'CUSTOMER' }, accessToken: 'test-token', expiresIn: 900 } });
      if (path === `/api/orders/${id}`) return route.fulfill({ json: order });
      if (path === '/api/storefront/navigation') return route.fulfill({ json: { categories: [], directory: [], collections: [] } });
      if (path === '/api/storefront/offers') return route.fulfill({ json: [] });
      return route.fulfill({ json: {} });
    });
    await page.goto(`/account/orders/${id}/invoice`);
    await expect(page.getByText('Invoice for Order #HL-INVOICE-TEST')).toBeVisible();
    await expect(page.locator('footer.store-footer')).toBeVisible();
    await expect(page.locator('header.store-header')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Print / Save PDF' })).toBeVisible();

    await page.emulateMedia({ media: 'print' });
    const printState = await page.evaluate(() => {
      const display = (selector: string) => {
        const node = document.querySelector(selector);
        return node ? getComputedStyle(node).display : null;
      };
      return {
        footer: display('footer.store-footer'),
        navbar: display('header.store-header'),
        nav: display('footer.store-footer nav'),
        button: display('.store-order-invoice-page button'),
        splash: display('#initial-splash'),
        backdrop: display('.store-ambient-backdrop'),
        invoiceHeader: display('.store-order-invoice-page .invoice-header'),
        bodyBackground: getComputedStyle(document.body).backgroundColor,
        mainMinHeight: getComputedStyle(document.querySelector('#main')!).minHeight,
      };
    });
    expect(printState).toMatchObject({ footer: 'none', navbar: 'none', nav: 'none', button: 'none', backdrop: 'none', bodyBackground: 'rgb(255, 255, 255)', mainMinHeight: '0px' });
    expect(printState.invoiceHeader).not.toBe('none');
    expect(printState.splash === null || printState.splash === 'none').toBe(true);
    await page.pdf({ path: `/tmp/home-lifestyle-invoice-${width}.pdf`, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await page.emulateMedia({ media: 'screen' });
    await expect(page.locator('footer.store-footer')).toBeVisible();
    await expect(page.locator('header.store-header')).toBeVisible();
  });
}
