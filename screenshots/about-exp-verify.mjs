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
    const chromiumDir = dirs.filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
    if (!chromiumDir) throw new Error("No chromium build found");
    return chromium.launch({
      executablePath: join(root, chromiumDir, "chrome-win64", "chrome.exe"),
    });
  }
}

const OUT = "screenshots/about-exp";
await mkdir(OUT, { recursive: true });

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

const geo = () =>
  page.evaluate(() => {
    const r = (n) => {
      const b = n.getBoundingClientRect();
      return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), cx: Math.round(b.x + b.width / 2), cy: Math.round(b.y + b.height / 2) };
    };
    const rail = document.querySelector(".exp-year-line");
    const items = [...document.querySelectorAll(".exp-item")];
    return {
      rail: rail ? r(rail) : null,
      items: items.map((n) => {
        const card = n.querySelector(".exp-card");
        const dot = n.querySelector(".exp-dot");
        const stem = n.querySelector(".exp-stem");
        const year = n.querySelector(".exp-year");
        return {
          item: r(n),
          card: card ? r(card) : null,
          dot: dot ? r(dot) : null,
          stem: stem ? r(stem) : null,
          year: year ? r(year) : null,
        };
      }),
    };
  });

const sectionTop = await page.evaluate(() => {
  const el = document.querySelector("#about-experience");
  return el.getBoundingClientRect().top + window.scrollY;
});

const shots = [0, 400, 900, 1500, 2100];
for (const off of shots) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "auto" }), sectionTop + off);
  await page.waitForTimeout(650);
  const g = await geo();
  const railY = g.rail?.cy ?? 0;
  const report = g.items.map((it, i) => {
    const dotGap = it.dot ? it.dot.cy - railY : null;
    const centering = it.dot && it.card ? it.dot.cx - it.card.cx : null;
    const stemGapTop = it.card && it.stem ? Math.round(it.stem.y - (it.card.y + it.card.h)) : null;
    const stemGapBot = it.stem ? Math.round(it.stem.y + it.stem.h - it.dot.y) : null;
    return { i, dotGap, centering, stemGapTop, stemGapBot, card: it.card, dot: it.dot };
  });
  console.log(`OFF ${off} railY=${railY}`, JSON.stringify(report));
  await page.screenshot({ path: `${OUT}/desktop-${off}.png` });
}

console.log("console errors:", errors.length);
await browser.close();
