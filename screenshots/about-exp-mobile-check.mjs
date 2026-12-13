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

const OUT = "screenshots/about-exp-fix";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];

async function grab(name, opts) {
  const page = await browser.newPage(opts);
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);
  const found = await page.evaluate(() => !!document.querySelector("#about-experience"));
  console.log(name, "section found:", found);
  await page.evaluate(() => document.querySelector("#about-experience")?.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(name, "horizontal overflow px:", overflow);
  await page.close();
}

await grab("mobile-after-fix", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await grab("reduced-after-fix", { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

await browser.close();
console.log("console errors:", errors.length);
