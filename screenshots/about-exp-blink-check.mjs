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
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

const sectionTop = await page.evaluate(() => {
  const el = document.querySelector("#about-experience");
  return el.getBoundingClientRect().top + window.scrollY;
});

const cardLeft = () =>
  page.evaluate(() => {
    const c = document.querySelector(".exp-card");
    return c ? Math.round(c.getBoundingClientRect().left) : null;
  });

const jump = async (offset, wait = 650) => {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "auto" }), sectionTop + offset);
  await page.waitForTimeout(wait);
  return cardLeft();
};

const seq = [];
seq.push(["approach-600", await jump(-600)]);
seq.push(["approach-150", await jump(-150)]);
seq.push(["pinStart+10 (fast down)", await jump(10, 500)]);
await page.screenshot({ path: `${OUT}/blink-after-fast-down.png` });
seq.push(["pin+400", await jump(400)]);
seq.push(["approach-150 (fast up)", await jump(-150, 500)]);
await page.screenshot({ path: `${OUT}/blink-after-fast-up.png` });
seq.push(["pinStart+10 again", await jump(10, 500)]);
seq.push(["approach-600 again", await jump(-600)]);

for (const [label, left] of seq) console.log(label, "firstCardLeft =", left);
// Continuity expectations: pinStart+10 should be near ENTRY+32=1069 (within lag tolerance)
const atPin = seq[2][1];
console.log("pinStart left within 1069±160:", Math.abs(atPin - 1069) <= 160);
console.log("console errors:", errors.length);
await browser.close();
