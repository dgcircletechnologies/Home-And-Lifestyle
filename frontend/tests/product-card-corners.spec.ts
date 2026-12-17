import { expect, test } from '@playwright/test';

const product = {
  id: 'corner-offer', name: 'Corner Offer Vase', slug: 'corner-offer-vase',
  image: null, images: [], minPricePaise: 100000, maxPricePaise: 100000,
  compareAtPricePaise: 200000, available: true, variantCount: 1, categories: [],
};

test('offer ribbon and Wishlist heart occupy opposite top corners without overlap', async ({ page }) => {
  await page.route('**/api/storefront/shop?*', route => route.fulfill({ json: {
    items: [product, { ...product, id: 'corner-offer-2' }], total: 2,
    totalPages: 1, page: 1, pageSize: 20, filters: {}, onSale: true,
  } }));

  for (const width of [320, 375, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/shop');
    const card = page.locator('.store-product-card').first();
    await expect(card.locator('.store-offer-ribbon')).toContainText('₹1,000 OFF');
    const corners = await card.evaluate(element => {
      const media = element.querySelector('.store-product-photo')!;
      const ribbon = element.querySelector('.store-offer-ribbon')!;
      const heart = element.querySelector<HTMLButtonElement>('.store-wishlist-heart')!;
      const halo = heart.querySelector<HTMLElement>('.store-wishlist-halo')!;
      const image = media.getBoundingClientRect();
      const band = ribbon.getBoundingClientRect();
      const button = heart.getBoundingClientRect();
      const bandStyle = getComputedStyle(ribbon);
      const buttonStyle = getComputedStyle(heart);
      const label = ribbon.querySelector<HTMLElement>('.store-offer-ribbon-surface')!;
      return {
        imageLeft: image.left, imageRight: image.right, imageTop: image.top,
        bandLeft: band.left, bandRight: band.right, bandTop: band.top,
        heartLeft: button.left, heartRight: button.right, heartTop: button.top,
        ribbonTransform: bandStyle.transform, buttonBackground: buttonStyle.backgroundColor,
        buttonBorder: buttonStyle.borderTopWidth, haloBlur: getComputedStyle(halo).backdropFilter,
        labelFits: label.scrollWidth <= label.clientWidth + 1,
      };
    });
    expect(corners.bandLeft).toBeLessThan(corners.imageLeft);
    expect(corners.bandRight).toBeLessThan(corners.heartLeft);
    expect(corners.heartRight).toBeLessThanOrEqual(corners.imageRight - 9);
    expect(corners.heartTop - corners.imageTop).toBeCloseTo(10, 0);
    expect(corners.ribbonTransform).toMatch(/^matrix\(0\.707/);
    expect(corners.ribbonTransform).toContain('-0.707');
    expect(corners.buttonBackground).toBe('rgba(0, 0, 0, 0)');
    expect(corners.buttonBorder).toBe('0px');
    expect(corners.haloBlur).toBe('blur(8px)');
    expect(corners.labelFits).toBe(true);
    await card.locator('.store-wishlist-heart').click();
    await expect(page).toHaveURL(/\/shop$/);
  }
});
