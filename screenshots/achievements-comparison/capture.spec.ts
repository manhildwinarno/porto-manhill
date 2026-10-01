import { chromium } from 'playwright';

const base = 'http://localhost:3000';
const out = 'screenshots/achievements-comparison';

(async () => {
  const browser = await chromium.launch();

  // Desktop 1440x900
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(base, { waitUntil: 'networkidle' });
  
  const el = await d.locator('#achievements').first();
  await el.scrollIntoViewIfNeeded();
  await d.waitForTimeout(3000);
  await d.screenshot({ path: `${out}/achievements-desktop-1440x900.png`, fullPage: false });

  // Mobile 390x844
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(base, { waitUntil: 'networkidle' });
  const elM = await m.locator('#achievements').first();
  await elM.scrollIntoViewIfNeeded();
  await m.waitForTimeout(3000);
  await m.screenshot({ path: `${out}/achievements-mobile-390x844.png`, fullPage: false });

  await browser.close();
  console.log('Achievements screenshots captured.');
})();
