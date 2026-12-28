import { defineConfig, devices } from '@playwright/test';

const SITE = 'http://127.0.0.1:4322';
const sizes = [
  [390, 844],
  [820, 1180],
  [1366, 768],
  [1440, 900],
] as const;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 2, // each worker is a browser; more runs a laptop out of memory
  forbidOnly: !!process.env['CI'],
  reporter: [['list']],
  use: {
    baseURL: SITE,
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    ...sizes.map(([width, height]) => ({
      name: `chromium-${width}`,
      testIgnore: /pins\.spec/,
      use: { ...devices['Desktop Chrome'], viewport: { width, height } },
    })),
    { name: 'firefox', testMatch: /pins\.spec/, use: { ...devices['Desktop Firefox'], viewport: { width: 1366, height: 768 } } },
    { name: 'webkit', testMatch: /pins\.spec/, use: { ...devices['Desktop Safari'], viewport: { width: 1366, height: 768 } } },
  ],
  webServer: [
    {
      command: 'npm run build && npm run preview',
      url: SITE,
      timeout: 300_000,
      reuseExistingServer: false,
      stdout: 'ignore',
    },
    {
      command: 'node tests/serve-kit.mjs',
      url: 'http://127.0.0.1:4323/reference/home.html',
      reuseExistingServer: false,
    },
  ],
});
