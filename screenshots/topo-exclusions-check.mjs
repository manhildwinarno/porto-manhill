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

const OUT = "screenshots/topo-exclusions";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2200);

const topoOpacity = () =>
  page.evaluate(() => getComputedStyle(document.querySelector("canvas")?.parentElement).opacity);

// Work hover: wipe keeps topo, preview photo clean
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
await page.waitForTimeout(800);
await page.getByRole("link", { name: /SESAMA/ }).hover();
await page.waitForTimeout(700);
await page.screenshot({ path: `${OUT}/work-hover.png` });

// Certifications: suppression settles to 0; hover lift is small
await page.evaluate(() => document.querySelector("#achievements")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(2200);
console.log("cert topo opacity after settle (expect ~0):", await topoOpacity());
const lift = await page.evaluate(async () => {
  const cards = [...document.querySelectorAll("#achievements button[aria-label]")];
  const target = cards.find((c) => (c.getAttribute("aria-label") ?? "").includes("AWS"));
  if (!target) return null;
  const before = target.getBoundingClientRect().top;
  target.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 650));
  const after = target.getBoundingClientRect().top;
  return Math.round(before - after);
});
console.log("cert non-active card hover lift px (expect ~30-40):", lift);
await page.screenshot({ path: `${OUT}/cert-hover.png` });

// Education: topo faded to a whisper (0.32)
await page.evaluate(() => document.querySelector("#about-education")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1800);
console.log("education topo opacity (expect ~0.32):", await topoOpacity());
await page.screenshot({ path: `${OUT}/education.png` });

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length) process.exit(1);
