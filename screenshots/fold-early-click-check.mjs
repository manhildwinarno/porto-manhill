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

for (const delay of [350, 800]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 160)));
  await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(delay);

  const sample = () =>
    page.evaluate(() => {
      const stage = document.getElementById("page-stage");
      const cs = stage ? getComputedStyle(stage) : null;
      return {
        y: Math.round(window.scrollY),
        tf: cs?.transform === "none" ? "none" : cs?.transform?.slice(0, 34),
        ov: cs?.overflow,
      };
    });

  console.log(`\n=== click at +${delay}ms ===`);
  console.log("before:", JSON.stringify(await sample()));
  await page.getByRole("button", { name: "Open menu" }).click();
  let shotTaken = false;
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(75);
    const s = await sample();
    console.log(`t+${(i + 1) * 75}ms`, JSON.stringify(s));
    if (!shotTaken && s.tf === "none" && i > 2) {
      await page.screenshot({ path: `${OUT}/early-${delay}-straightened.png` });
      shotTaken = true;
    }
  }
  await page.screenshot({ path: `${OUT}/early-${delay}-settled.png` });
  await page.close();
}

await browser.close();
