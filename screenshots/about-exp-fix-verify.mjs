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

const OUT = "screenshots/about-exp-fix";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];

const measure = (page) =>
  page.evaluate(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const headline = document.querySelector("#about-experience h2");
    const hb = headline?.getBoundingClientRect();
    const items = [...document.querySelectorAll(".exp-item")].map((n, i) => {
      const card = n.querySelector(".exp-card");
      const dot = n.querySelector(".exp-dot");
      const rail = document.querySelector(".exp-year-line");
      const cr = card?.getBoundingClientRect();
      const dr = dot?.getBoundingClientRect();
      const rr = rail?.getBoundingClientRect();
      return {
        i,
        cardLeft: cr ? Math.round(cr.left) : null,
        cardTop: cr ? Math.round(cr.top) : null,
        cardBottom: cr ? Math.round(cr.bottom) : null,
        centerFrac: cr ? +(((cr.left + cr.width / 2) / vw).toFixed(2)) : null,
        dotGap: dr && rr ? Math.round(dr.top + dr.height / 2 - (rr.top + rr.height / 2)) : null,
        pos: i % 2 === 0 ? "top" : "bottom",
      };
    });
    return {
      vh,
      headlineBottom: hb ? Math.round(hb.bottom) : null,
      headlineLabel: headline?.querySelector("[aria-label]")?.getAttribute("aria-label") ?? null,
      items,
    };
  });

for (const H of [900, 700]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: H } });
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);
  const sectionTop = await page.evaluate(() => {
    const el = document.querySelector("#about-experience");
    return el.getBoundingClientRect().top + window.scrollY;
  });

  // Pre-pin approach: the first card must already be travelling leftwards
  // as the section scrolls into place (no stationary peek).
  const approachSamples = [];
  for (const frac of [0.8, 0.55, 0.3, 0.12]) {
    const y = sectionTop - H * frac;
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "auto" }), y);
    await page.waitForTimeout(550);
    const mm = await measure(page);
    approachSamples.push({ frac, left: mm.items[0].cardLeft });
  }
  console.log(
    `H=${H} approach firstCardLeft:`,
    approachSamples.map((s) => `${s.frac}:${s.left}`).join(" | "),
  );
  await page.screenshot({ path: `${OUT}/h${H}-approach.png` });

  // Pin start: first card already entering from the right
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "auto" }), sectionTop);
  await page.waitForTimeout(700);
  let m = await measure(page);
  const first = m.items[0];
  console.log(`H=${H} pinStart firstCard left=${first.cardLeft} (vw=1440) centerFrac=${first.centerFrac} headline="${m.headlineLabel}"`);
  await page.screenshot({ path: `${OUT}/h${H}-pinstart.png` });

  // Step through the pin: headline transitions + overlap check
  let lastLabel = m.headlineLabel;
  const transitions = [];
  let maxOverlap = -Infinity;
  for (let y = sectionTop; y < sectionTop + 4200; y += 140) {
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "auto" }), y);
    await page.waitForTimeout(260);
    m = await measure(page);
    if (m.headlineBottom != null) {
      for (const it of m.items) {
        if (it.pos === "top" && it.cardTop != null && it.cardLeft < 1440 && it.cardLeft + 420 > 0) {
          maxOverlap = Math.max(maxOverlap, m.headlineBottom - it.cardTop);
        }
      }
    }
    if (m.headlineLabel && lastLabel && m.headlineLabel !== lastLabel) {
      transitions.push(`${lastLabel} -> ${m.headlineLabel} @scroll+${y - sectionTop}`);
      lastLabel = m.headlineLabel;
    }
    const secBottom = await page.evaluate(() => {
      const s = document.querySelector("#about-experience");
      return s ? s.getBoundingClientRect().bottom : 9999;
    });
    if (secBottom < -100 && y > sectionTop + 1500) break;
  }
  console.log(`H=${H} headline transitions (${transitions.length}):`);
  transitions.forEach((t) => console.log("   ", t));
  console.log(`H=${H} max headline/card overlap px (<=2 ok):`, maxOverlap === -Infinity ? "n/a" : maxOverlap);
  await page.screenshot({ path: `${OUT}/h${H}-end.png` });
  await page.close();
}

console.log("console errors:", errors.length);
await browser.close();
