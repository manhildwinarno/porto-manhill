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

const activeTitle = (page) => page.locator("#work h3").first().textContent();

// ---------- Desktop ----------
const desktop = await openPage();
await scrollToWork(desktop);
await desktop.screenshot({ path: `${OUT}/desktop.png` });
await desktop.locator("#work").screenshot({ path: `${OUT}/desktop-section.png` });
console.log("active title:", await activeTitle(desktop));
console.log("dial labels:", await desktop.locator(".work-orbit-item").count());

const dialBox = await desktop.locator(".work-dial").boundingBox();
console.log("dial box:", dialBox);

// Wide viewport: the dial must stay pinned to the left viewport edge.
const wide = await openPage({ viewport: { width: 1920, height: 1080 } });
await scrollToWork(wide);
await wide.locator("#work").screenshot({ path: `${OUT}/desktop-wide.png` });
console.log("wide dial box:", await wide.locator(".work-dial").boundingBox());
await wide.close();

const fonts = await desktop
  .locator("#work button")
  .evaluateAll((nodes) =>
    Array.from(new Set(nodes.map((n) => getComputedStyle(n).fontFamily))),
  );
console.log("button font families:", fonts);
console.log("font-mono nodes in #work:", await desktop.locator("#work .font-mono").count());

// Filter counts
for (const label of ["Engineer", "Visual", "Physical"]) {
  await desktop.getByRole("button", { name: label, exact: true }).click();
  await desktop.waitForTimeout(950);
  console.log(
    `${label} filter:`,
    await desktop.locator(".work-orbit-item").count(),
    "|",
    (await desktop.locator(".work-orbit-item").allTextContents()).join(" / "),
  );
  if (label === "Physical") {
    await desktop.locator("#work").screenshot({
      path: `${OUT}/desktop-filter-physical.png`,
    });
  }
}
await desktop.getByRole("button", { name: "All", exact: true }).click();
await desktop.waitForTimeout(950);

// Wheel inside the dial cycles projects AND locks page scroll; wheel outside scrolls the page.
const by = dialBox ? dialBox.y + dialBox.height / 2 : 400;
const dialCursor = await desktop
  .locator(".work-dial")
  .evaluate((el) => getComputedStyle(el).cursor);
console.log("dial cursor:", dialCursor);

await desktop.mouse.move(60, by);
const beforeWheel = await activeTitle(desktop);
const scrollLockBefore = await desktop.evaluate(() => window.scrollY);
await desktop.mouse.wheel(0, 140);
await desktop.waitForTimeout(1100);
const afterWheel = await activeTitle(desktop);
const scrollLockAfter = await desktop.evaluate(() => window.scrollY);
console.log(
  "wheel inside dial:",
  beforeWheel,
  "→",
  afterWheel,
  "| scrollY:",
  scrollLockBefore,
  "→",
  scrollLockAfter,
);
await desktop.screenshot({ path: `${OUT}/desktop-wheel.png` });

await desktop.mouse.move(1150, 450);
const beforeScroll = await desktop.evaluate(() => window.scrollY);
const beforeOutside = await activeTitle(desktop);
await desktop.mouse.wheel(0, 320);
await desktop.waitForTimeout(900);
const afterScroll = await desktop.evaluate(() => window.scrollY);
console.log(
  "wheel outside dial:",
  beforeOutside,
  "→",
  await activeTitle(desktop),
  "| scrollY:",
  beforeScroll,
  "→",
  afterScroll,
);

// Back to top of the section, pick a known project, then return to index 0.
await scrollToWork(desktop);
await desktop.locator(".work-orbit-item").nth(2).click();
await desktop.waitForTimeout(1000);
console.log(
  "orbit click:",
  await activeTitle(desktop),
  "| case study:",
  await desktop.locator("#work a", { hasText: "View case study" }).getAttribute("href"),
  "| thumbnails:",
  await desktop.locator("#work [aria-label^='Show photo']").count(),
);

// Photo switch (Signal Board has 3; step back via prev button twice)
await desktop.locator("#work").getByRole("button", { name: "Previous project" }).first().click();
await desktop.waitForTimeout(450);
await desktop.locator("#work").getByRole("button", { name: "Previous project" }).first().click();
await desktop.waitForTimeout(900);
const mainSrcBefore = await desktop
  .locator("#work button[aria-label^='View'] img")
  .getAttribute("src");
await desktop.locator("#work [aria-label^='Show photo']").nth(2).click();
await desktop.waitForTimeout(1400);
const mainSrcAfter = await desktop
  .locator("#work button[aria-label^='View'] img")
  .getAttribute("src");
console.log("photo switched:", mainSrcBefore !== mainSrcAfter);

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
  await reduced.locator(".agency-prism-light").first().getAttribute("data-motion"),
  "| wheel transition:",
  await reduced
    .locator(".work-wheel")
    .evaluate((el) => getComputedStyle(el).transition),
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
const rail = mobile.locator("#work [aria-label='Projects']:visible");
console.log("mobile rail items:", await rail.locator("button").count());
await rail.locator("button").nth(2).click();
await mobile.waitForTimeout(1100);
await mobile.screenshot({ path: `${OUT}/mobile-project-2.png` });
console.log(
  "mobile active:",
  await activeTitle(mobile),
  "| thumbnails:",
  await mobile.locator("#work [aria-label^='Show photo']").count(),
);

await browser.close();
console.log("done | console errors:", errors.length);
