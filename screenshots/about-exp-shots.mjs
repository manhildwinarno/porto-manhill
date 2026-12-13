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

const OUT = "screenshots/about-exp";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];

async function grab(name, opts, scrollTo) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...opts });
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1800);
  const top = await page.evaluate(() => {
    const el = document.querySelector("#about-experience");
    return el.getBoundingClientRect().top + window.scrollY;
  });
  for (const [label, off] of scrollTo) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "auto" }), top + off);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/${name}-${label}.png` });
  }
  await page.close();
}

await grab("mobile", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, [["0", 0], ["700", 700], ["1400", 1400]]);
await grab("reduced", { reducedMotion: "reduce" }, [["0", 0], ["600", 600]]);
await grab("wide", { viewport: { width: 1920, height: 1080 } }, [["mid", 900]]);

await browser.close();
console.log("console errors:", errors.length);
