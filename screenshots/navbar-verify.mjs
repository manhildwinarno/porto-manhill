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

const OUT = "screenshots/navbar";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];

function watch(page) {
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
}

const diffTo = (id) => (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const top = el.getBoundingClientRect().top + window.scrollY;
    return Math.abs(window.scrollY - top);
  }, id);

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
watch(page);
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1800);

// Open + mid-fold screenshot
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(240);
await page.screenshot({ path: `${OUT}/desktop-midfold.png` });
await page.waitForTimeout(1300);
await page.screenshot({ path: `${OUT}/desktop-open.png` });

// Topo pause: canvas hash stable while open
const frozen = await page.evaluate(async () => {
  const c = document.querySelector("canvas");
  const h = () => c.toDataURL().length + c.toDataURL().slice(-64);
  const a = h();
  await new Promise((r) => setTimeout(r, 700));
  return a === h();
});
console.log("topo frozen while menu open:", frozen);

// Hover EXPERIENCE (preview flip), then ACHIEVEMENTS
await page.getByRole("link", { name: /^EXPERIENCE$/ }).hover();
await page.waitForTimeout(650);
await page.screenshot({ path: `${OUT}/desktop-hover-experience.png` });
await page.getByRole("link", { name: /^ACHIEVEMENTS$/ }).hover();
await page.waitForTimeout(650);
await page.screenshot({ path: `${OUT}/desktop-hover-achievements.png` });

// Focus trap: tab several times, focus must stay inside header
await page.keyboard.press("Tab");
let escaped = false;
for (let i = 0; i < 14; i++) {
  await page.keyboard.press("Tab");
  await page.waitForTimeout(60);
  escaped = await page.evaluate(() => {
    const a = document.activeElement;
    const header = document.querySelector("header");
    const overlay = header?.nextElementSibling;
    return !header?.contains(a) && !overlay?.contains(a);
  });
  if (escaped) break;
}
console.log("focus escaped header:", escaped);

// Escape closes, focus returns to hamburger, topo resumes (hash changes)
await page.keyboard.press("Escape");
await page.waitForTimeout(1500);
const focusBack = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
console.log("focus after Escape:", focusBack);
const resumed = await page.evaluate(async () => {
  const c = document.querySelector("canvas");
  const h = () => c.toDataURL().length + c.toDataURL().slice(-64);
  const a = h();
  await new Promise((r) => setTimeout(r, 900));
  return a !== h();
});
console.log("topo resumed after close:", resumed);

// Click EXPERIENCE in menu -> closes then scrolls to section
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1300);
await page.getByRole("link", { name: /^EXPERIENCE$/ }).click();
await page.waitForTimeout(2200);
console.log("diff to #about-experience after menu nav:", await diffTo("#about-experience")(page));
await page.screenshot({ path: `${OUT}/desktop-after-nav.png` });

// Work section + footer (topo alpha review)
await page.evaluate(() => document.querySelector("#work")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/desktop-work.png` });
await page.evaluate(() => document.querySelector(".kwf")?.scrollIntoView({ block: "center" }));
await page.waitForTimeout(1200);
await page.locator(".kwf").screenshot({ path: `${OUT}/desktop-footer-topo.png` });
await page.close();

// Mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
watch(mobile);
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(1800);
await mobile.getByRole("button", { name: "Open menu" }).click();
await mobile.waitForTimeout(240);
await mobile.screenshot({ path: `${OUT}/mobile-midfold.png` });
await mobile.waitForTimeout(1300);
await mobile.screenshot({ path: `${OUT}/mobile-open.png` });
await mobile.getByRole("link", { name: /^EXPERIENCE$/ }).click();
await mobile.waitForTimeout(2200);
console.log("mobile diff to #about-experience:", await diffTo("#about-experience")(mobile));
await mobile.close();

// Reduced motion
const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
watch(reduced);
await reduced.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await reduced.waitForTimeout(1800);
await reduced.getByRole("button", { name: "Open menu" }).click();
await reduced.waitForTimeout(500);
await reduced.screenshot({ path: `${OUT}/reduced-open.png` });
const rowOpacity = await reduced.evaluate(() => {
  const el = document.querySelector(".nav-row");
  return el ? getComputedStyle(el).opacity : null;
});
console.log("reduced first row opacity:", rowOpacity);
await reduced.keyboard.press("Escape");
await reduced.waitForTimeout(400);
const closedVisible = await reduced.getByRole("link", { name: /^WORK$/ }).isVisible();
console.log("reduced WORK link visible after Escape (expect false):", closedVisible);
await reduced.close();

// From a project page: menu WORK navigates home + scrolls
const proj = await browser.newPage({ viewport: { width: 1440, height: 900 } });
watch(proj);
await proj.goto("http://localhost:3000/project/signal-board", { waitUntil: "domcontentloaded" });
await proj.waitForTimeout(1800);
await proj.getByRole("button", { name: "Open menu" }).click();
await proj.waitForTimeout(1300);
await proj.getByRole("link", { name: /^WORK$/ }).click();
await proj.waitForTimeout(2800);
console.log("project->menu WORK url:", proj.url(), "| diff to #work:", await diffTo("#work")(proj));
await proj.close();

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length) process.exit(1);
