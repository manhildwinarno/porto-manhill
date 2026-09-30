import { chromium } from "playwright";

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });

  await page.evaluate(() => {
    const el = document.getElementById("work");
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
  await page.waitForTimeout(500);

  const html = await page.evaluate(() => {
    const section = document.getElementById("work");
    return section ? section.innerHTML.slice(0, 2000) : "NOT FOUND";
  });
  console.log(html);

  await browser.close();
}

run();
