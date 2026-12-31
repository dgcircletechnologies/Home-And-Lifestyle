import { expect, test } from '@playwright/test';

const photo = { url: '/images/auth-interior.png', altText: 'Styled room' };
const categories = ['Living Room', 'Kitchen & Dining', 'Lighting', 'Tableware & Ceramics', 'Home Décor', 'Textiles & Cushions'].map((name, index) => ({
  id: `category-${index}`, name, slug: `category-${index}`, parentId: null, image: photo, showOnHomePage: true,
}));
const products = Array.from({ length: 4 }, (_, index) => ({
  id: `piece-${index}`, slug: `piece-${index}`, name: index === 0 ? 'Handmade sculptural stoneware table lamp' : `Handmade piece ${index}`,
  description: 'A piece for your home.', image: photo, primaryImage: photo, images: [photo],
  minPricePaise: 199900 + index * 10000, compareAtPricePaise: index === 0 ? 249900 : null,
  available: true, categories: [{ name: categories[0].name, slug: categories[0].slug }],
}));
const home = {
  heroSlides: [{ id: 'slide-1', title: 'An inviting home', tag: 'THE HOME EDIT', description: 'Thoughtful pieces for every room.', pricePaise: 199900, imageUrl: photo.url, mobileImageUrl: null, ctaLabel: 'Shop Now', ctaHref: '/shop' }],
  categories, featured: products, latest: products, giftable: products.slice(0, 2),
  collections: [{ name: 'The Sunday Edit', slug: 'sunday-edit', products }],
  categoryRows: [{ slug: categories[0].slug, products }], offers: [], videoProducts: [],
};

test('homepage keeps readable, aligned content across the supported widths', async ({ page }) => {
  await page.route('**/api/storefront/home', route => route.fulfill({ json: home }));
  await page.goto('/');
  await expect(page.locator('.store-home-category-row .store-product-card')).toHaveCount(4);
  await expect(page.locator('.editorial-hero .store-hero-title')).toHaveText('An inviting home');

  for (const width of [320, 360, 375, 390, 414, 640, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 375 ? 812 : 844 });
    const layout = await page.evaluate(() => {
      const hero = document.querySelector('.store-hero-carousel')!.getBoundingClientRect();
      const card = document.querySelector('.store-arrivals .store-product-card')!.getBoundingClientRect();
      const image = document.querySelector('.store-arrivals .store-product-photo')!.getBoundingClientRect();
      const title = document.querySelector('.store-arrivals .store-product-name')!.getBoundingClientRect();
      const price = document.querySelector('.store-arrivals .store-product-price-row')!.getBoundingClientRect();
      return { scrollWidth: document.documentElement.scrollWidth, heroHeight: hero.height, cardRight: card.right, imageRatio: image.width / image.height, titleHeight: title.height, titleBottom: title.bottom, priceTop: price.top };
    });
    expect(layout.scrollWidth, `page overflow at ${width}px`).toBeLessThanOrEqual(width);
    expect(layout.cardRight, `card clipped at ${width}px`).toBeLessThanOrEqual(width);
    expect(layout.imageRatio).toBeGreaterThan(0.96);
    expect(layout.imageRatio).toBeLessThan(1.04);
    expect(layout.titleHeight).toBeGreaterThan(0);
    expect(layout.priceTop).toBeGreaterThanOrEqual(layout.titleBottom);
    if (width < 768) {
      expect(layout.heroHeight).toBeGreaterThanOrEqual(351);
      expect(layout.heroHeight).toBeLessThanOrEqual(387);
    }
    if (width === 390 || width === 1440) await page.screenshot({ path: `test-results/homepage-refined-${width}.png`, fullPage: true });
  }

  await expect(page.locator('.store-category-grid .store-category-tile')).toHaveCount(categories.length);
  await expect(page.locator('.store-home-category-row .store-product-card')).toHaveCount(products.length);
  await expect(page.locator('.store-arrivals .store-product-name').first()).toHaveCSS('white-space', 'normal');
  await expect(page.locator('.editorial-hero .store-hero-carousel-copy a')).toHaveAttribute('href', '/shop');
});
