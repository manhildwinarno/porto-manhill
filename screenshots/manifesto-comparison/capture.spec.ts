import { chromium } from 'playwright';

const base = 'http://localhost:3000';
const out = 'screenshots/manifesto-comparison';

(async () => {
  const browser = await chromium.launch();

  // Desktop 1440x900
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(base, { waitUntil: 'networkidle' });
  
  // Scroll to manifesto section
  await d.evaluate(() => {
    const el = document.querySelector('[aria-label="Manifesto statement"]');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await d.waitForTimeout(2000);
  await d.screenshot({ path: `${out}/manifesto-desktop-1440x900.png`, fullPage: false });

  // Mobile 390x844
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(base, { waitUntil: 'networkidle' });
  await m.evaluate(() => {
    const el = document.querySelector('[aria-label="Manifesto statement"]');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await m.waitForTimeout(2000);
  await m.screenshot({ path: `${out}/manifesto-mobile-390x844.png`, fullPage: false });

  await browser.close();
  console.log('Manifesto screenshots captured.');
})();
