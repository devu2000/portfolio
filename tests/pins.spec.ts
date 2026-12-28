// Firefox and Safari draw <use href="#pin"> against the base URL. With a <base> tag the pins vanish.
import { expect, test } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { settle } from './settle';

for (const path of ['/cv', '/making/sentinel']) {
  test(`pins are drawn on ${path}`, async ({ page }) => {
    await page.goto(path);
    await settle(page);
    expect(await page.locator('base').count()).toBe(0);

    const pin = page.locator('svg.pin:has(use)').first();
    await pin.scrollIntoViewIfNeeded();
    const box = await pin.boundingBox();
    expect(box).not.toBeNull();
    const clip = { x: box!.x, y: box!.y, width: Math.max(1, box!.width), height: Math.max(1, box!.height) };

    const shown = PNG.sync.read(await page.screenshot({ clip }));
    await pin.evaluate((el) => { (el as SVGElement).style.visibility = 'hidden'; });
    const hidden = PNG.sync.read(await page.screenshot({ clip }));

    const changed = pixelmatch(shown.data, hidden.data, null, shown.width, shown.height, { threshold: 0.1 });
    expect(changed, 'pixels the pin paints').toBeGreaterThan(100);
  });
}
