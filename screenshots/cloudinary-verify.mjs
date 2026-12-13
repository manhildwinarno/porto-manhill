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

const OUT = "screenshots/cloudinary-verify";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];
const broken = [];

function track(page, label) {
  page.on("console", (m) => m.type() === "error" && errors.push(`[${label}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${label}] ${String(e)}`));
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().includes("cloudinary")) broken.push(`[${label}] ${r.status()} ${r.url()}`);
  });
}

const imgCheck = (page) =>
  page.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")];
    const bad = imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src.slice(0, 110));
    const ok = imgs.filter((i) => i.complete && i.naturalWidth > 0).length;
    return { total: imgs.length, ok, bad };
  });

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
track(page, "home");
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
await page.evaluate(() => document.querySelector("#work")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1500);
console.log("home/work images:", JSON.stringify(await imgCheck(page)));
await page.screenshot({ path: `${OUT}/desktop-work.png` });

// Achievements fan + dialog
await page.evaluate(() => document.querySelector("#achievements")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1200);
await page.locator("#achievements").screenshot({ path: `${OUT}/desktop-achievements.png` });
const firstCard = page.getByRole("button", { name: /CCST/ });
await firstCard.click();
await page.waitForTimeout(400);
console.log("dialog after active-card click:", await page.getByRole("dialog").isVisible());
await page.screenshot({ path: `${OUT}/desktop-cert-dialog.png` });
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await page.close();

// Project detail SASSY (2 media) + PLC (video link)
const detail = await browser.newPage({ viewport: { width: 1440, height: 900 } });
track(detail, "sassy");
await detail.goto("http://localhost:3000/project/sassy", { waitUntil: "domcontentloaded" });
await detail.waitForTimeout(2200);
console.log("sassy images:", JSON.stringify(await imgCheck(detail)));
const sassyLinks = await detail.evaluate(() =>
  [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("http")),
);
console.log("sassy external links:", [...new Set(sassyLinks)].join(" | "));
await detail.screenshot({ path: `${OUT}/desktop-sassy.png` });
await detail.close();

const plc = await browser.newPage({ viewport: { width: 1440, height: 900 } });
track(plc, "plc");
await plc.goto("http://localhost:3000/project/plc-automation", { waitUntil: "domcontentloaded" });
await plc.waitForTimeout(2000);
const plcLinks = await plc.evaluate(() =>
  [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")).filter((h) => h && h.includes("youtube")),
);
console.log("plc youtube links:", [...new Set(plcLinks)].join(" | "));
await plc.close();

// Mobile work
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
track(mobile, "mobile");
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(2200);
await mobile.evaluate(() => document.querySelector("#work")?.scrollIntoView({ block: "start" }));
await mobile.waitForTimeout(1200);
console.log("mobile images:", JSON.stringify(await imgCheck(mobile)));
await mobile.screenshot({ path: `${OUT}/mobile-work.png` });
await mobile.close();

await browser.close();
console.log("broken cloudinary responses:", broken.length, broken.slice(0, 4));
console.log("console errors:", errors.length, errors.slice(0, 4));
if (errors.length || broken.length) process.exit(1);
