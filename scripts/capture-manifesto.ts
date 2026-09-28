import { chromium } from "playwright";

async function run() {
  const browser = await chromium.launch();

  // Desktop
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:3001", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "docs/screenshots/manifesto-desktop.png" });

  // Mobile
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await mobile.goto("http://localhost:3001", { waitUntil: "networkidle" });
  await mobile.evaluate(() => window.scrollTo(0, 600));
  await mobile.waitForTimeout(1000);
  await mobile.screenshot({ path: "docs/screenshots/manifesto-mobile.png" });

  // Reduced motion check
  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await reduced.goto("http://localhost:3001", { waitUntil: "networkidle" });
  await reduced.evaluate(() => window.scrollTo(0, 700));
  await reduced.waitForTimeout(500);

  const wordsVisible = await reduced.evaluate(() => {
    const words = Array.from(document.querySelectorAll(".manifesto-word"));
    return words.every((w) => {
      const style = window.getComputedStyle(w);
      const rect = w.getBoundingClientRect();
      return style.opacity !== "0" && rect.width > 0 && rect.height > 0;
    });
  });

  if (!wordsVisible) {
    throw new Error("Reduced motion check failed: words are hidden or not visible");
  }

  await browser.close();
  console.log("PASS: Desktop, mobile screenshots, and reduced-motion static text verified.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
