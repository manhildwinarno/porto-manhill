import { chromium } from 'playwright';

const base = 'http://localhost:3000';
const out = 'screenshots/audit';

(async () => {
  const browser = await chromium.launch();
  
  // Desktop captures at 1440x900
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(base, { waitUntil: 'networkidle' });
  
  // Hero
  await d.waitForTimeout(1500);
  await d.screenshot({ path: `${out}/01-hero-desktop.png`, fullPage: false });
  
  // Manifesto
  await d.evaluate(() => {
    const el = document.querySelector('[aria-label="Manifesto"]');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await d.waitForTimeout(800);
  await d.screenshot({ path: `${out}/02-manifesto-desktop.png`, fullPage: false });
  
  // Skills marquee + Featured
  await d.evaluate(() => document.getElementById('wow')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await d.waitForTimeout(1000);
  await d.screenshot({ path: `${out}/03-wow-desktop.png`, fullPage: false });
  
  // Featured row (scroll down a bit)
  await d.evaluate(() => {
    const heading = Array.from(document.querySelectorAll('h2')).find(h => h.textContent?.includes('Featured work'));
    if (heading) heading.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await d.waitForTimeout(1000);
  await d.screenshot({ path: `${out}/04-featured-desktop.png`, fullPage: false });
  
  // WorkFilter tabs
  await d.evaluate(() => document.getElementById('work')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await d.waitForTimeout(800);
  await d.screenshot({ path: `${out}/05-workfilter-desktop.png`, fullPage: false });
  
  // Engineering section
  await d.evaluate(() => document.getElementById('engineering')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await d.waitForTimeout(1000);
  await d.screenshot({ path: `${out}/06-engineering-desktop.png`, fullPage: false });
  
  // Visual section
  await d.evaluate(() => document.getElementById('visual')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await d.waitForTimeout(1000);
  await d.screenshot({ path: `${out}/07-visual-desktop.png`, fullPage: false });
  
  // Physical section
  await d.evaluate(() => document.getElementById('physical')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await d.waitForTimeout(1000);
  await d.screenshot({ path: `${out}/08-physical-desktop.png`, fullPage: false });
  
  // About section
  await d.evaluate(() => document.getElementById('about')?.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await d.waitForTimeout(1000);
  await d.screenshot({ path: `${out}/09-about-desktop.png`, fullPage: false });
  
  // Achievements
  await d.evaluate(() => document.getElementById('achievements')?.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await d.waitForTimeout(1200);
  await d.screenshot({ path: `${out}/10-achievements-desktop.png`, fullPage: false });
  
  // Contact
  await d.evaluate(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await d.waitForTimeout(800);
  await d.screenshot({ path: `${out}/11-contact-desktop.png`, fullPage: false });
  
  // Footer
  await d.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await d.waitForTimeout(1000);
  await d.screenshot({ path: `${out}/12-footer-desktop.png`, fullPage: false });
  
  await d.close();
  
  // Mobile captures at 390x844
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(base, { waitUntil: 'networkidle' });
  
  await m.waitForTimeout(1500);
  await m.screenshot({ path: `${out}/01-hero-mobile.png`, fullPage: false });
  
  await m.evaluate(() => {
    const el = document.querySelector('[aria-label="Manifesto"]');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await m.waitForTimeout(800);
  await m.screenshot({ path: `${out}/02-manifesto-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('wow')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await m.waitForTimeout(1000);
  await m.screenshot({ path: `${out}/03-wow-mobile.png`, fullPage: false });
  
  await m.evaluate(() => {
    const heading = Array.from(document.querySelectorAll('h2')).find(h => h.textContent?.includes('Featured work'));
    if (heading) heading.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await m.waitForTimeout(1000);
  await m.screenshot({ path: `${out}/04-featured-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('work')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await m.waitForTimeout(800);
  await m.screenshot({ path: `${out}/05-workfilter-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('engineering')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await m.waitForTimeout(1000);
  await m.screenshot({ path: `${out}/06-engineering-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('visual')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await m.waitForTimeout(1000);
  await m.screenshot({ path: `${out}/07-visual-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('physical')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await m.waitForTimeout(1000);
  await m.screenshot({ path: `${out}/08-physical-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('about')?.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await m.waitForTimeout(1000);
  await m.screenshot({ path: `${out}/09-about-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('achievements')?.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await m.waitForTimeout(1200);
  await m.screenshot({ path: `${out}/10-achievements-mobile.png`, fullPage: false });
  
  await m.evaluate(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await m.waitForTimeout(800);
  await m.screenshot({ path: `${out}/11-contact-mobile.png`, fullPage: false });
  
  await m.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await m.waitForTimeout(1000);
  await m.screenshot({ path: `${out}/12-footer-mobile.png`, fullPage: false });
  
  await m.close();
  await browser.close();
  
  console.log('Audit screenshots captured.');
})();
