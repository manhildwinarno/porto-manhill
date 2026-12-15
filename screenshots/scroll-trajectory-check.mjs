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
page.on("console", (m) => console.log("PAGE:", m.text().slice(0, 220)));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);
console.log("reduced-motion in headless:", await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches));

// Deep-scroll with wheel like a user
for (let i = 0; i < 12; i++) {
  const y = await page.evaluate(() => Math.round(window.scrollY));
  if (y > 2500) break;
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(600);
}
await page.waitForTimeout(800);
console.log("before click scrollY:", await page.evaluate(() => Math.round(window.scrollY)));

await page.getByRole("link", { name: /SASSY/ }).click();
const samples = [];
for (let i = 0; i < 16; i++) {
  await page.waitForTimeout(150);
  samples.push(await page.evaluate(() => Math.round(window.scrollY)));
}
console.log("trajectory after click:", samples.join(" -> "));
console.log("url:", page.url());
await browser.close();
