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

const OUT = "screenshots/color-orange";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);
await page.screenshot({ path: `${OUT}/hero.png` });
await page.evaluate(() => document.querySelector("#work")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1500);
await page.getByRole("link", { name: /SESAMA/ }).hover();
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/work-hover.png` });
await page.evaluate(() => document.querySelector(".kwf")?.scrollIntoView({ block: "center" }));
await page.waitForTimeout(1500);
await page.locator(".kwf").screenshot({ path: `${OUT}/footer-kiln.png` });
await browser.close();
console.log("color shots done");
