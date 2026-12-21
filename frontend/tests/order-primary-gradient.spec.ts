import { expect, test } from '@playwright/test';

const id = '11111111-1111-4111-8111-111111111111';
const order = {
  id, orderNumber: 'HL123', createdAt: '2026-11-24T04:45:00.000Z', status: 'NEW', paymentStatus: 'PAID',
  currency: 'INR', sourceMode: 'DIRECT', subtotalPaise: 10000, discountPaise: 0,
  automaticDiscountPaise: 0, couponDiscountPaise: 0, shippingPaise: 0, totalPaise: 10000,
  couponCode: null, shippingAddress: null, billingAddress: null, lines: [], payments: [], statusHistory: [],
};

test('all order return links inherit the shared primary surface at 1280px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.route('**/api/auth/refresh', route => route.fulfill({ json: { user: { id, name: 'Asha', email: 'asha@example.test', role: 'CUSTOMER' }, accessToken: 'test-token', expiresIn: 900 } }));
  await page.route(`**/api/orders/${id}`, route => route.fulfill({ json: order }));
  await page.route('**/api/orders/missing', route => route.fulfill({ status: 404, json: { message: 'Order not found' } }));

  const readStyle = async () => page.getByRole('link', { name: 'View My Orders' }).evaluate(element => {
    const base = getComputedStyle(element);
    const hover = getComputedStyle(element, '::before');
    return { image: base.backgroundImage, size: base.backgroundSize, color: base.color, hoverImage: hover.backgroundImage, hoverSize: hover.backgroundSize, hoverOpacity: hover.opacity };
  });

  for (const path of [`/account/orders/${id}`, '/account/orders/missing', '/checkout/result']) {
    await page.goto(path);
    const button = page.getByRole('link', { name: 'View My Orders' });
    await expect(button).toBeVisible();
    await expect(button).toHaveClass(/btn-primary-gradient/);
    const rest = await readStyle();
    expect(rest).toMatchObject({
      image: 'linear-gradient(120deg, rgb(139, 94, 60) 0%, rgb(169, 92, 61) 55%, rgb(184, 74, 57) 100%)',
      size: '100% 100%',
      color: 'rgb(255, 255, 255)',
      hoverImage: 'linear-gradient(120deg, rgb(217, 83, 63) 0%, rgb(196, 71, 54) 55%, rgb(163, 58, 44) 100%)',
      hoverSize: '100% 100%',
      hoverOpacity: '0',
    });
    await button.hover();
    await expect.poll(async () => (await readStyle()).hoverOpacity).toBe('1');
  }
});
