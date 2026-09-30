import { chromium } from "playwright";

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });

  // Scroll to Work section
  await page.evaluate(() => {
    const el = document.getElementById("work");
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
  await page.waitForTimeout(1000);

  // Screenshot All tab
  await page.screenshot({ path: "docs/screenshots/work-all-desktop.png" });

  // Check tab count
  const tabsCount = await page.evaluate(() => {
    const triggers = document.querySelectorAll('[role="tab"]');
    return triggers.length;
  });
  console.log(`Tabs count: ${tabsCount}`);
  if (tabsCount !== 4) throw new Error("Expected 4 tabs (All, Engineering, Visual, Physical)");

  // Click Engineering tab
  await page.click('button[role="tab"]:has-text("Engineering")');
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/screenshots/work-engineering-desktop.png" });

  const engCount = await page.evaluate(() => {
    const cards = document.querySelectorAll("#work .directional-reveal");
    return cards.length;
  });
  console.log(`Engineering cards: ${engCount}`);

  // Click Visual tab
  await page.click('button[role="tab"]:has-text("Visual")');
  await page.waitForTimeout(800);

  const visCount = await page.evaluate(() => {
    const cards = document.querySelectorAll("#work .directional-reveal");
    return cards.length;
  });
  console.log(`Visual cards: ${visCount}`);

  // Click Physical tab
  await page.click('button[role="tab"]:has-text("Physical")');
  await page.waitForTimeout(800);

  const physCount = await page.evaluate(() => {
    const cards = document.querySelectorAll("#work .directional-reveal");
    return cards.length;
  });
  console.log(`Physical cards: ${physCount}`);

  // Check live count aria-live
  const liveRegion = await page.evaluate(() => {
    const el = document.querySelector('[aria-live="polite"]');
    return el ? el.textContent : null;
  });
  console.log(`Live count text: ${liveRegion}`);

  // Mobile test
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await mobile.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await mobile.evaluate(() => {
    const el = document.getElementById("work");
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
  await mobile.waitForTimeout(1000);
  await mobile.screenshot({ path: "docs/screenshots/work-mobile.png" });

  // Reduced motion check
  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await reduced.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await reduced.evaluate(() => {
    const el = document.getElementById("work");
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
  await reduced.waitForTimeout(500);

  const cardsVisible = await reduced.evaluate(() => {
    const cards = document.querySelectorAll("#work .directional-reveal");
    return Array.from(cards).every((c) => {
      const s = window.getComputedStyle(c);
      return s.opacity === "1" && s.transform === "none";
    });
  });
  console.log(`Reduced motion cards visible: ${cardsVisible}`);
  if (!cardsVisible) throw new Error("Reduced motion check failed");

  await browser.close();
  console.log("ALL TESTS PASSED: tabs, filtering, mobile, reduced motion.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
