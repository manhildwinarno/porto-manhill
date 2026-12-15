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

const OUT = "screenshots/work-redesign";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];
const broken = [];

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
page.on("response", (r) => {
  if (r.status() >= 400 && r.url().includes("cloudinary")) broken.push(r.url());
});
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2200);

// Scroll to work via wheel (scrollIntoView fights Lenis)
for (let i = 0; i < 14; i++) {
  const near = await page.evaluate(() => {
    const s = document.querySelector("#work");
    if (!s) return false;
    const r = s.getBoundingClientRect();
    return r.top < window.innerHeight * 0.4 && r.bottom > 0;
  });
  if (near) break;
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(550);
}
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/desktop-work.png` });
const rowCount = await page.locator(".work-row").count();
console.log("work rows (All):", rowCount);

// Hover SESAMA row -> sticky preview updates
await page.getByRole("link", { name: /SESAMA/ }).hover();
await page.waitForTimeout(700);
const previewTitle = await page.evaluate(() =>
  document.querySelector("aside .text-2xl.font-bold")?.textContent?.trim(),
);
console.log("preview title after SESAMA hover:", previewTitle);
await page.screenshot({ path: `${OUT}/desktop-work-hover.png` });

// Filter Visual -> 3 rows
await page.getByRole("button", { name: "Visual", exact: true }).click();
await page.waitForTimeout(600);
console.log("work rows (Visual):", await page.locator(".work-row").count());
await page.screenshot({ path: `${OUT}/desktop-work-visual.png` });
await page.close();

// Detail: SASSY hero contain + gallery + lightbox
const detail = await browser.newPage({ viewport: { width: 1440, height: 900 } });
detail.on("console", (m) => m.type() === "error" && errors.push(m.text()));
detail.on("response", (r) => {
  if (r.status() >= 400 && r.url().includes("cloudinary")) broken.push(r.url());
});
await detail.goto("http://localhost:3000/project/sassy", { waitUntil: "domcontentloaded" });
await detail.waitForTimeout(2200);
await detail.screenshot({ path: `${OUT}/desktop-sassy-hero.png` });
await detail.evaluate(() => window.scrollBy({ top: 1400, behavior: "auto" }));
await detail.waitForTimeout(1200);
await detail.screenshot({ path: `${OUT}/desktop-sassy-gallery.png` });
await detail.getByRole("button", { name: /Open image 1/ }).click();
await detail.waitForTimeout(600);
await detail.screenshot({ path: `${OUT}/desktop-sassy-lightbox.png` });
await detail.close();

// Mobile work rows with images
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
mobile.on("console", (m) => m.type() === "error" && errors.push(m.text()));
mobile.on("response", (r) => {
  if (r.status() >= 400 && r.url().includes("cloudinary")) broken.push(r.url());
});
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(2000);
for (let i = 0; i < 14; i++) {
  const near = await mobile.evaluate(() => {
    const s = document.querySelector("#work");
    if (!s) return false;
    const r = s.getBoundingClientRect();
    return r.top < window.innerHeight * 0.5 && r.bottom > 0;
  });
  if (near) break;
  await mobile.mouse.wheel(0, 800);
  await mobile.waitForTimeout(550);
}
await mobile.waitForTimeout(900);
await mobile.screenshot({ path: `${OUT}/mobile-work.png` });
console.log("mobile overflow px:", await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await mobile.close();

await browser.close();
console.log("broken cloudinary:", broken.length, broken.slice(0, 3));
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length || broken.length) process.exit(1);
