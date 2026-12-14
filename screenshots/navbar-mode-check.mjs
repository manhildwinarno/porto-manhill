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

const OUT = "screenshots/navbar-modes";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];
const stageTransform = (page) =>
  page.evaluate(() => getComputedStyle(document.getElementById("page-stage")).transform);

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

// 1) Hero top -> FOLD mode
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1400);
console.log("hero-top stage transform:", (await stageTransform(page)).slice(0, 40));
await page.screenshot({ path: `${OUT}/fold-hero-open.png` });
// Scroll lock: wheel while open must not move the page
await page.mouse.wheel(0, 900);
await page.waitForTimeout(700);
console.log("scrollY at hero while open after wheel (expect ~0):", await page.evaluate(() => Math.round(window.scrollY)));
// Hover CONTACT in fold mode (contrast over lime sheet + gradient)
await page.getByRole("link", { name: /^CONTACT$/ }).hover();
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/fold-hero-hover-contact.png` });
await page.keyboard.press("Escape");
await page.waitForTimeout(1200);
console.log("after Escape stage:", await stageTransform(page));
// Unlock check: wheel scrolls again
await page.mouse.wheel(0, 600);
await page.waitForTimeout(900);
console.log("scrollY after close + wheel (expect >100):", await page.evaluate(() => Math.round(window.scrollY)));

// 2) Scrolled to Work -> CURTAIN mode (wheel there: scrollIntoView fights Lenis)
for (let i = 0; i < 12; i++) {
  const y = await page.evaluate(() => Math.round(window.scrollY));
  if (y > 1400) break;
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(650);
}
await page.waitForTimeout(600);
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(260);
await page.screenshot({ path: `${OUT}/curtain-mid.png` });
await page.waitForTimeout(1300);
console.log("scrolled stage transform (expect none):", await stageTransform(page));
await page.screenshot({ path: `${OUT}/curtain-open.png` });
const yBefore = await page.evaluate(() => Math.round(window.scrollY));
await page.mouse.wheel(0, 900);
await page.waitForTimeout(700);
const yAfter = await page.evaluate(() => Math.round(window.scrollY));
console.log("curtain scroll lock delta (expect ~0):", yAfter - yBefore);
await page.keyboard.press("Escape");
await page.waitForTimeout(1200);
await page.close();

// 3) Project page -> CURTAIN mode
const proj = await browser.newPage({ viewport: { width: 1440, height: 900 } });
proj.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await proj.goto("http://localhost:3000/project/sassy", { waitUntil: "domcontentloaded" });
await proj.waitForTimeout(2000);
await proj.getByRole("button", { name: "Open menu" }).click();
await proj.waitForTimeout(1400);
console.log("project page stage transform (expect none):", await stageTransform(proj));
await proj.screenshot({ path: `${OUT}/curtain-project.png` });
await proj.close();

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length) process.exit(1);
