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

const OUT = "screenshots/footer";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2000);

// Scroll to footer contact area
await page.evaluate(() => document.querySelector("#contact")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/desktop-contact.png` });

// TextMorph cycles: aria-label should change BUILD. -> DESIGN. within ~3.5s
const morphLabel = () => page.evaluate(() => {
  const el = document.querySelector('#contact [aria-label="BUILD."], #contact [aria-label="DESIGN."], #contact [aria-label="DELIVER."]');
  return el?.getAttribute("aria-label") ?? null;
});
const l1 = await morphLabel();
await page.waitForTimeout(3400);
const l2 = await morphLabel();
console.log("TextMorph:", l1, "->", l2);

// Scroll Kiln panel into view, wait for IO reveal
await page.evaluate(() => document.querySelector(".kwf")?.scrollIntoView({ block: "center" }));
await page.waitForTimeout(1600);

const glyphCount = await page.locator(".kwf-l").count();
const pathCount = await page.locator(".kwf-word path").count();
const shown = await page.locator(".kwf.shown, .kwf.kwf-shown").count();
console.log("kwf-l groups:", glyphCount, "| wordmark paths:", pathCount, "| shown class:", shown);
await page.locator(".kwf").screenshot({ path: `${OUT}/desktop-kiln.png` });

// Lens swell: hover wordmark middle, a path d should change
const dBefore = await page.evaluate(() => document.querySelectorAll(".kwf-word path")[3]?.getAttribute("d"));
const wordBox = await page.locator(".kwf-word").boundingBox();
await page.mouse.move(wordBox.x + wordBox.width * 0.5, wordBox.y + wordBox.height * 0.5);
await page.waitForTimeout(700);
const dAfter = await page.evaluate(() => document.querySelectorAll(".kwf-word path")[3]?.getAttribute("d"));
console.log("lens swell d changed:", dBefore !== dAfter);
await page.screenshot({ path: `${OUT}/desktop-kiln-lens.png` });

// Stamp: click middle letter, d should change (weight bump)
await page.mouse.click(wordBox.x + wordBox.width * 0.5, wordBox.y + wordBox.height * 0.5);
await page.waitForTimeout(250);
const dStamp = await page.evaluate(() => document.querySelectorAll(".kwf-word path")[3]?.getAttribute("d"));
console.log("stamp d changed:", dStamp !== dAfter);

// Tile cycle: click empty panel area top-left of kiln (not a link/button/word)
const discBefore = await page.evaluate(() => document.querySelector(".kwf-tile ellipse")?.getAttribute("cx"));
const kilnBox = await page.locator(".kwf").boundingBox();
await page.mouse.click(kilnBox.x + kilnBox.width * 0.12, kilnBox.y + kilnBox.height * 0.3);
await page.waitForTimeout(900);
const discAfter = await page.evaluate(() => document.querySelector(".kwf-tile ellipse")?.getAttribute("cx"));
console.log("tile disc cx:", discBefore, "->", discAfter);
await page.screenshot({ path: `${OUT}/desktop-kiln-tile2.png` });

// Back to top key
await page.getByRole("button", { name: "Back to top" }).click();
await page.waitForTimeout(1800);
const topY = await page.evaluate(() => Math.round(window.scrollY));
console.log("scrollY after back-to-top:", topY);
await page.close();

// Mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
mobile.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await mobile.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await mobile.waitForTimeout(1800);
await mobile.evaluate(() => document.querySelector("#contact")?.scrollIntoView({ block: "start" }));
await mobile.waitForTimeout(800);
await mobile.screenshot({ path: `${OUT}/mobile-contact.png` });
await mobile.evaluate(() => document.querySelector(".kwf")?.scrollIntoView({ block: "center" }));
await mobile.waitForTimeout(1400);
await mobile.locator(".kwf").screenshot({ path: `${OUT}/mobile-kiln.png` });
const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log("mobile horizontal overflow px:", overflow);
await mobile.close();

// Reduced motion
const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
reduced.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await reduced.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
await reduced.waitForTimeout(1800);
await reduced.evaluate(() => document.querySelector(".kwf")?.scrollIntoView({ block: "center" }));
await reduced.waitForTimeout(600);
const fadedVisible = await reduced.evaluate(() => {
  const el = document.querySelector(".kwf-motto");
  return el ? getComputedStyle(el).opacity : null;
});
console.log("reduced-motion motto opacity:", fadedVisible);
await reduced.locator(".kwf").screenshot({ path: `${OUT}/reduced-kiln.png` });
await reduced.close();

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length) process.exit(1);
