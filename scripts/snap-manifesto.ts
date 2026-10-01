import { chromium } from "playwright";

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 750));
  await page.waitForTimeout(1000);
  
  await page.screenshot({ path: "docs/screenshots/manifesto-clean.png" });
  await browser.close();
  console.log("Screenshot saved.");
}

run();
