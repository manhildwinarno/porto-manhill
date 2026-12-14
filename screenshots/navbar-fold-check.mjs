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

const stageInfo = (page) =>
  page.evaluate(() => {
    const s = document.getElementById("page-stage");
    if (!s) return null;
    const cs = getComputedStyle(s);
    const r = s.getBoundingClientRect();
    return { transform: cs.transform, top: Math.round(r.top), radius: cs.borderRadius, overflow: cs.overflow };
  });

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

// Mid-fold
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(320);
console.log("mid-fold stage:", JSON.stringify(await stageInfo(page)));
await page.screenshot({ path: `${OUT}/desktop-midfold.png` });
await page.waitForTimeout(1200);
console.log("open stage:", JSON.stringify(await stageInfo(page)));
await page.screenshot({ path: `${OUT}/desktop-open.png` });

// Hover dimming: sibling rows at 0.3, hovered at 1 (after intro cleanup)
await page.getByRole("link", { name: /^EXPERIENCE$/ }).hover();
await page.waitForTimeout(600);
const rowOps = await page.evaluate(() =>
  [...document.querySelectorAll(".nav-row")].map((r) => getComputedStyle(r).opacity),
);
console.log("row opacities on EXPERIENCE hover:", rowOps.join(", "));
await page.screenshot({ path: `${OUT}/desktop-hover-experience.png` });

// Escape: stage cleared
await page.keyboard.press("Escape");
await page.waitForTimeout(1300);
console.log("after Escape stage:", JSON.stringify(await stageInfo(page)));

// Experience sticky still works after a fold cycle: scroll mid-pin, open+close, scroll more, card must move
await page.evaluate(() => document.querySelector("#about-experience")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(900);
await page.evaluate(() => window.scrollBy({ top: 700, behavior: "auto" }));
await page.waitForTimeout(900);
const before = await page.evaluate(() => Math.round(document.querySelector(".exp-card")?.getBoundingClientRect().left ?? -1));
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1300);
await page.keyboard.press("Escape");
await page.waitForTimeout(1300);
await page.evaluate(() => window.scrollBy({ top: 500, behavior: "auto" }));
await page.waitForTimeout(900);
const after = await page.evaluate(() => Math.round(document.querySelector(".exp-card")?.getBoundingClientRect().left ?? -1));
console.log("experience card left before/after fold cycle + scroll:", before, "->", after, "(must decrease)");
await page.close();

// Reduced motion pose: dropped but no tilt/scale
const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
reduced.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await reduced.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await reduced.waitForTimeout(1800);
await reduced.getByRole("button", { name: "Open menu" }).click();
await reduced.waitForTimeout(600);
console.log("reduced stage:", JSON.stringify(await stageInfo(reduced)));
await reduced.screenshot({ path: `${OUT}/reduced-open.png` });
await reduced.close();

// Mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
mobile.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(1800);
await mobile.getByRole("button", { name: "Open menu" }).click();
await mobile.waitForTimeout(1300);
console.log("mobile stage:", JSON.stringify(await stageInfo(mobile)));
await mobile.screenshot({ path: `${OUT}/mobile-open.png` });
await mobile.close();

await browser.close();
console.log("console errors:", errors.length);
if (errors.length) process.exit(1);
