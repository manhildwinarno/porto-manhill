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

const OUT = "screenshots/content-text";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

await page.evaluate(() => document.querySelector("#about-education")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/desktop-education.png` });

await page.evaluate(() => document.querySelector("#contact")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/desktop-contact.png` });
const hrefs = await page.evaluate(() =>
  [...document.querySelectorAll("#contact a")].map((a) => a.getAttribute("href")).filter(Boolean),
);
console.log("contact hrefs:", [...new Set(hrefs)].join(" | "));
await page.close();

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
mobile.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(1800);
await mobile.evaluate(() => document.querySelector("#about-experience")?.scrollIntoView({ block: "start" }));
await mobile.waitForTimeout(700);
await mobile.screenshot({ path: `${OUT}/mobile-experience.png` });
await mobile.close();

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 6));
if (errors.length) process.exit(1);
