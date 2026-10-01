import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import { join } from "path";

const baseUrl = "http://localhost:3000";
const outDir = join(process.cwd(), "screenshots", "spec-fixes");

async function run() {
  await mkdir(outDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log("📸 Capturing Hero screenshots...");

  // Desktop 1440x900
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000); // Wait for GSAP animations
  await page.screenshot({ path: join(outDir, "hero-desktop-1440x900.png"), fullPage: false });
  console.log("✓ hero-desktop-1440x900.png");

  // Mobile 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: join(outDir, "hero-mobile-390x844.png"), fullPage: false });
  console.log("✓ hero-mobile-390x844.png");

  // Desktop reduced-motion
  await context.close();
  const rmContext = await browser.newContext({
    reducedMotion: "reduce",
  });
  const rmPage = await rmContext.newPage();
  await rmPage.setViewportSize({ width: 1440, height: 900 });
  await rmPage.goto(baseUrl, { waitUntil: "networkidle" });
  await rmPage.waitForTimeout(500);
  await rmPage.screenshot({ path: join(outDir, "hero-desktop-reduced-motion.png"), fullPage: false });
  console.log("✓ hero-desktop-reduced-motion.png");

  await rmContext.close();

  console.log("\n📸 Capturing Gallery + Footer sections...");
  const page2 = await browser.newPage();
  await page2.setViewportSize({ width: 1440, height: 900 });
  await page2.goto(baseUrl, { waitUntil: "networkidle" });

  // Scroll to engineering section (has gallery in project detail — approximating with first grid)
  await page2.locator("#engineering").scrollIntoViewIfNeeded();
  await page2.waitForTimeout(1500);
  await page2.screenshot({ path: join(outDir, "engineering-section-desktop.png"), fullPage: false });
  console.log("✓ engineering-section-desktop.png");

  // Scroll to footer
  await page2.locator("footer").scrollIntoViewIfNeeded();
  await page2.waitForTimeout(1500);
  await page2.screenshot({ path: join(outDir, "footer-desktop.png"), fullPage: false });
  console.log("✓ footer-desktop.png");

  await page2.close();

  // Mobile footer
  const page3 = await browser.newPage();
  await page3.setViewportSize({ width: 390, height: 844 });
  await page3.goto(baseUrl, { waitUntil: "networkidle" });
  await page3.locator("footer").scrollIntoViewIfNeeded();
  await page3.waitForTimeout(1500);
  await page3.screenshot({ path: join(outDir, "footer-mobile-390x844.png"), fullPage: false });
  console.log("✓ footer-mobile-390x844.png");

  await page3.close();

  await browser.close();

  console.log(`\n✅ Screenshots saved to ${outDir}`);
  console.log("\nVerify:");
  console.log("1. Hero name fits viewport, reads as massive (not overflowing)");
  console.log("2. Gallery badges pulse visibly (check animation in browser, static in screenshot)");
  console.log("3. Footer headline characters stagger-reveal (check animation in browser)");
  console.log("4. Reduced-motion: Hero static, no transforms");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
