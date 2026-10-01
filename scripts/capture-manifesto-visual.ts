import { chromium } from "playwright";

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 800));
  await page.waitForTimeout(1200);
  
  // Check manifesto is visible
  const manifestoVisible = await page.evaluate(() => {
    const section = document.querySelector('[aria-label="Manifesto statement"]');
    if (!section) return false;
    const rect = section.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });

  if (!manifestoVisible) {
    throw new Error("Manifesto section not in viewport");
  }

  // Check italic words are present
  const italicCount = await page.evaluate(() => {
    const ems = document.querySelectorAll('[aria-label="Manifesto statement"] em.italic');
    return ems.length;
  });

  if (italicCount !== 7) {
    throw new Error(`Expected 7 italic words, found ${italicCount}`);
  }

  // Check no color styling on italic (should be same white as rest)
  const italicColorOk = await page.evaluate(() => {
    const em = document.querySelector('[aria-label="Manifesto statement"] em.italic');
    const span = document.querySelector('[aria-label="Manifesto statement"] span');
    if (!em || !span) return false;
    const emColor = window.getComputedStyle(em).color;
    const spanColor = window.getComputedStyle(span).color;
    return emColor === spanColor;
  });

  if (!italicColorOk) {
    throw new Error("Italic words have different color (should match regular text)");
  }

  await browser.close();
  console.log("PASS: Manifesto visual check — 7 italic keywords, same color, visible in viewport.");
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
