import { expect, test, type Page } from '@playwright/test';

const TEST_WHATSAPP_URL = 'https://wa.me/919876543210';

async function mockStoreApi(page: Page, whatsappUrl: string | null) {
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/store/config') {
      return route.fulfill({
        json: {
          storeName: 'Home & Lifestyle',
          supportEmail: 'hello@example.test',
          supportPhone: '+91 9876543210',
          publicAddress: null,
          businessHours: null,
          whatsappUrl,
          market: 'India',
          currency: 'INR',
          language: 'English',
          timezone: 'Asia/Kolkata',
          gifting: { giftMessagesAvailable: false, giftReceiptsAvailable: false, giftWrapFeePaise: 0 },
        },
      });
    }
    if (path === '/api/storefront/navigation') {
      return route.fulfill({ json: { categories: [], directory: [], collections: [] } });
    }
    if (path === '/api/storefront/home') {
      return route.fulfill({
        json: {
          heroSlides: [],
          heroProducts: [],
          videoProducts: [],
          categories: [],
          featured: [],
          latest: [],
          giftable: [],
          collections: [],
          categoryRows: [],
          offers: [],
        },
      });
    }
    if (path === '/api/storefront/shop') {
      return route.fulfill({
        json: {
          items: [],
          total: 0,
          page: 1,
          pageSize: 24,
          totalPages: 1,
          onSale: false,
          highestPricePaise: 0,
          filters: {},
        },
      });
    }
    if (path === '/api/storefront/offers' || path === '/api/social-links') {
      return route.fulfill({ json: [] });
    }
    if (path === '/api/auth/refresh') {
      return route.fulfill({ status: 401, json: { message: 'Unauthenticated' } });
    }
    return route.fulfill({ json: {} });
  });
}

test('hides floating WhatsApp button when whatsappUrl is null or empty', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await mockStoreApi(page, null);
  await page.goto('/');
  await page.waitForTimeout(400);
  await expect(page.getByTestId('floating-whatsapp-button')).toHaveCount(0);
});

for (const [width, height] of [[1280, 720], [390, 844]] as const) {
  test(`floating WhatsApp button styling, drag, click, resize, persistence, print, and admin rules at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await mockStoreApi(page, TEST_WHATSAPP_URL);

    await page.addInitScript(() => {
      (window as typeof window & { __openedUrls?: unknown[][] }).__openedUrls = [];
      window.open = ((...args: unknown[]) => {
        (window as typeof window & { __openedUrls?: unknown[][] }).__openedUrls!.push(args);
        return null;
      }) as typeof window.open;
    });

    await page.goto('/');
    const btn = page.getByTestId('floating-whatsapp-button');
    await expect(btn).toBeVisible();

    // Verify exact .btn-primary-gradient background, circular shape, z-40, and white SVG icon
    const styles = await btn.evaluate((el) => {
      const cs = getComputedStyle(el);
      const svg = el.querySelector('svg');
      return {
        position: cs.position,
        zIndex: cs.zIndex,
        borderRadius: cs.borderRadius,
        backgroundImage: cs.backgroundImage,
        svgFill: svg?.getAttribute('fill'),
        width: cs.width,
        height: cs.height,
      };
    });
    expect(styles.position).toBe('fixed');
    expect(styles.zIndex).toBe('40');
    expect(styles.backgroundImage).toContain('linear-gradient');
    expect(styles.backgroundImage).toContain('139, 94, 60');
    expect(styles.svgFill).toBe('#FFFFFF');
    expect(styles.width).toBe(width >= 768 ? '56px' : '48px');
    expect(styles.height).toBe(width >= 768 ? '56px' : '48px');

    const initialBox = await btn.boundingBox();
    expect(initialBox).not.toBeNull();
    expect(initialBox!.x + initialBox!.width).toBeGreaterThan(width - 40);
    expect(initialBox!.y + initialBox!.height).toBeGreaterThan(height - 40);

    // Drag from bottom-right toward mid-left
    const startX = initialBox!.x + initialBox!.width / 2;
    const startY = initialBox!.y + initialBox!.height / 2;
    const targetX = Math.round(width * 0.2);
    const targetY = Math.round(height * 0.35);

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(targetX, targetY, { steps: 10 });
    await page.mouse.up();

    // Dragging must NOT trigger window.open
    const openedAfterDrag = await page.evaluate(
      () => (window as typeof window & { __openedUrls?: unknown[][] }).__openedUrls?.length ?? 0,
    );
    expect(openedAfterDrag).toBe(0);

    // Clean click (0px drag) MUST open configured WhatsApp URL safely
    const clickBox = await btn.boundingBox();
    expect(clickBox).not.toBeNull();
    const clickX = clickBox!.x + clickBox!.width / 2;
    const clickY = clickBox!.y + clickBox!.height / 2;
    await page.mouse.move(clickX, clickY);
    await page.mouse.down();
    await page.mouse.up();

    // Move cursor away so hover scale/translate does not skew boundingBox comparison
    await page.mouse.move(10, 10);
    await page.waitForTimeout(200);
    const draggedBox = await btn.boundingBox();
    expect(draggedBox).not.toBeNull();
    expect(draggedBox!.x).toBeLessThan(initialBox!.x - 40);
    expect(draggedBox!.y).toBeLessThan(initialBox!.y - 40);
    expect(draggedBox!.x).toBeGreaterThanOrEqual(16);
    expect(draggedBox!.y).toBeGreaterThanOrEqual(72);

    const openedAfterClick = await page.evaluate(
      () => (window as typeof window & { __openedUrls?: unknown[][] }).__openedUrls ?? [],
    );
    expect(openedAfterClick.length).toBe(1);
    expect(openedAfterClick[0][0]).toBe(TEST_WHATSAPP_URL);
    expect(openedAfterClick[0][1]).toBe('_blank');
    expect(openedAfterClick[0][2]).toBe('noopener,noreferrer');

    // Reload and confirm dragged position persists
    await page.reload();
    await expect(btn).toBeVisible();
    const persistedBox = await btn.boundingBox();
    expect(persistedBox).not.toBeNull();
    expect(Math.abs(persistedBox!.x - draggedBox!.x)).toBeLessThanOrEqual(2);
    expect(Math.abs(persistedBox!.y - draggedBox!.y)).toBeLessThanOrEqual(2);

    // Resize viewport smaller and confirm button re-clamps strictly inside viewport
    const smallW = Math.max(320, Math.round(width * 0.6));
    const smallH = Math.max(480, Math.round(height * 0.6));
    await page.setViewportSize({ width: smallW, height: smallH });
    await page.waitForTimeout(150);
    const resizedBox = await btn.boundingBox();
    expect(resizedBox).not.toBeNull();
    expect(resizedBox!.x).toBeGreaterThanOrEqual(16);
    expect(resizedBox!.y).toBeGreaterThanOrEqual(72);
    expect(resizedBox!.x + resizedBox!.width).toBeLessThanOrEqual(smallW - 16);
    expect(resizedBox!.y + resizedBox!.height).toBeLessThanOrEqual(smallH - 16);

    // Restore viewport and check print media hides button
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ media: 'print' });
    const printDisplay = await btn.evaluate((el) => getComputedStyle(el).display);
    expect(printDisplay).toBe('none');
    await page.emulateMedia({ media: 'screen' });

    // Check /admin hides button
    await page.goto('/admin');
    await page.waitForTimeout(300);
    await expect(page.getByTestId('floating-whatsapp-button')).toHaveCount(0);
  });
}

test('mobile /shop floating WhatsApp button does not overlap Filter | Sort bottom bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockStoreApi(page, TEST_WHATSAPP_URL);
  await page.goto('/shop');

  const btn = page.getByTestId('floating-whatsapp-button');
  const bottomBar = page.locator('.shop-bottom-bar');
  await expect(btn).toBeVisible();
  await expect(bottomBar).toBeVisible();

  const btnBox = await btn.boundingBox();
  const barBox = await bottomBar.boundingBox();
  expect(btnBox).not.toBeNull();
  expect(barBox).not.toBeNull();
  expect(btnBox!.y + btnBox!.height).toBeLessThanOrEqual(barBox!.y);
});

test('renders via Social Links fallback and normalizes protocol-less wa.me URL', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/store/config') {
      return route.fulfill({
        json: {
          storeName: 'Home & Lifestyle',
          supportEmail: null,
          supportPhone: null,
          publicAddress: null,
          businessHours: null,
          whatsappUrl: null,
          market: 'India',
          currency: 'INR',
          language: 'English',
          timezone: 'Asia/Kolkata',
          gifting: { giftMessagesAvailable: false, giftReceiptsAvailable: false, giftWrapFeePaise: 0 },
        },
      });
    }
    if (path === '/api/social-links') {
      return route.fulfill({
        json: [{ id: 'wa-1', platform: 'whatsapp', url: 'wa.me/919876543210', sortOrder: 0 }],
      });
    }
    if (path === '/api/storefront/navigation') return route.fulfill({ json: { categories: [], directory: [], collections: [] } });
    if (path === '/api/storefront/home') return route.fulfill({ json: { heroSlides: [], heroProducts: [], videoProducts: [], categories: [], featured: [], latest: [], giftable: [], collections: [], categoryRows: [], offers: [] } });
    if (path === '/api/storefront/offers') return route.fulfill({ json: [] });
    if (path === '/api/auth/refresh') return route.fulfill({ status: 401, json: {} });
    return route.fulfill({ json: {} });
  });
  await page.addInitScript(() => {
    (window as typeof window & { __openedUrls?: unknown[][] }).__openedUrls = [];
    window.open = ((...args: unknown[]) => {
      (window as typeof window & { __openedUrls?: unknown[][] }).__openedUrls!.push(args);
      return null;
    }) as typeof window.open;
  });

  await page.goto('/');
  const btn = page.getByTestId('floating-whatsapp-button');
  await expect(btn).toBeVisible();

  const box = await btn.boundingBox();
  expect(box).not.toBeNull();
  const hitSelf = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    return Boolean(el && (el.getAttribute('data-testid') === 'floating-whatsapp-button' || el.closest('[data-testid="floating-whatsapp-button"]')));
  }, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 });
  expect(hitSelf).toBe(true);

  await btn.click();
  const opened = await page.evaluate(() => (window as typeof window & { __openedUrls?: unknown[][] }).__openedUrls ?? []);
  expect(opened.length).toBe(1);
  expect(opened[0][0]).toBe('https://wa.me/919876543210');
});
