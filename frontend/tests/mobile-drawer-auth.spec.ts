import { expect, test } from '@playwright/test';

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

const navigationData = {
  categories: [
    { id: 'c1', name: 'Home Décor', slug: 'home-decor', parentId: null, image: null },
    { id: 'c2', name: 'Kitchen', slug: 'kitchen', parentId: null, image: null },
  ],
  collections: [],
};

const customerUser = {
  id: 'u1',
  name: 'Priya Patel',
  email: 'priya@example.com',
  role: 'CUSTOMER',
  avatarUrl: null,
  emailVerifiedAt: '2026-01-01T00:00:00.000Z',
};

test.describe('Mobile storefront drawer', () => {
  const viewports = [{ width: 360, height: 740 }, { width: 375, height: 844 }];
  const prepare = async (page: import('@playwright/test').Page, signedIn: boolean) => {
    await page.route('**/api/store/config', route => route.fulfill({ json: storeConfig }));
    await page.route('**/api/storefront/navigation', route => route.fulfill({ json: navigationData }));
    await page.route('**/api/storefront/home', route => route.fulfill({ json: {
      categories: navigationData.categories, featured: [], latest: [], giftable: [], collections: [], offers: [],
    } }));
    await page.route('**/api/auth/refresh', route => route.fulfill(signedIn
      ? { status: 200, json: { user: customerUser, accessToken: 'test-token', expiresIn: 900 } }
      : { status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } }));
    await page.route('**/api/auth/me', route => route.fulfill(signedIn
      ? { status: 200, json: customerUser } : { status: 401, json: { message: 'Unauthorized' } }));
    await page.route('**/api/cart/**', route => route.fulfill({ json: {
      lines: [], subtotalPaise: 0, discountPaise: 0, totalPaise: 0, itemsCount: 0, canCheckout: false,
    } }));
    await page.route('**/api/cart', route => route.fulfill({ json: {
      lines: [], subtotalPaise: 0, discountPaise: 0, totalPaise: 0, itemsCount: 0, canCheckout: false,
    } }));
  };

  for (const viewport of viewports) {
    test(`guest drawer animates and pins Login and Register at ${viewport.width}px`, async ({ page }) => {
      await prepare(page, false);
      await page.setViewportSize(viewport);
      await page.goto('/');
      await expect(page.locator('.store-home-loading')).toHaveCount(0);
      const drawer = page.locator('#store-drawer');
      const backdrop = page.locator('.store-drawer-backdrop');
      await expect(drawer).toHaveCount(0);
      await page.getByRole('button', { name: 'Open navigation' }).click();
      await expect(drawer).toHaveClass(/is-open/);
      await expect(drawer).toHaveCSS('transition-duration', '0.3s');
      await expect(backdrop).toHaveCSS('transition-duration', '0.3s');
      await expect(backdrop).toHaveCSS('opacity', '1');
      await expect(backdrop).toHaveCSS('background-color', 'rgba(28, 31, 29, 0.3)');
      await expect(drawer).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
      await expect(drawer).toHaveCSS('background-color', 'rgba(255, 248, 239, 0.78)');
      await expect(drawer).toHaveCSS('backdrop-filter', 'blur(12px)');
      expect(await drawer.evaluate(element => element.getBoundingClientRect().width)).toBeCloseTo(Math.min(viewport.width * .84, 340), 0);
      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
      const search = drawer.getByRole('search').getByRole('searchbox', { name: 'Search products' });
      await expect(search).toHaveAttribute('placeholder', 'Search');
      await expect(drawer.getByRole('button', { name: 'Close menu' })).toHaveCSS('border-radius', '50%');
      const headerRow = await drawer.locator('.store-drawer-top').evaluate(element => {
        const searchBox = element.querySelector('.store-drawer-search')!.getBoundingClientRect();
        const close = element.querySelector('.store-drawer-close')!.getBoundingClientRect();
        return { searchMiddle: searchBox.top + searchBox.height / 2, closeMiddle: close.top + close.height / 2 };
      });
      expect(Math.abs(headerRow.searchMiddle - headerRow.closeMiddle)).toBeLessThanOrEqual(1);
      const auth = drawer.locator('.store-drawer-auth');
      await expect(auth.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
      await expect(auth.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register');
      const login = auth.getByRole('link', { name: 'Login' });
      const register = auth.getByRole('link', { name: 'Register' });
      await expect(login).toHaveCSS('border-radius', '9999px');
      await expect(register).toHaveCSS('border-radius', '9999px');
      await expect(login).toHaveCSS('background-color', 'rgb(53, 75, 61)');
      expect(await auth.evaluate(element => {
        const left = element.querySelector('a[href="/login"]')!.getBoundingClientRect();
        const right = element.querySelector('a[href="/register"]')!.getBoundingClientRect();
        return Math.abs(left.top - right.top) < 1 && left.right < right.left && left.height === 44 && right.height === 44;
      })).toBe(true);
      const placement = await drawer.evaluate(element => {
        const footer = element.querySelector('.store-drawer-auth')!.getBoundingClientRect();
        const nav = element.querySelector('.store-drawer-scroll')!.getBoundingClientRect();
        return { footerBottom: footer.bottom, drawerBottom: element.getBoundingClientRect().bottom, navBottom: nav.bottom, footerTop: footer.top };
      });
      expect(placement.footerBottom).toBeCloseTo(placement.drawerBottom, 0);
      expect(placement.navBottom).toBeLessThanOrEqual(placement.footerTop);
      await expect(drawer.locator('nav[aria-label="Mobile shop"]')).toBeVisible();
      await expect(drawer.locator('nav > a').first()).toHaveCSS('border-bottom-width', '0px');
      await expect(drawer.locator('nav > a').first()).toHaveCSS('font-size', '19px');
      await expect(drawer.locator('nav > a').first()).toHaveCSS('font-weight', '700');
      await drawer.getByRole('button', { name: 'Close menu' }).click();
      await expect(drawer).toHaveCount(0);
      await expect(backdrop).toHaveCount(0);
      await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    });

    test(`customer drawer shows Logout at ${viewport.width}px`, async ({ page }) => {
      await prepare(page, true);
      await page.route('**/api/auth/logout', route => route.fulfill({ status: 204, body: '' }));
      await page.setViewportSize(viewport);
      await page.goto('/');
      await expect(page.locator('.store-header-actions .store-account-button')).toBeVisible();
      await page.getByRole('button', { name: 'Open navigation' }).click();
      const drawer = page.locator('#store-drawer');
      await expect(drawer.getByRole('link', { name: 'Login' })).toHaveCount(0);
      await expect(drawer.getByRole('link', { name: 'Register' })).toHaveCount(0);
      await expect(drawer.getByRole('button', { name: 'Logout' })).toHaveCSS('border-radius', '9999px');
      await expect(drawer.locator('.store-drawer-auth-logout svg')).toBeVisible();
      await drawer.getByRole('button', { name: 'Logout' }).click();
      await expect(drawer).toHaveCount(0);
      await expect(page.locator('.store-header-actions .store-login')).toBeVisible();
    });
  }

  test('Escape, backdrop, and navigation close the mounted drawer', async ({ page }) => {
    await prepare(page, false);
    await page.setViewportSize({ width: 375, height: 844 });
    await page.goto('/');
    const drawer = page.locator('#store-drawer');
    const open = async () => { await page.getByRole('button', { name: 'Open navigation' }).click(); await expect(drawer).toHaveAttribute('aria-hidden', 'false'); };
    await open();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await open();
    await page.locator('.store-drawer-backdrop').click({ position: { x: 370, y: 400 } });
    await expect(drawer).toHaveCount(0);
    await open();
    await drawer.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/, { timeout: 15_000 });
    await expect(drawer).toHaveCount(0);
    await open();
    await drawer.getByRole('link', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/login$/, { timeout: 15_000 });
    await expect(drawer).toHaveCount(0);
  });

  test('drawer search submits on Enter and closes the drawer', async ({ page }) => {
    await prepare(page, false);
    await page.setViewportSize({ width: 375, height: 844 });
    await page.goto('/');
    await expect(page.locator('.store-home-loading')).toHaveCount(0);
    await page.getByRole('button', { name: 'Open navigation' }).click();
    const drawer = page.locator('#store-drawer');
    const search = drawer.getByRole('searchbox', { name: 'Search products' });
    await search.fill('  brass   wall  ');
    await expect(page).toHaveURL(/\/$/);
    await search.press('Enter');
    await expect(page).toHaveURL(/\/shop\?search=brass\+wall/);
    await expect(drawer).toHaveCount(0);
  });

  test('auth actions wait for session restoration', async ({ page }) => {
    await prepare(page, false);
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/auth/refresh', async route => {
      await pending;
      await route.fulfill({ status: 401, json: { error: { code: 'REFRESH_INVALID', message: 'No session.' } } });
    });
    await page.setViewportSize({ width: 375, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Open navigation' }).click();
    const auth = page.locator('#store-drawer .store-drawer-auth');
    await expect(auth.getByRole('status')).toHaveText('Restoring account…');
    await expect(auth.getByRole('link')).toHaveCount(0);
    await expect(auth.getByRole('button', { name: 'Logout' })).toHaveCount(0);
    release();
    await expect(auth.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(auth.getByRole('link', { name: 'Register' })).toBeVisible();
  });

  test('the whole panel stays painted during its close slide', async ({ page }) => {
    await prepare(page, false);
    await page.setViewportSize({ width: 375, height: 844 });
    await page.goto('/');
    await expect(page.locator('.store-home-loading')).toHaveCount(0);
    await page.getByRole('button', { name: 'Open navigation' }).click();
    const drawer = page.locator('#store-drawer');
    await expect(drawer).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
    expect(await drawer.evaluate(element => element.parentElement === document.body)).toBe(true);
    await drawer.getByRole('button', { name: 'Close menu' }).click();
    await expect(drawer).toHaveAttribute('aria-hidden', 'true');
    await page.waitForTimeout(100);
    const duringClose = await drawer.evaluate(element => {
      const style = getComputedStyle(element);
      const width = element.getBoundingClientRect().width;
      const offset = new DOMMatrixReadOnly(style.transform).m41;
      return {
        background: style.backgroundColor,
        opacity: style.opacity,
        border: style.borderRightWidth,
        transition: style.transitionProperty,
        offset,
        width,
        content: element.querySelector('.store-drawer-search') !== null && element.querySelector('.store-drawer-auth')?.textContent,
      };
    });
    expect(duringClose.background).toBe('rgba(255, 248, 239, 0.78)');
    expect(duringClose.opacity).toBe('1');
    expect(duringClose.border).toBe('1px');
    expect(duringClose.transition).toBe('transform');
    expect(duringClose.offset).toBeLessThan(0);
    expect(duringClose.offset).toBeGreaterThan(-duringClose.width);
    expect(duringClose.content).toContain('Login');
    await expect(drawer).toHaveCount(0);
  });
});
