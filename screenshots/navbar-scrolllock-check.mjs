import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

async function launch() {
  try {
    return await chromium.launch();
  } catch {
    const { readdir } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const root = join(process.env.LOCALAPPDATA ?? "", "ms-playwright");
    const dirs = await readdir(root);
    const d = dirs.filter((x) => /^chromium-\d+$/.test(x)).sort().pop();
    if (!d) throw new Error("no chromium");
    return chromium.launch({ executablePath: join(root, d, "chrome-win64", "chrome.exe") });
  }
}

const OUT = "screenshots/navbar-fold";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

// At hero (scroll 0): open, then try hard to scroll
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1400);
const heroShotY = await page.evaluate(() => window.scrollY);
await page.mouse.move(720, 450);
for (let i = 0; i < 3; i++) {
  await page.mouse.wheel(0, 2400);
  await page.waitForTimeout(500);
}
await page.keyboard.press("PageDown");
await page.waitForTimeout(600);
const lockedY = await page.evaluate(() => window.scrollY);
console.log(`hero: scrollY before=${heroShotY} after wheel/PageDown=${lockedY} (must be equal)`);
await page.screenshot({ path: `${OUT}/scrolllock-hero-open.png` });

// Close, scrolling must work again
await page.keyboard.press("Escape");
await page.waitForTimeout(1400);
await page.mouse.wheel(0, 1800);
await page.waitForTimeout(1200);
const unlockedY = await page.evaluate(() => window.scrollY);
console.log(`after close wheel scrollY=${unlockedY} (must be > 400)`);

// Mid-page (manifesto/experience area): open again, wheel must not move
await page.evaluate(() => document.querySelector("#about-experience")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1000);
await page.evaluate(() => window.scrollBy({ top: 600, behavior: "auto" }));
await page.waitForTimeout(900);
const midBefore = await page.evaluate(() => window.scrollY);
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1400);
await page.mouse.wheel(0, -3000);
await page.waitForTimeout(600);
await page.mouse.wheel(0, 3000);
await page.waitForTimeout(600);
const midLocked = await page.evaluate(() => window.scrollY);
console.log(`mid-page: before=${midBefore} locked=${midLocked} (must match ±2)`);
await page.screenshot({ path: `${OUT}/scrolllock-midpage-open.png` });
await page.keyboard.press("Escape");
await page.waitForTimeout(1200);

console.log("console errors:", errors.length);
await browser.close();
