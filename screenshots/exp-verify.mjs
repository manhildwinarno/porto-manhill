import { chromium } from "playwright";

const browser = await chromium.launch();

// Desktop: pin start / mid-scrub / released
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(1800);

const travel = await page.evaluate(() => {
  const track = document.querySelector("#about-experience .exp-track");
  return track.scrollWidth - window.innerWidth;
});
const expTop = await page.evaluate(
  () =>
    document.querySelector("#about-experience").getBoundingClientRect().top +
    window.scrollY,
);
console.log("travel:", travel, "expTop:", expTop);

await page.evaluate((y) => window.scrollTo(0, y), expTop + 10);
await page.waitForTimeout(1500);
await page.screenshot({ path: "screenshots/topo-refactor/exp-start-desktop.png" });

await page.evaluate(
  ([top, t]) => window.scrollTo(0, top + t / 2),
  [expTop, travel],
);
await page.waitForTimeout(1500);
await page.screenshot({ path: "screenshots/topo-refactor/exp-mid-desktop.png" });

await page.evaluate(() => {
  document.querySelector("#about-education")?.scrollIntoView();
});
await page.waitForTimeout(1500);
await page.screenshot({ path: "screenshots/topo-refactor/exp-end-desktop.png" });
await page.close();

// Mobile: static stacked list
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto("http://localhost:3000", { waitUntil: "networkidle" });
await mob.waitForTimeout(1800);
await mob.evaluate(() => {
  document.querySelector("#about-experience")?.scrollIntoView({ block: "start" });
});
await mob.waitForTimeout(1200);
await mob.screenshot({ path: "screenshots/topo-refactor/exp-mobile.png" });
await mob.close();

// Reduced motion: static stacked list, no pin
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
const rm = await ctx.newPage();
await rm.goto("http://localhost:3000", { waitUntil: "networkidle" });
await rm.waitForTimeout(1200);
await rm.evaluate(() => {
  document.querySelector("#about-experience")?.scrollIntoView({ block: "start" });
});
await rm.waitForTimeout(1000);
await rm.screenshot({ path: "screenshots/topo-refactor/exp-reduced-desktop.png" });
await ctx.close();

await browser.close();
console.log("done");
