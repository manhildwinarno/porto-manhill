import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(1800);

await page.evaluate(() => {
  document.querySelector("#work")?.scrollIntoView({ block: "start" });
});
await page.waitForTimeout(1500);
await page.screenshot({ path: "screenshots/topo-refactor/work-desktop.png" });
console.log("saved work-desktop");

// Hover the flip headline → WORK should swap toward CRAFT
const flip = page.locator("#work h2 button").first();
await flip.hover();
await page.waitForTimeout(900);
await page.screenshot({ path: "screenshots/topo-refactor/work-flip-desktop.png" });
const pressed = await flip.getAttribute("aria-pressed");
console.log("saved work-flip-desktop | aria-pressed:", pressed);

// Click Visual tab → grid filters to 2 cards
await page.getByRole("tab", { name: /Visual/ }).click();
await page.waitForTimeout(1200);
const count = await page.evaluate(
  () => document.querySelectorAll('#work [role="tabpanel"] a').length,
);
await page.screenshot({ path: "screenshots/topo-refactor/work-visual-desktop.png" });
console.log("saved work-visual-desktop | visible cards:", count);
await page.close();

// Mobile
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto("http://localhost:3000", { waitUntil: "networkidle" });
await mob.waitForTimeout(1800);
await mob.evaluate(() => {
  document.querySelector("#work")?.scrollIntoView({ block: "start" });
});
await mob.waitForTimeout(1200);
await mob.screenshot({ path: "screenshots/topo-refactor/work-mobile.png" });
console.log("saved work-mobile");
await mob.close();

// Reduced motion
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
const rm = await ctx.newPage();
await rm.goto("http://localhost:3000", { waitUntil: "networkidle" });
await rm.waitForTimeout(1200);
await rm.evaluate(() => {
  document.querySelector("#work")?.scrollIntoView({ block: "start" });
});
await rm.waitForTimeout(1000);
await rm.screenshot({ path: "screenshots/topo-refactor/work-reduced-desktop.png" });
console.log("saved work-reduced-desktop");
await ctx.close();

await browser.close();
console.log("done");
