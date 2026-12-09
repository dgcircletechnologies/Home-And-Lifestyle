import { expect, test } from '@playwright/test';

const sampleCategory = {
  id: 'c1',
  name: 'Home Décor',
  slug: 'home-decor',
  parentId: null,
  image: { url: '/images/auth-interior.png', altText: 'Category Scene' },
};

const sampleProduct = {
  id: 'p1',
  name: 'Ceramic Urn',
  slug: 'ceramic-urn',
  description: 'Handcrafted urn.',
  story: null,
  image: { url: '/images/auth-interior.png', altText: 'Product Scene' },
  minPricePaise: 150000,
  maxPricePaise: 150000,
  compareAtPricePaise: null,
  variantCount: 1,
  available: true,
  isFeatured: true,
  giftWrapEligible: false,
  categories: [sampleCategory],
  variants: [
    {
      id: 'v1',
      sku: 'URN-1',
      pricePaise: 150000,
      effectivePricePaise: 150000,
      compareAtPricePaise: null,
      stockQuantity: 4,
      attributes: [],
      dimensions: null,
      optionCombinationKey: '[]',
      available: true,
    },
  ],
};

const homeData = {
  categories: [sampleCategory],
  featured: [sampleProduct],
  latest: [sampleProduct],
  giftable: [sampleProduct],
  collections: [],
  categoryRows: [{ slug: sampleCategory.slug, products: [sampleProduct] }],
  offers: [],
  videoProducts: [],
};

const storeConfig = {
  storeName: 'Home & Lifestyle',
  supportEmail: 'care@homeandlifestyle.in',
  supportPhone: '+91 98765 43210',
  publicAddress: 'Studio 12, Indiranagar, Bengaluru 560038',
  market: 'India',
  currency: 'INR',
  language: 'English',
  timezone: 'Asia/Kolkata',
  gifting: { giftMessagesAvailable: true, giftReceiptsAvailable: false, giftWrapFeePaise: 15000 },
};

test.describe('Cream botanical footer', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/store/config', route => route.fulfill({ json: storeConfig }));
    await page.route('**/api/storefront/navigation', route => route.fulfill({ json: { categories: [sampleCategory], collections: [] } }));
    await page.route('**/api/storefront/home', route => route.fulfill({ json: homeData }));
  });

  for (const width of [360, 375, 1280]) {
    test(`uses homepage colors, local logos and real links at ${width}px`, async ({ page }) => {
      test.setTimeout(180000);
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const footer = page.locator('footer.store-footer');
      await expect(footer).toBeVisible();
      await expect(footer).toHaveCSS('background-color', 'rgb(250, 246, 240)');
      await expect(footer.locator('.store-section-accents')).toHaveCount(2);
      await expect(footer.locator('nav strong')).toHaveText(['My Account', 'Information']);
      await expect(footer.locator('a[href="tel:+919876543210"]')).toHaveText(storeConfig.supportPhone);
      await expect(footer.locator('a[href="mailto:care@homeandlifestyle.in"]')).toHaveText(storeConfig.supportEmail);
      await expect(footer.locator('address')).toHaveText(storeConfig.publicAddress);
      await expect(footer.getByRole('button', { name: 'Back to top' })).toHaveCount(0);
      const links = await footer.locator('nav a').evaluateAll(els => els.map(el => el.getAttribute('href')));
      expect(links).toEqual([
        '/account', '/account/orders', '/account/orders', '/shipping-policy', '/cancellation-and-returns',
        '/about', '/blog', '/faq', '/privacy-policy', '/terms-and-conditions', '/contact',
      ]);
      await expect(footer.locator('.store-footer-copyright')).toContainText('© All Rights Reserved | By Home & Lifestyle.');
      const logos = footer.locator('.store-footer-payment-card img');
      await expect(logos).toHaveCount(4);
      await logos.first().scrollIntoViewIfNeeded();
      await expect(logos.first()).toHaveJSProperty('complete', true);
      await expect.poll(() => logos.evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
      const dimensions = await footer.locator('.store-footer-payment-card').first().evaluate(el => {
        const rect = el.getBoundingClientRect(); return { width: rect.width, height: rect.height };
      });
      expect(dimensions).toEqual({ width: 56, height: 34 });
      const columns = await footer.locator('.store-footer-columns').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      expect(columns).toBe(width < 768 ? 1 : 3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      if (width === 1280) {
        for (const link of await footer.locator('nav li a').all()) {
          const dot = link.locator('.store-footer-link-dot');
          const label = link.locator('span').last();
          await dot.hover();
          await expect(dot).toHaveCSS('background-color', 'rgb(168, 93, 68)');
          await expect(label).toHaveCSS('color', 'rgb(168, 93, 68)');
          await label.hover();
          await expect(dot).toHaveCSS('background-color', 'rgb(168, 93, 68)');
          await expect(label).toHaveCSS('color', 'rgb(168, 93, 68)');
        }
        const distinctLinks = [...new Set(links)];
        const responses = await Promise.all(distinctLinks.map(href => page.request.get(href!)));
        responses.forEach((response, index) => expect(response.status(), distinctLinks[index]!).toBe(200));
      }
    });
  }
});
