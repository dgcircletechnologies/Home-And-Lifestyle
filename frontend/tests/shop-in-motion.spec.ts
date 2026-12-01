import { expect, test } from '@playwright/test';

const img1 = { url: '/images/auth-interior.png', altText: 'Living room' };
const img2 = { url: '/images/home-hero-placeholder.png', altText: 'Lamp' };
const categories = [
  { id: 'c1', name: 'Home Décor', slug: 'home-decor', parentId: null, image: img1, primaryImage: img1 },
  { id: 'c2', name: 'Kitchen & Dining', slug: 'kitchen-dining', parentId: null, image: img2, primaryImage: img2 },
  { id: 'c3', name: 'Lighting', slug: 'lighting', parentId: null, image: img1, primaryImage: img1 },
];
const makeProd = (id: string, name: string, minPricePaise: number, compareAtPricePaise: number | null, variantCount: number) => ({
  id, name, slug: id, description: 'A piece.', story: null,
  image: img1, primaryImage: img1, secondaryImage: img2, images: [img1, img2],
  videoUrl: '/test-long-hero.webm',
  minPricePaise, maxPricePaise: minPricePaise, compareAtPricePaise,
  variantCount, available: true, isFeatured: true, giftWrapEligible: false,
  categories: [{ name: 'Decor', slug: 'decor' }], variants: [],
});
const videoProducts = [
  makeProd('v1', 'Sculptural Brass Lamp', 249900, 329900, 2),
  makeProd('v2', 'Handwoven Throw', 149900, null, 1),
  makeProd('v3', 'Terracotta Urn', 189900, 229900, 1),
];

test('Shop in Motion matches Shop by Category header, uses flex row with equal gaps, outline, shadow, and standardized prices', async ({ page }) => {
  await page.route('**/api/storefront/home', route => route.fulfill({
    json: { categories, featured: [], latest: [], giftable: [], collections: [], categoryRows: [], offers: [], videoProducts },
  }));
  await page.route('**/api/storefront/navigation', route => route.fulfill({ json: { categories: [] } }));

  for (const viewport of [{ width: 1280, height: 900 }, { width: 375, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('#motion-title')).toBeVisible();

    const alignment = await page.evaluate(() => {
      const catHeading = document.querySelector('#categories-title')!.getBoundingClientRect();
      const motHeading = document.querySelector('#motion-title')!.getBoundingClientRect();
      const catCta = document.querySelector('.store-categories .store-home-cta')!.getBoundingClientRect();
      const motCta = document.querySelector('.store-motion .store-home-cta')!.getBoundingClientRect();
      const catTitleStyle = getComputedStyle(document.querySelector('#categories-title')!);
      const motTitleStyle = getComputedStyle(document.querySelector('#motion-title')!);
      const motCtaStyle = getComputedStyle(document.querySelector('.store-motion .store-home-cta')!);
      const grid = document.querySelector('.store-motion .store-product-grid')!;
      const gridStyle = getComputedStyle(grid);
      const cards = [...grid.querySelectorAll('.store-motion-card')];
      const cardRects = cards.map(c => c.getBoundingClientRect());
      const firstCardStyle = getComputedStyle(cards[0]);
      const priceStyle = getComputedStyle(cards[0].querySelector('.store-price')!);
      const delStyle = getComputedStyle(cards[0].querySelector('.store-price del')!);
      return {
        leftDiff: Math.abs(catHeading.left - motHeading.left),
        rightDiff: Math.abs(catCta.right - motCta.right),
        titleFontSizeMatch: catTitleStyle.fontSize === motTitleStyle.fontSize,
        motCtaBg: motCtaStyle.backgroundColor,
        gridDisplay: gridStyle.display,
        gap1: Math.round(cardRects[1].left - cardRects[0].right),
        gap2: Math.round(cardRects[2].left - cardRects[1].right),
        cardHeight1: Math.round(cardRects[0].height),
        cardHeight2: Math.round(cardRects[1].height),
        cardBorder: firstCardStyle.borderTopWidth,
        cardShadow: firstCardStyle.boxShadow,
        priceColor: priceStyle.color,
        delColor: delStyle.color,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });

    expect(alignment.leftDiff).toBeLessThanOrEqual(1);
    expect(alignment.rightDiff).toBeLessThanOrEqual(1);
    expect(alignment.titleFontSizeMatch).toBe(true);
    expect(alignment.motCtaBg).toBe('rgb(43, 40, 38)');
    expect(alignment.gridDisplay).toBe('flex');
    expect(alignment.gap1).toBe(alignment.gap2);
    expect(alignment.cardHeight1).toBe(alignment.cardHeight2);
    expect(alignment.cardBorder).toBe('1px');
    expect(alignment.cardShadow).not.toBe('none');
    expect(alignment.priceColor).toBe('rgb(38, 83, 58)');
    expect(alignment.delColor).toBe('rgb(185, 28, 28)');
    expect(alignment.scrollWidth).toBeLessThanOrEqual(viewport.width);
  }
});
