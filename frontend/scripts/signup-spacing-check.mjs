import { chromium } from '@playwright/test';

const viewports = [[360, 640], [360, 800], [375, 667], [390, 844], [412, 915], [1280, 720]];
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 360, height: 640 } });

try {
  await page.goto(`${process.env.SIGNUP_TEST_URL ?? 'http://localhost:5007'}/signup`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const splash = document.querySelector('#initial-splash');
    return !splash || getComputedStyle(splash).display === 'none';
  }, null, { timeout: 12000 });

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    const result = await page.evaluate(() => {
      const box = (selector) => document.querySelector(selector).getBoundingClientRect();
      const names = ['name', 'email', 'password', 'confirm'];
      const inputs = names.map(name => box(`#${name}`));
      const labels = names.map(name => box(`label[for="${name}"]`));
      const button = box('.signup-form button[type="submit"]');
      const divider = box('.signup-login-row');
      const signIn = box('.signup-login-row a');
      const card = box('.signup-card');
      const section = box('.auth-shell-signup section');
      const round = value => Math.round(value * 100) / 100;
      return {
        fieldGaps: [labels[1].top - inputs[0].bottom, labels[2].top - inputs[1].bottom,
          labels[3].top - inputs[2].bottom].map(round),
        labelGaps: labels.map((label, index) => round(inputs[index].top - label.bottom)),
        inputHeights: inputs.map(input => round(input.height)),
        confirmToButton: round(button.top - inputs[3].bottom),
        buttonToDivider: round(divider.top - button.bottom),
        buttonToSignIn: round(signIn.top - button.bottom),
        buttonHeight: round(button.height),
        topSpace: round(card.top - section.top),
        bottomSpace: round(section.bottom - card.bottom),
        horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
        cardClippedAtTop: card.top < 0,
      };
    });

    const same = (values, target) => values.every(value => Math.abs(value - target) <= 1);
    if (!same(result.fieldGaps, 14) || !same(result.labelGaps, 6) ||
      !same(result.inputHeights, 44) || result.buttonHeight !== 44 ||
      Math.abs(result.confirmToButton - 20) > 1 || Math.abs(result.buttonToDivider - 20) > 1 ||
      Math.abs(result.topSpace - result.bottomSpace) > 2 || result.horizontalOverflow || result.cardClippedAtTop) {
      throw new Error(`${width}x${height}: ${JSON.stringify(result)}`);
    }
    await page.locator('.signup-login-row').scrollIntoViewIfNeeded();
    const footerVisible = await page.locator('.signup-login-row').evaluate(element => {
      const rect = element.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight;
    });
    if (!footerVisible) throw new Error(`${width}x${height}: Sign in footer cannot be scrolled into view`);
    await page.evaluate(() => scrollTo(0, 0));
    console.log(`${width}x${height} ${JSON.stringify(result)}`);
  }
} finally {
  await page.close();
  await browser.close();
}
