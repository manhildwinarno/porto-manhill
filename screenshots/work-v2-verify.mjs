import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "screenshots/work-v2";
await mkdir(OUT, { recursive: true });

// The bundled browser build can lag behind the globally installed one.
async function launch() {
  try {
    return await chromium.launch();
  } catch {
    const { readdir } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const root = join(process.env.LOCALAPPDATA ?? "", "ms-playwright");
    const dirs = await readdir(root);
    const chromiumDir = dirs.filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
    if (!chromiumDir) throw new Error("No chromium build found");
    return chromium.launch({
      executablePath: join(root, chromiumDir, "chrome-win64", "chrome.exe"),
    });
  }
}

const browser = await launch();
const errors = [];

async function openPage(options = {}) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    ...options,
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(msg.text());
      console.log("console error:", msg.text());
    }
  });
  await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);
  return page;
}

async function scrollToWork(page) {
  await page.evaluate(() => {
    document.querySelector("#work")?.scrollIntoView({ block: "start" });
  });
  await page.waitForTimeout(1400);
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll("#work img")].every(
          (img) => img.complete && img.naturalWidth > 0,
        ),
      null,
      { timeout: 30000 },
    )
    .catch(() => console.log("warning: some work images did not finish loading"));
  await page.waitForTimeout(400);
}

// ---------- Desktop ----------
const desktop = await openPage();
await scrollToWork(desktop);
await desktop.screenshot({ path: `${OUT}/desktop.png` });
await desktop.locator("#work").screenshot({ path: `${OUT}/desktop-section.png` });
console.log("saved desktop");

const header = await desktop.locator("#work h3").first().textContent();
const orbitNames = await desktop.locator(".work-orbit-item").allTextContents();
console.log("active title:", header, "| orbit:", orbitNames.join(" / "));

const fonts = await desktop
  .locator("#work button")
  .evaluateAll((nodes) =>
    Array.from(new Set(nodes.map((n) => getComputedStyle(n).fontFamily))),
  );
console.log("button font families:", fonts);
console.log("font-mono nodes in #work:", await desktop.locator("#work .font-mono").count());

// Filter → Visual
await desktop.getByRole("button", { name: "Visual", exact: true }).click();
await desktop.waitForTimeout(1200);
const visualNames = await desktop.locator(".work-orbit-item").allTextContents();
console.log("visual filter names:", visualNames.join(" / "));
await desktop.screenshot({ path: `${OUT}/desktop-filter-visual.png` });

// Back to All, then pick the second orbit name
await desktop.getByRole("button", { name: "All", exact: true }).click();
await desktop.waitForTimeout(900);
const orbit = desktop.locator(".work-orbit-item");
await orbit.nth(1).click();
await desktop.waitForTimeout(1100);
console.log(
  "after orbit click:",
  await desktop.locator("#work h3").first().textContent(),
  "| link:",
  await desktop.locator("#work a[aria-label^='Open']").getAttribute("href"),
  "| thumbnails:",
  await desktop.locator("#work [aria-label^='Show photo']").count(),
);
await desktop.locator("#work").screenshot({ path: `${OUT}/desktop-section-one-photo.png` });

// Next arrow
await desktop.getByRole("button", { name: "Next project" }).click();
await desktop.waitForTimeout(1100);
console.log("after next arrow:", await desktop.locator("#work h3").first().textContent());
const strip = desktop.locator("#work [aria-label$='photos']");
console.log(
  "poster thumbnails:",
  await strip.locator("button").count(),
  "| strip scrollable:",
  await strip.evaluate((el) => el.scrollWidth > el.clientWidth),
);
await desktop.locator("#work").screenshot({ path: `${OUT}/desktop-section-five-photos.png` });

// Thumbnails → switch photo
const thumbs = desktop.locator("#work [aria-label^='Show photo']");
console.log("thumbnail count:", await thumbs.count());
const mainSrcBefore = await desktop
  .locator("#work button[aria-label^='View'] img")
  .getAttribute("src");
await thumbs.nth(2).click();
await desktop.waitForTimeout(1400);
const mainSrcAfter = await desktop
  .locator("#work button[aria-label^='View'] img")
  .getAttribute("src");
console.log("photo switched:", mainSrcBefore !== mainSrcAfter);
await desktop.screenshot({ path: `${OUT}/desktop-photo-2.png` });

// Dialog
await desktop.locator("#work button[aria-label^='View']").click();
await desktop.waitForTimeout(700);
console.log("dialog open:", await desktop.getByRole("dialog").isVisible());
await desktop.screenshot({ path: `${OUT}/desktop-dialog.png` });
await desktop.keyboard.press("Escape");
await desktop.waitForTimeout(400);

// Reduced motion
const reduced = await openPage({ reducedMotion: "reduce" });
await scrollToWork(reduced);
await reduced.screenshot({ path: `${OUT}/reduced-motion.png` });
console.log(
  "reduced motion state:",
  await reduced
    .locator(".agency-prism-light")
    .first()
    .getAttribute("data-motion"),
);
await reduced.close();

// ---------- Mobile ----------
const mobile = await openPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});
await scrollToWork(mobile);
await mobile.screenshot({ path: `${OUT}/mobile.png` });
await mobile.locator("#work").screenshot({ path: `${OUT}/mobile-section.png` });
const rail = mobile.locator("#work [aria-label='Projects']:visible");
console.log("mobile rail items:", await rail.locator("button").count());
await rail.locator("button").nth(2).click();
await mobile.waitForTimeout(1100);
await mobile.screenshot({ path: `${OUT}/mobile-project-2.png` });
console.log("mobile thumbnail count:", await mobile.locator("#work [aria-label^='Show photo']").count());

await browser.close();
console.log("done | console errors:", errors.length);
