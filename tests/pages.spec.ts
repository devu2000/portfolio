import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { settle } from './settle';

const pages = [
  { path: '/', sideways: false },
  { path: '/making/sentinel', sideways: false },
  { path: '/leave-office', sideways: false },
  { path: '/wiring', sideways: true }, // drawn at one fixed width for now
  { path: '/cv', sideways: false },
  { path: '/404', sideways: false },
  { path: '/no/such/page', sideways: false, missing: true },
];

for (const p of pages) {
  test.describe(p.path, () => {
    test('loads cleanly, one h1, no axe violations', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
      page.on('console', (m) => {
        if (m.type() !== 'error') return;
        // the 404 page itself answers with status 404, and Chrome says so
        if (p.missing && /status of 404/.test(m.text())) return;
        errors.push('console: ' + m.text());
      });

      const res = await page.goto(p.path);
      expect(res?.status()).toBe(p.missing ? 404 : 200);
      await settle(page);

      expect(errors).toEqual([]);
      await expect(page.locator('h1')).toHaveCount(1);

      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target}`)).toEqual([]);
    });

    if (!p.sideways) {
      test('does not scroll sideways', async ({ page }) => {
        await page.goto(p.path);
        await settle(page);
        const { scroll, client } = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));
        expect(scroll).toBeLessThanOrEqual(client);
      });
    }
  });
}
