import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "screenshots/project-detail";
await mkdir(OUT, { recursive: true });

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

async function openUrl(url, options = {}) {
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
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1800);
  return page;
}

// 1. Desktop: Engineering (Signal Board — 3 media: hero + 2 process)
const desktop = await openUrl("http://localhost:3000/project/signal-board");
await desktop.screenshot({ path: `${OUT}/desktop-top.png` });

const monoCount = await desktop.locator("article .font-mono").count();
console.log("font-mono nodes in article:", monoCount);

// Scroll to case study + accordion
const triggers = desktop.locator("[data-slot='accordion-trigger']");
await triggers.first().scrollIntoViewIfNeeded();
await desktop.waitForTimeout(400);
const firstExpanded = await triggers.first().getAttribute("aria-expanded");
await triggers.nth(1).click();
await desktop.waitForTimeout(350);
const secondExpanded = await triggers.nth(1).getAttribute("aria-expanded");
console.log("accordion expanded:", { firstExpanded, secondExpanded });
await desktop.screenshot({ path: `${OUT}/desktop-case-study.png` });

// Scroll to process gallery and open lightbox
const galleryBtn = desktop
  .locator("button[aria-label^='Open image']")
  .first();
await galleryBtn.scrollIntoViewIfNeeded();
await desktop.waitForTimeout(400);
await desktop.screenshot({ path: `${OUT}/desktop-gallery.png` });
await galleryBtn.click();
await desktop.waitForTimeout(400);
const dialogOpen = await desktop.getByRole("dialog").isVisible();
await desktop.getByRole("button", { name: "Next image" }).click();
await desktop.waitForTimeout(250);
const counterText = await desktop.getByRole("dialog").innerText();
console.log("dialog open:", dialogOpen, "| counter:", counterText.replace(/\s+/g, " ").trim());
await desktop.screenshot({ path: `${OUT}/desktop-dialog.png` });
await desktop.keyboard.press("Escape");
await desktop.waitForTimeout(250);

// Scroll to bottom stepping
await desktop.locator("a", { hasText: "Back to all work" }).scrollIntoViewIfNeeded();
await desktop.waitForTimeout(300);
await desktop.screenshot({ path: `${OUT}/desktop-bottom.png` });

// Test Back to work navigation -> must land at #work, NOT stuck at Hero
await desktop.locator("a", { hasText: "Back to work" }).first().click();
await desktop.waitForTimeout(1600);
const backUrl = desktop.url();
const workPosition = await desktop.evaluate(() => {
  const work = document.querySelector("#work");
  const hero = document.querySelector(".hero-stack");
  return {
    scrollY: Math.round(window.scrollY),
    workTop: work ? Math.round(work.getBoundingClientRect().top) : null,
    heroTop: hero ? Math.round(hero.getBoundingClientRect().top) : null,
  };
});
console.log("back to work:", backUrl, workPosition);
await desktop.screenshot({ path: `${OUT}/back-to-work.png` });
await desktop.close();

// 2. Desktop Physical (Room Node — 4 media: hero + 3 process with wide lead)
const phys = await openUrl("http://localhost:3000/project/room-node");
await phys.locator("[data-slot='accordion-trigger']").first().scrollIntoViewIfNeeded();
await phys.waitForTimeout(300);
await phys.screenshot({ path: `${OUT}/desktop-physical.png` });
await phys.close();

// 3. Desktop 1-shot project (Campus Nav — no Process section)
const single = await openUrl("http://localhost:3000/project/campus-nav");
const processHeadingCount = await single.locator("h2", { hasText: "Process" }).count();
console.log("campus-nav process heading count (expect 0):", processHeadingCount);
await single.close();

// 4. Mobile 390x844
const mobile = await openUrl("http://localhost:3000/project/signal-board", {
  viewport: { width: 390, height: 844 },
});
await mobile.screenshot({ path: `${OUT}/mobile-top.png` });
await mobile.locator("[data-slot='accordion-trigger']").first().scrollIntoViewIfNeeded();
await mobile.waitForTimeout(300);
await mobile.screenshot({ path: `${OUT}/mobile-case-study.png` });
await mobile.close();

// 5. Reduced motion + back to work
const reduced = await openUrl("http://localhost:3000/project/poster-series-01", {
  reducedMotion: "reduce",
});
await reduced.screenshot({ path: `${OUT}/reduced-motion.png` });
await reduced.locator("a", { hasText: "Back to work" }).first().click();
await reduced.waitForTimeout(1400);
const reducedBack = await reduced.evaluate(() => ({
  url: window.location.href,
  scrollY: Math.round(window.scrollY),
  workTop: Math.round(document.querySelector("#work")?.getBoundingClientRect().top ?? 9999),
}));
console.log("reduced back to work:", reducedBack);
await reduced.close();

await browser.close();
console.log("total console errors:", errors.length);
if (errors.length > 0) process.exit(1);
