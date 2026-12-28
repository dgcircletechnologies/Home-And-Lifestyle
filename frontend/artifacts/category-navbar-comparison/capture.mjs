import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

const base = 'http://localhost:3100';
const out = path.resolve('artifacts/category-navbar-comparison');
const themes = {
  '01-espresso-charcoal': { bg: '#25221F', text: '#F4EFE6', active: '#D5BCA1', border: '#3A342E' },
  '02-warm-soft-beige': { bg: '#E5D6C4', text: '#25221F', active: '#8B5E3C', border: '#D5BCA1' },
  '03-caramel-cocoa': { bg: '#6B4A32', text: '#FAF6F1', active: '#E5D6C4', border: '#5A3B24' },
  '04-eucalyptus-sage': { bg: '#5E7157', text: '#FAF6F1', active: '#E5D6C4', border: '#4D5E47' },
};
const categories = ['Home Décor', 'Kitchen & Dining', 'Lighting', 'Bedroom', 'Planters', 'Gifting'].map((name, index) => ({
  id: `nav-${index}`, name, slug: `nav-${index}`, parentId: null, showInStorefrontNav: true,
  primaryImage: { url: index % 2 ? '/images/auth-interior.png' : '/images/home-hero-placeholder.png', altText: name },
  children: [{ id: `sub-${index}`, name: `${name} Picks`, slug: `sub-${index}`, parentId: `nav-${index}` }],
}));
const product = { id: 'vase', name: 'Terracotta Statement Vase', slug: 'terracotta-vase', description: 'A sculptural accent for the living room.', tags: ['Handcrafted', 'Giftable'], image: { url: '/images/auth-interior.png', altText: 'Styled room' }, primaryImage: { url: '/images/auth-interior.png', altText: 'Styled room' }, secondaryImage: { url: '/images/home-hero-placeholder.png', altText: 'Styled room' }, minPricePaise: 149900, maxPricePaise: 149900, compareAtPricePaise: 199900, variantCount: 1, available: true, categories: [{ name: 'Home Décor', slug: 'nav-0' }] };
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await page.route('**/api/storefront/navigation', route => route.fulfill({ json: { categories, directory: categories, collections: [] } }));
await page.route('**/api/auth/refresh', route => route.fulfill({ status: 401, json: { message: 'No active session' } }));
await page.route('**/api/storefront/home', route => route.fulfill({ json: { heroProducts: [product], categories, featured: [product], latest: [product], giftable: [product], collections: [], categoryRows: [], offers: [] } }));
await page.route('**/api/storefront/shop?*', route => route.fulfill({ json: { items: Array.from({ length: 12 }, (_, i) => ({ ...product, id: `vase-${i}`, name: `${product.name} ${i + 1}` })), total: 12, totalPages: 1, page: 1, pageSize: 20, filters: {}, highestPricePaise: 149900, onSale: true } }));
await fs.mkdir(out, { recursive: true });
const rgb = hex => `rgb(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
const details = [];
for (const route of ['/', '/shop', '/categories', '/products/terracotta-vase', '/cart', '/wishlist']) {
  await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  const strip = page.locator('.store-category-strip');
  await strip.waitFor({ state: 'visible', timeout: 15000 });
  await strip.locator('.store-category-strip-label').first().waitFor();
  for (const [name, theme] of Object.entries(themes)) {
    if (route !== '/' && route !== '/shop' && name !== '01-espresso-charcoal') continue;
    await strip.evaluate((el, t) => {
      el.style.setProperty('--cat-nav-bg', t.bg);
      el.style.setProperty('--cat-nav-text', t.text);
      el.style.setProperty('--cat-nav-active', t.active);
      el.style.setProperty('--cat-nav-border', t.border);
    }, theme);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(350);
    const top = await strip.evaluate(el => { const s = getComputedStyle(el); return { bg: s.backgroundColor, filter: s.backdropFilter, webkitFilter: s.webkitBackdropFilter, border: s.borderBottomColor, compact: el.classList.contains('is-compact') }; });
    if (top.bg !== rgb(theme.bg) || top.filter !== 'none' || top.webkitFilter && top.webkitFilter !== 'none' || top.compact) throw Error(`${route} ${name} top: ${JSON.stringify(top)}`);
    if (route === '/' && name === '01-espresso-charcoal') {
      await strip.locator('[data-category-nav]').first().hover();
      const menu = strip.locator('.store-nav-dropdown').first();
      await menu.waitFor({ state: 'visible' });
      const menuStyle = await menu.evaluate(el => { const s = getComputedStyle(el); return { bg: s.backgroundColor, filter: s.backdropFilter }; });
      if (menuStyle.bg !== 'rgb(255, 255, 255)' || menuStyle.filter !== 'none') throw Error(`Dropdown is not solid: ${JSON.stringify(menuStyle)}`);
      details.push({ route, dropdown: menuStyle });
      await page.mouse.move(0, 0);
      await menu.waitFor({ state: 'hidden' });
    }
    if (route === '/' && name === '01-espresso-charcoal') {
      const clearance = await page.evaluate(() => {
        const bar = document.querySelector('.store-category-strip').getBoundingClientRect();
        const copy = document.querySelector('.store-hero-carousel-copy').getBoundingClientRect();
        return { barBottom: bar.bottom, copyTop: copy.top };
      });
      if (clearance.copyTop < clearance.barBottom) throw Error(`Hero content clipped: ${JSON.stringify(clearance)}`);
      details.push({ route, heroClearance: clearance });
    }
    if (route === '/' || route === '/shop') await page.screenshot({ path: path.join(out, `${name}-${route === '/' ? 'home' : 'shop'}-top.png`) });
    await page.evaluate(() => scrollTo(0, 600));
    await page.waitForTimeout(350);
    await strip.evaluate(el => { if (!el.classList.contains('is-compact')) throw Error('Scroll did not contract Row 2'); });
    const scrolled = await strip.evaluate(el => { const s = getComputedStyle(el); return { bg: s.backgroundColor, filter: s.backdropFilter, webkitFilter: s.webkitBackdropFilter, border: s.borderBottomColor }; });
    if (scrolled.bg !== top.bg || scrolled.filter !== 'none' || scrolled.webkitFilter && scrolled.webkitFilter !== 'none' || scrolled.border !== rgb(theme.border)) throw Error(`${route} ${name} scroll: ${JSON.stringify(scrolled)}`);
    details.push({ route, theme: name, top, scrolled });
    if (route === '/' || route === '/shop') await page.screenshot({ path: path.join(out, `${name}-${route === '/' ? 'home' : 'shop'}-scrolled.png`) });
  }
}
await fs.writeFile(path.join(out, 'computed-styles.json'), JSON.stringify(details, null, 2) + '\n');
console.log(`Saved ${Object.keys(themes).length * 4} screenshots and ${details.length} computed-style records to ${out}`);
await browser.close();
