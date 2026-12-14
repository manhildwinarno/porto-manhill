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

const OUT = "screenshots/navbar-zoom";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 900 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

// Curtain at scrolled position (wheel like a user)
for (let i = 0; i < 10; i++) {
  const y = await page.evaluate(() => Math.round(window.scrollY));
  if (y > 1400) break;
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(600);
}
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1600);
const headerTop = await page.evaluate(() => Math.round(document.querySelector("header").getBoundingClientRect().top));
console.log("curtain open: header top (expect 0):", headerTop);
await page.screenshot({ path: `${OUT}/curtain-1920.png` });
await page.keyboard.press("Escape");
await page.waitForTimeout(1200);

// Back to top -> fold mode, hover WORK (wave) then CONTACT
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "auto" }));
await page.waitForTimeout(1200);
await page.mouse.wheel(0, -3000);
await page.waitForTimeout(900);
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1400);
await page.getByRole("link", { name: /^WORK$/ }).hover();
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/fold-hover-work.png` });
await page.getByRole("link", { name: /^CONTACT$/ }).hover();
await page.waitForTimeout(450);
await page.screenshot({ path: `${OUT}/fold-hover-contact.png` });

await browser.close();
console.log("console errors:", errors.length);
if (errors.length) process.exit(1);
