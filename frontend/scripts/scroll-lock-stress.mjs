import { chromium } from '@playwright/test';

const baseURL = process.env.SCROLL_TEST_URL ?? 'http://localhost:5007';
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const results = [];

async function verify(page, label) {
  await page.waitForFunction(() => {
    const splash = document.querySelector('#initial-splash');
    const loader = document.querySelector('[data-navigation-loader]');
    return (!splash || getComputedStyle(splash).display === 'none') &&
      (!loader || getComputedStyle(loader).pointerEvents === 'none') &&
      !document.querySelector('.store-search-layer, .store-drawer.is-open, .shop-filter-layer.is-open, .offer-popup-backdrop, [role="dialog"][aria-modal="true"]:not([aria-hidden="true"])');
  }, null, { timeout: 12000 }).catch(async error => {
    console.error('Readiness failed', label, page.url(), await page.evaluate(() => ({
      splash: document.querySelector('#initial-splash')?.className,
      loader: document.querySelector('[data-navigation-loader]')?.className,
      dialogs: [...document.querySelectorAll('[role="dialog"]')].map(node => ({ name: node.getAttribute('aria-label'), className: node.className })),
    })));
    throw error;
  });
  await page.waitForTimeout(450);
  const state = await page.evaluate(() => {
    const html = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    const hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    const blocked = hit?.closest('#initial-splash, [data-navigation-loader], .store-search-layer, .store-drawer, .shop-filter-layer, .shop-sort-backdrop, .offer-popup-backdrop, .coupon-applied-backdrop, .store-added-modal');
    const before = scrollY;
    scrollBy(0, 400);
    return { htmlOverflow: html.overflow, bodyOverflow: body.overflow, bodyPosition: body.position,
      hit: hit?.tagName, blocked: Boolean(blocked), before, tall: document.documentElement.scrollHeight > innerHeight + 20 };
  });
  await page.waitForTimeout(80);
  const after = await page.evaluate(() => scrollY);
  const issues = [];
  if (state.htmlOverflow === 'hidden') issues.push('html overflow hidden');
  if (state.bodyOverflow === 'hidden') issues.push('body overflow hidden');
  if (state.bodyPosition === 'fixed') issues.push('body fixed');
  if (state.blocked || !state.hit) issues.push(`center blocked by ${state.hit}`);
  if (state.tall && after <= state.before && state.before < await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - 20)) issues.push('scrollY did not increase');
  results.push({ viewport: `${page.viewportSize().width}x${page.viewportSize().height}`, label, path: new URL(page.url()).pathname, pass: issues.length === 0, issues });
  if (issues.length) throw new Error(`${label}: ${issues.join(', ')}`);
  await page.evaluate(() => scrollTo(0, 0));
}

async function run(viewport) {
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(7000);
  const visit = async (path, label = path) => { await page.goto(`${baseURL}${path}`, { waitUntil: 'domcontentloaded' }); await verify(page, label); };
  try {
    await visit('/', 'Home');
    await visit('/shop', 'Shop');
    const product = await page.locator('a[href^="/products/"]').first().getAttribute('href');
    const category = await page.locator('a[href^="/categories/"]').first().getAttribute('href');
    await page.getByRole('button', { name: /Filters|Open filters/ }).first().click();
    await page.getByRole('button', { name: 'Close filters' }).click();
    if (product) { await page.locator(`a[href="${product}"]`).first().click(); await verify(page, 'Filter close → product'); }
    await visit('/shop', 'Shop return');
    await page.getByRole('button', { name: /Filters|Open filters/ }).first().click();
    if (category) { await page.goto(`${baseURL}${category}`, { waitUntil: 'domcontentloaded' }); await verify(page, 'Filter open → category'); }
    await page.getByRole('button', { name: 'Search products' }).click();
    await page.getByRole('textbox', { name: 'Search for products' }).fill('mirror');
    const searchResult = page.locator('.store-search-layer article a[href^="/products/"]').first();
    await searchResult.waitFor({ state: 'visible' });
    await searchResult.click();
    await page.waitForURL(/\/products\//);
    await verify(page, 'Search result');
    if (viewport.width < 768) {
      await page.getByRole('button', { name: 'Open navigation' }).click();
      await page.locator('#store-drawer nav a[href="/about"]').click();
      await verify(page, 'Mobile drawer → About');
      await visit('/shop', 'Shop for sort');
      await page.getByRole('button', { name: /^Sort products/ }).click();
      await page.getByRole('option', { name: 'Price: Low to high' }).click();
      await page.waitForURL(/sort=price-asc/);
      const sortedProduct = page.locator('.store-product-card a[href^="/products/"]').first();
      await sortedProduct.waitFor({ state: 'visible' });
      await sortedProduct.click();
      await page.waitForURL(/\/products\//);
      await verify(page, 'Sort sheet → product');
    }
    for (const path of ['/', '/shop', product, '/cart', '/wishlist', '/account/orders', '/about', '/faq'].filter(Boolean)) await visit(path, `Route ${path}`);
    for (let i = 0; i < 4; i++) { await page.goBack({ waitUntil: 'domcontentloaded' }); await verify(page, `Back ${i + 1}`); }
    for (let i = 0; i < 4; i++) { await page.goForward({ waitUntil: 'domcontentloaded' }); await verify(page, `Forward ${i + 1}`); }
    await visit('/', 'Home for offer');
    await page.waitForTimeout(26000);
    const offer = page.locator('.offer-popup-backdrop');
    if (await offer.count()) {
      await page.goto(`${baseURL}/about`, { waitUntil: 'domcontentloaded' });
      await verify(page, 'Offer popup → About');
    } else results.push({ viewport: `${viewport.width}x${viewport.height}`, label: 'Offer popup', path: '/', pass: null, issues: ['No eligible live popup offer was served'] });
  } finally { await page.close(); }
}

try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) await run(viewport);
} catch (error) { console.error(error); process.exitCode = 1; }
finally {
  await browser.close();
  console.log(JSON.stringify({ passed: results.filter(item => item.pass).length, failed: results.filter(item => item.pass === false).length,
    skipped: results.filter(item => item.pass === null).length, results }, null, 2));
}
