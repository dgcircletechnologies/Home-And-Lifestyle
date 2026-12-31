import { expect, test } from '@playwright/test';

const photo = { url: '/images/auth-interior.png', altText: 'Styled room' };
const categories = [
  { id: 'cat-1', name: 'Living Room', slug: 'living-room', parentId: null, image: photo, showOnHomePage: true },
  { id: 'cat-2', name: 'Kitchen & Dining', slug: 'kitchen-dining', parentId: null, image: photo, showOnHomePage: true },
];
const ID_SHORT = '11111111-1111-4111-8111-111111111111';
const ID_LONG = '22222222-2222-4222-8222-222222222222';
const products = [
  {
    id: ID_SHORT,
    slug: 'vase',
    name: 'Vase',
    description: 'A minimal ceramic vase.',
    image: photo,
    primaryImage: photo,
    images: [photo],
    minPricePaise: 129900,
    maxPricePaise: 129900,
    compareAtPricePaise: 159900,
    available: true,
    variantCount: 1,
    giftWrapEligible: false,
    categories: [{ name: 'Living Room', slug: 'living-room' }],
    variants: [{ id: 'v-1', sku: 'V1', stockQuantity: 5, pricePaise: 129900, effectivePricePaise: 129900, compareAtPricePaise: 159900, attributes: [], optionCombinationKey: '[]', available: true }],
  },
  {
    id: ID_LONG,
    slug: 'handcrafted-sculptural-stoneware-table-lamp',
    name: 'Handcrafted Sculptural Stoneware Table Lamp With Pleated Linen Shade',
    description: 'A warm sculptural lamp.',
    image: photo,
    primaryImage: photo,
    images: [photo],
    minPricePaise: 499900,
    maxPricePaise: 499900,
    compareAtPricePaise: null,
    available: true,
    variantCount: 1,
    giftWrapEligible: false,
    categories: [{ name: 'Living Room', slug: 'living-room' }],
    variants: [{ id: 'v-2', sku: 'V2', stockQuantity: 3, pricePaise: 499900, effectivePricePaise: 499900, compareAtPricePaise: null, attributes: [], optionCombinationKey: '[]', available: true }],
  },
];

test('website-wide typography, alignment, and 2-line card heights hold across viewports', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route('**/api/storefront/home', route =>
    route.fulfill({
      json: {
        heroSlides: [{ id: 's-1', title: 'An inviting home', tag: 'THE HOME EDIT', description: 'Thoughtful pieces.', pricePaise: 199900, imageUrl: photo.url, mobileImageUrl: null, ctaLabel: 'Shop Now', ctaHref: '/shop' }],
        categories,
        featured: products,
        latest: products,
        giftable: products,
        collections: [],
        categoryRows: [{ slug: 'living-room', products }],
        offers: [],
        videoProducts: [],
      },
    }),
  );
  await page.route('**/api/storefront/shop?*', route =>
    route.fulfill({ json: { items: products, total: 2, totalPages: 1, page: 1, pageSize: 20, highestPricePaise: 500000, onSale: false, filters: {} } }),
  );
  await page.route(`**/api/storefront/products/**`, route => {
    const url = route.request().url();
    if (url.includes(ID_SHORT)) return route.fulfill({ json: products[0] });
    if (url.includes(ID_LONG)) return route.fulfill({ json: products[1] });
    return route.fulfill({ json: products[0] });
  });
  await page.route('**/api/storefront/categories', route => route.fulfill({ json: categories }));
  await page.route('**/api/storefront/navigation', route => route.fulfill({ json: { categories, directory: categories } }));
  await page.route('**/api/storefront/offers', route => route.fulfill({ json: [] }));
  await page.route('**/api/storefront/blogs*', route => route.fulfill({ json: { items: [], categories: [], totalPages: 1 } }));

  // Verify Shop All across all 11 widths
  await page.goto('/shop');
  await expect(page.locator('.store-product-card')).toHaveCount(2);
  for (const width of [320, 360, 375, 390, 414, 640, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    const metrics = await page.evaluate(() => {
      const titles = [...document.querySelectorAll('.store-product-card .store-product-name')].map(el => el.getBoundingClientRect());
      const prices = [...document.querySelectorAll('.store-product-card .store-product-price-row')].map(el => el.getBoundingClientRect());
      const cards = [...document.querySelectorAll('.store-product-card')].map(el => el.getBoundingClientRect());
      const h1 = document.querySelector('h1.store-editorial-title');
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        titleHeightsEqual: Math.abs(titles[0].height - titles[1].height) < 1,
        priceTopsEqual: Math.abs(prices[0].top - prices[1].top) < 1,
        cardHeightsEqual: Math.abs(cards[0].height - cards[1].height) < 1,
        h1Font: h1 ? getComputedStyle(h1).fontFamily : '',
        bodyFont: getComputedStyle(document.body).fontFamily,
      };
    });
    expect(metrics.overflow, `overflow at ${width}px on /shop`).toBe(false);
    expect(metrics.titleHeightsEqual, `title heights unequal at ${width}px`).toBe(true);
    expect(metrics.priceTopsEqual, `price tops unequal at ${width}px`).toBe(true);
    expect(metrics.cardHeightsEqual, `card heights unequal at ${width}px`).toBe(true);
    expect(metrics.h1Font.toLowerCase()).toContain('cormorant');
    expect(metrics.bodyFont.toLowerCase()).toContain('manrope');
  }

  // Verify Wishlist 2-line title alignment & equal card heights via guest wishlist
  await page.addInitScript(([a, b]) => {
    localStorage.setItem('hl_guest_wishlist_v1', JSON.stringify([a, b]));
  }, [ID_SHORT, ID_LONG]);
  await page.goto('/wishlist');
  await expect(page.locator('.store-wishlist-title')).toHaveCount(2);
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const wl = await page.evaluate(() => {
      const titles = [...document.querySelectorAll('.store-wishlist-title')].map(el => el.getBoundingClientRect());
      const prices = [...document.querySelectorAll('.store-wishlist-price-row')].map(el => el.getBoundingClientRect());
      const cards = [...document.querySelectorAll('.store-wishlist-page article')].map(el => el.getBoundingClientRect());
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        titleHeightsEqual: Math.abs(titles[0].height - titles[1].height) < 1,
        priceTopsEqual: Math.abs(prices[0].top - prices[1].top) < 1,
        cardHeightsEqual: Math.abs(cards[0].height - cards[1].height) < 1,
      };
    });
    expect(wl.overflow, `overflow at ${width}px on /wishlist`).toBe(false);
    expect(wl.titleHeightsEqual).toBe(true);
    expect(wl.priceTopsEqual).toBe(true);
    expect(wl.cardHeightsEqual).toBe(true);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: 'test-results/wishlist-desktop-1440.png', fullPage: true });

  // Verify key static & informational routes have no overflow
  for (const route of ['/categories', '/about', '/contact', '/faq', '/privacy-policy', '/terms-and-conditions', '/shipping-policy', '/cancellation-and-returns', '/login', '/register', '/access-denied']) {
    await page.goto(route);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `overflow at ${width}px on ${route}`).toBe(false);
    }
  }
});
