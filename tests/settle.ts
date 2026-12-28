import type { Page } from '@playwright/test';

/** Wait until the page has its fonts and the wall has strung itself up. */
export async function settle(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // wall.js re-strings 120 ms after the fonts arrive; give it a few frames on top
  await page.waitForTimeout(700);
}
