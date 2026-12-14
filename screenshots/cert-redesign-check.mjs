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

const OUT = "screenshots/cert-redesign";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2200);

// FPS sampler at hero (mouse moving to keep ripple active)
const fps = await page.evaluate(async () => {
  const deltas = [];
  let last = performance.now();
  const end = last + 3000;
  await new Promise((resolve) => {
    const step = (now) => {
      deltas.push(now - last);
      last = now;
      // synthetic mouse drift so the ripple path is exercised
      window.dispatchEvent(new PointerEvent("pointermove", { clientX: 300 + Math.sin(now / 700) * 250, clientY: 450 + Math.cos(now / 900) * 150 }));
      if (now < end) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
  deltas.shift();
  deltas.sort((a, b) => a - b);
  const avg = deltas.reduce((s, d) => s + d, 0) / deltas.length;
  return { avgFps: Math.round(1000 / avg), p95ms: Math.round(deltas[Math.floor(deltas.length * 0.95)] * 10) / 10, frames: deltas.length };
});
console.log("topo fps (headless/swiftshader):", JSON.stringify(fps));
await page.screenshot({ path: `${OUT}/hero-topo.png` });

// Achievements: fan + caption bar + ghost + topo suppression
await page.evaluate(() => document.querySelector("#achievements")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1500);
const topoOpacity = await page.evaluate(() =>
  getComputedStyle(document.querySelector("canvas")?.parentElement).opacity,
);
console.log("topo wrapper opacity while certs visible (expect 0):", topoOpacity);
await page.locator("#achievements").screenshot({ path: `${OUT}/desktop-achievements.png` });

// Segment click -> AWS (caption + ghost swap)
await page.getByRole("tab", { name: /AWS/ }).click();
await page.waitForTimeout(700);
const caption1 = await page.evaluate(() => document.querySelector("#achievements [aria-live]")?.textContent?.trim());
console.log("caption after AWS segment:", caption1);
await page.screenshot({ path: `${OUT}/desktop-achievements-aws.png` });

// Click front (active) card -> dialog
await page.getByRole("button", { name: /AWS re\/Start/ }).click();
await page.waitForTimeout(500);
console.log("dialog open:", await page.getByRole("dialog").isVisible());
await page.keyboard.press("Escape");
await page.waitForTimeout(400);
await page.close();

// Scroll away -> topo restored
const page2 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page2.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page2.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page2.waitForTimeout(1800);
await page2.evaluate(() => document.querySelector("#work")?.scrollIntoView({ block: "start" }));
await page2.waitForTimeout(1200);
const op2 = await page2.evaluate(() =>
  getComputedStyle(document.querySelector("canvas")?.parentElement).opacity,
);
console.log("topo opacity at #work (expect 1):", op2);
await page2.close();

// Mobile achievements
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
mobile.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(2000);
await mobile.evaluate(() => document.querySelector("#achievements")?.scrollIntoView({ block: "start" }));
await mobile.waitForTimeout(1300);
await mobile.screenshot({ path: `${OUT}/mobile-achievements.png` });
await mobile.close();

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length) process.exit(1);
