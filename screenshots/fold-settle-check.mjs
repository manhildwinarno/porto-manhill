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

const OUT = "screenshots/fold-first-open";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

const sample = () =>
  page.evaluate(() => {
    const stage = document.getElementById("page-stage");
    const h1 = document.querySelector("h1");
    const cs = stage ? getComputedStyle(stage) : null;
    return {
      tf: cs?.transform === "none" ? "none" : cs?.transform?.startsWith("matrix3d(0.94,") ? "FINAL" : "anim",
      heroTop: h1 ? Math.round(h1.getBoundingClientRect().top) : null,
      loadState: document.readyState,
    };
  });

await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(350);
await page.getByRole("button", { name: "Open menu" }).click();

const earlyTops = [];
for (let i = 0; i < 16; i++) {
  await page.waitForTimeout(100);
  const s = await sample();
  earlyTops.push(s.heroTop);
  console.log(`early t+${(i + 1) * 100}ms`, JSON.stringify(s));
  if (i === 5) await page.screenshot({ path: `${OUT}/early-click-600ms.png` });
}
const tail = earlyTops.slice(4);
const spread = Math.max(...tail) - Math.min(...tail);
console.log("hero top spread after pose (expect small):", spread, tail.join(","));
await page.screenshot({ path: `${OUT}/early-click-settled.png` });

// Close (settled by now), reopen: animation should progress through mid values
await page.keyboard.press("Escape");
await page.waitForTimeout(1500);
await page.getByRole("button", { name: "Open menu" }).click();
const mids = [];
for (let i = 0; i < 6; i++) {
  await page.waitForTimeout(100);
  mids.push((await sample()).tf);
}
console.log("reopen transform progression:", mids.join(" -> "), "(expect anim...FINAL)");

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length) process.exit(1);
