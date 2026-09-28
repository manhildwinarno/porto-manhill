import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

mkdirSync("docs/screenshots", { recursive: true });

async function run() {
  const browser = await chromium.launch();

  // Desktop check
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:3001", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500); // allow GSAP load animation to settle

  await page.screenshot({ path: "docs/screenshots/hero-desktop.png", fullPage: false });

  // Open Navbar menu overlay
  await page.click('button[aria-label="Open menu"]');
  await page.waitForTimeout(700);
  await page.screenshot({ path: "docs/screenshots/navbar-open-desktop.png", fullPage: false });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  // Mobile check
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await mobile.goto("http://localhost:3001", { waitUntil: "networkidle" });
  await mobile.waitForTimeout(1500);
  await mobile.screenshot({ path: "docs/screenshots/hero-mobile.png", fullPage: false });

  // Mobile nav open
  await mobile.click('button[aria-label="Open menu"]');
  await mobile.waitForTimeout(700);
  await mobile.screenshot({ path: "docs/screenshots/navbar-open-mobile.png", fullPage: false });

  await browser.close();
  console.log("Screenshots captured successfully.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
