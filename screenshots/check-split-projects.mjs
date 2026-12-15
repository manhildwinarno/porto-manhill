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
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);
await page.getByRole("button", { name: "Visual", exact: true }).click();
await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector("#work")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(1200);

for (const [name, file] of [["FOSMA Festival", "desktop-fosma.png"], ["OSPMQ Internal Events", "desktop-ospmq.png"]]) {
  await page.getByRole("link", { name: new RegExp(name) }).hover();
  await page.waitForTimeout(650);
  const title = await page.evaluate(() =>
    document.querySelector("aside .text-2xl.font-bold")?.textContent?.trim(),
  );
  console.log(name, "-> preview:", title);
  await page.screenshot({ path: `screenshots/work-redesign/${file}` });
}

for (const slug of ["fosma-festival", "ospmq-internal-events"]) {
  await page.goto(`http://localhost:3000/project/${slug}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  console.log(slug, "h1:", await page.locator("h1").innerText());
}
await browser.close();
