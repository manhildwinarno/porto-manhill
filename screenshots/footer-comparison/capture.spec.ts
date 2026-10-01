import { chromium } from 'playwright';

const base = 'http://localhost:3000';
const out = 'screenshots/footer-comparison';

(async () => {
  const browser = await chromium.launch();

  // Desktop 1440x900 — element screenshot of full footer
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(base, { waitUntil: 'networkidle' });
  const footer = d.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  await d.waitForTimeout(3000);
  await footer.screenshot({ path: `${out}/footer-desktop-1440x900.png` });

  // Mobile 390x844
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(base, { waitUntil: 'networkidle' });
  const footerM = m.locator('footer').first();
  await footerM.scrollIntoViewIfNeeded();
  await m.waitForTimeout(3000);
  await footerM.screenshot({ path: `${out}/footer-mobile-390x844.png` });

  await browser.close();
  console.log('Footer screenshots captured.');
})();