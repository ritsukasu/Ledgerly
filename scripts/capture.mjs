import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const baseUrl = process.env.LEDGERLY_URL ?? 'http://localhost:4173/';
const outDir = new URL('../docs/screenshots/', import.meta.url);

const shots = [
  { file: 'overview-dashboard.png', view: 'overview' },
  {
    file: 'transactions-ledger.png',
    view: 'transactions',
    prepare: async (page) => {
      await page.getByLabel('Filter by type').selectOption('expense');
      await page.getByLabel('Search transactions').fill('groceries');
    },
  },
  { file: 'subscription-radar.png', view: 'subscriptions' },
  { file: 'savings-goals.png', view: 'goals' },
  { file: 'mobile-view.png', view: 'overview', mobile: true },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

for (const shot of shots) {
  const context = await browser.newContext(
    shot.mobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  );
  const page = await context.newPage();
  await page.goto(`${baseUrl}#/${shot.view}`);
  await page.waitForLoadState('networkidle');
  await shot.prepare?.(page);
  await page.waitForTimeout(900);
  await page.screenshot({ path: new URL(shot.file, outDir).pathname });
  console.log(`✓ docs/screenshots/${shot.file}`);
  await context.close();
}

await browser.close();
