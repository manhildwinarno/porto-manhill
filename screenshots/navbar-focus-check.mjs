import { chromium } from "playwright";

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

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/project/signal-board", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1800);
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(1400);
await page.keyboard.press("Tab");

let escaped = false;
const seq = [];
for (let i = 0; i < 24; i++) {
  await page.keyboard.press("Tab");
  await page.waitForTimeout(50);
  const info = await page.evaluate(() => {
    const a = document.activeElement;
    const header = document.querySelector("header");
    // Overlay is the header's next sibling (fragment siblings in body flow)
    const overlay = header?.nextElementSibling;
    const inside = !!header?.contains(a) || !!overlay?.contains(a);
    return {
      label: a?.getAttribute("aria-label") || a?.textContent?.trim().slice(0, 16) || a?.tagName,
      inside,
    };
  });
  seq.push(info.label + (info.inside ? "" : " <<ESCAPED"));
  if (!info.inside) escaped = true;
}
console.log("escaped:", escaped);
console.log(seq.join(" | "));
await browser.close();
