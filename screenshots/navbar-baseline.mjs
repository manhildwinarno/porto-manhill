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

const OUT = "screenshots/navbar-before";
await mkdir(OUT, { recursive: true });
const browser = await launch();

// Desktop: open menu, hover WORK link (scatter)
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1800);
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/desktop-open.png` });
await page.getByRole("link", { name: /^WORK$/ }).hover();
await page.waitForTimeout(450);
await page.screenshot({ path: `${OUT}/desktop-hover-work.png` });
await page.close();

// Mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(1800);
await mobile.getByRole("button", { name: "Open menu" }).click();
await mobile.waitForTimeout(900);
await mobile.screenshot({ path: `${OUT}/mobile-open.png` });
await mobile.close();

await browser.close();
console.log("baseline done");
