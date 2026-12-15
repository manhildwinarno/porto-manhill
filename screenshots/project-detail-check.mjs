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

const OUT = "screenshots/project-detail";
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
await page.waitForTimeout(2000);

// Scroll deep into Work, then click SASSY row -> must land at detail top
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
await page.waitForTimeout(700);
const yBefore = await page.evaluate(() => Math.round(window.scrollY));
await page.getByRole("link", { name: /SASSY/ }).click();
await page.waitForTimeout(600);
const yEarly = await page.evaluate(() => Math.round(window.scrollY));
await page.waitForTimeout(1600);
const ySettled = await page.evaluate(() => Math.round(window.scrollY));
console.log(`scroll bug check: before=${yBefore} early=${yEarly} settled=${ySettled} (expect settled ~0)`);
await page.screenshot({ path: `${OUT}/desktop-top.png` });

// Slideshow autoplay: counter advances within ~6s
const counter = () => page.evaluate(() => {
  const el = [...document.querySelectorAll("span")].find((s) => /^\d{2} \/ \d{2}$/.test(s.textContent?.trim() ?? ""));
  return el?.textContent?.trim() ?? null;
});
const c0 = await counter();
await page.waitForTimeout(5200);
const c1 = await counter();
console.log("slideshow counter:", c0, "->", c1, "(expect change)");

// Hover pauses autoplay
await page.mouse.move(720, 620);
await page.waitForTimeout(400);
const c2 = await counter();
await page.waitForTimeout(5200);
const c3 = await counter();
console.log("hover pause counter hold:", c2, "->", c3, "(expect same)");

// CTA pill heights
const ctaHeights = await page.evaluate(() =>
  [...document.querySelectorAll("a[target='_blank']")].map((a) => Math.round(a.getBoundingClientRect().height)),
);
console.log("external CTA heights (expect >=48):", ctaHeights.join(", "));

// Filmstrip click jumps slide
const thumbCount = await page.locator("button[aria-label^='Show image']").count();
console.log("filmstrip thumbs:", thumbCount);

await page.screenshot({ path: `${OUT}/desktop-slideshow.png` });

// Back to work returns to #work
await page.getByRole("link", { name: "Back to work" }).click();
await page.waitForTimeout(2200);
const backDiff = await page.evaluate(() => {
  const s = document.querySelector("#work");
  return s ? Math.round(Math.abs(s.getBoundingClientRect().top)) : null;
});
console.log("back-to-work #work top offset (expect <120):", backDiff);
await page.close();

// Reduced motion: no autoplay advance over 5.5s
const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
reduced.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await reduced.goto("http://localhost:3000/project/sassy", { waitUntil: "domcontentloaded" });
await reduced.waitForTimeout(2000);
const r0 = await reduced.evaluate(() =>
  [...document.querySelectorAll("span")].find((s) => /^\d{2} \/ \d{2}$/.test(s.textContent?.trim() ?? ""))?.textContent?.trim(),
);
await reduced.waitForTimeout(5500);
const r1 = await reduced.evaluate(() =>
  [...document.querySelectorAll("span")].find((s) => /^\d{2} \/ \d{2}$/.test(s.textContent?.trim() ?? ""))?.textContent?.trim(),
);
console.log("reduced counter hold:", r0, "->", r1, "(expect same)");

// Mobile detail
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
mobile.on("console", (m) => m.type() === "error" && errors.push(m.text()));
mobile.on("response", (r) => {
  if (r.status() >= 400 && r.url().includes("cloudinary")) broken.push(r.url());
});
await mobile.goto("http://localhost:3000/project/sassy", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(2000);
await mobile.screenshot({ path: `${OUT}/mobile-detail.png` });
console.log("mobile overflow px:", await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await mobile.close();

await browser.close();
console.log("broken cloudinary:", broken.length, broken.slice(0, 3));
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length || broken.length) process.exit(1);
