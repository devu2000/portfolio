// The move is faithful: each page looks like its file in design/reference.
import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { settle } from './settle';

const KIT = 'http://127.0.0.1:4323/reference/';
const pairs = [
  ['/', 'home.html'],
  ['/making/sentinel', 'sentinel.html'],
  ['/leave-office', 'leave-office.html'],
  ['/wiring', 'wiring.html'],
] as const;

async function shot(page: Page, url: string) {
  await page.goto(url);
  await settle(page);
  // wall.js only moves strings that are on screen. Off screen, a paper stops wherever its first
  // few frames left it, and that depends on timing. Walk the page so every string comes to rest.
  await page.evaluate(async () => {
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) {
      scrollTo(0, y);
      await pause(450);
    }
    scrollTo(0, 0);
    await pause(450);
  });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const png = PNG.sync.read(await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' }));
  return { height, png };
}

for (const [path, file] of pairs) {
  test(`${path} matches reference/${file}`, async ({ browser }, info) => {
    // a fresh context each, so wall.js's saved settings can't leak from one to the other
    const make = () => browser.newContext({ ...info.project.use, reducedMotion: 'reduce' });
    const kitContext = await make(), siteContext = await make();
    const kit = await shot(await kitContext.newPage(), KIT + file);
    const site = await shot(await siteContext.newPage(), path);
    await kitContext.close();
    await siteContext.close();

    expect(site.height, 'page height').toBe(kit.height);
    expect([site.png.width, site.png.height]).toEqual([kit.png.width, kit.png.height]);

    const { width, height } = kit.png;
    const diff = new PNG({ width, height });
    const changed = pixelmatch(kit.png.data, site.png.data, diff.data, width, height, { threshold: 0.1 });
    const share = changed / (width * height);
    if (share >= 0.01) {
      const out = info.outputPath('diff.png');
      fs.writeFileSync(out, PNG.sync.write(diff));
      fs.writeFileSync(info.outputPath('kit.png'), PNG.sync.write(kit.png));
      fs.writeFileSync(info.outputPath('site.png'), PNG.sync.write(site.png));
    }
    expect(share, `${(share * 100).toFixed(2)}% of pixels differ`).toBeLessThan(0.01);
  });
}
