import { expect, test } from '@playwright/test';

const coupon = { id: 'backoff-coupon', code: 'SAVE20', title: 'Save 20%', discountType: 'PERCENTAGE', discountValue: 20, minOrderAmount: null, expiresAt: null };
const offers = Array.from({ length: 4 }, (_, index) => ({
  id: `backoff-offer-${index}`, title: `Offer ${index}`, discountType: 'PERCENTAGE', discountValue: 10,
  targetType: 'CATEGORY', targetId: `category-${index}`, targetName: `Category ${index}`,
  targetSlug: `category-${index}`, endDate: null,
}));

for (const width of [390, 1280]) {
  test(`automatic offer backoff survives navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.route('**/api/**', route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/api/auth/refresh') return route.fulfill({ status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } });
      if (path === '/api/coupons/popup') return route.fulfill({ json: [coupon] });
      if (path === '/api/storefront/offers') return route.fulfill({ json: offers });
      if (path === '/api/storefront/navigation') return route.fulfill({ json: { categories: [] } });
      return route.fulfill({ json: {} });
    });
    const read = () => page.evaluate(() => ({
      now: Date.now(),
      schedule: JSON.parse(sessionStorage.getItem('hl_popup_schedule') || 'null') as { shownCount: number; nextEligibleAt: number | null } | null,
      openCount: document.querySelectorAll('.offer-popup-enter').length,
    }));
    await page.goto('/about', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => sessionStorage.getItem('hl_popup_schedule') !== null);
    const initial = await read();
    expect(initial.schedule!.shownCount).toBe(0);
    expect(initial.schedule!.nextEligibleAt! - initial.now).toBeGreaterThan(29_000);
    await page.goto('/contact', { waitUntil: 'networkidle' });
    await page.goto('/faq', { waitUntil: 'networkidle' });
    const navigated = await read();
    expect(navigated.schedule!.shownCount).toBe(0);
    expect(Math.abs(navigated.schedule!.nextEligibleAt! - initial.schedule!.nextEligibleAt!)).toBeLessThan(5_000);

    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 5_000);
    for (let shownCount = 0; shownCount < 4; shownCount++) {
      const pending = await read();
      await page.clock.runFor(Math.max(0, pending.schedule!.nextEligibleAt! - pending.now - 1));
      expect((await read()).openCount).toBe(0);
      await page.clock.runFor(251);
      await expect(page.locator('.offer-popup-enter')).toHaveCount(1);
      expect((await read()).schedule!.nextEligibleAt).toBeNull();
      await page.getByRole('button', { name: 'Close offer' }).click();
      await expect(page.locator('.offer-popup-enter')).toHaveCount(0);
      const dismissed = await read();
      expect(dismissed.schedule!.shownCount).toBe(shownCount + 1);
      expect(dismissed.schedule!.nextEligibleAt! - dismissed.now).toBe(30_000 * Math.pow(2, shownCount + 1));
    }
  });
}
