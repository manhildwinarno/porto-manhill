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
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);
await page.evaluate(() => document.querySelector("#achievements")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1500);

const btn = page.getByRole("button", { name: /AWS re\/Start/ });
const rect = await btn.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + 24, y: r.top + r.height * 0.7, top: r.top };
});
const before = Math.round(rect.top);
await page.mouse.move(rect.x, rect.y);
await page.waitForTimeout(700);
const after = await btn.evaluate((el) => Math.round(el.getBoundingClientRect().top));
console.log("AWS card top before/after hover:", before, "->", after, "| lift px:", before - after);
await page.screenshot({ path: "screenshots/topo-exclusions/cert-hover-lift.png" });
await browser.close();
