import { chromium } from "playwright";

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

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3100", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1800);
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: "screenshots/navbar/desktop-open-prod.png" });
await browser.close();
console.log("prod shot done");
