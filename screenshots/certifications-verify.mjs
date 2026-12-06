import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = "screenshots/certifications";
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

async function openHome(options = {}) {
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
  await page.goto("http://localhost:3000/#achievements", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForTimeout(2200);
  await page.evaluate(() => {
    document.querySelector("#achievements")?.scrollIntoView({ block: "start" });
  });
  await page.waitForTimeout(450);
  return page;
}

// 1. Desktop default
const desktop = await openHome();
const monoCount = await desktop.locator("#achievements .font-mono").count();
const driftCount = await desktop.locator("#achievements", { hasText: "PROOF" }).count();
console.log("font-mono nodes in #achievements:", monoCount);
console.log("PROOF drift text count:", driftCount);
await desktop.locator("#achievements").screenshot({ path: `${OUT}/desktop.png` });

// 2. Headline FlippingWordSwap hover -> flips to Achievements in lime
const headlineBtn = desktop.locator("#achievements h2 button");
await headlineBtn.hover();
await desktop.waitForTimeout(650);
const swappedAria = await headlineBtn.getAttribute("aria-pressed");
console.log("headline hovered aria-pressed:", swappedAria);
await desktop.locator("#achievements h2").screenshot({ path: `${OUT}/desktop-headline-flip.png` });
await desktop.mouse.move(10, 10);
await desktop.waitForTimeout(450);

// 3. Select another card in the hand, then click active card to open Dialog
const secondCard = desktop.getByRole("button", { name: /Design Award/ });
await secondCard.click();
await desktop.waitForTimeout(550);
const secondPressed = await secondCard.getAttribute("aria-pressed");
console.log("second card active:", secondPressed);
await desktop.locator("#achievements").screenshot({ path: `${OUT}/desktop-selected-2.png` });

// Click active card to open Dialog with caption
await secondCard.click();
await desktop.waitForTimeout(400);
const dialogVisible = await desktop.getByRole("dialog").isVisible();
const dialogText = await desktop.getByRole("dialog").innerText();
console.log("dialog visible:", dialogVisible, "| dialog text:", dialogText.replace(/\s+/g, " ").trim());
await desktop.screenshot({ path: `${OUT}/desktop-dialog.png` });
await desktop.keyboard.press("Escape");
await desktop.waitForTimeout(250);
await desktop.close();

// 4. Mobile 390x844
const mobile = await openHome({ viewport: { width: 390, height: 844 } });
await mobile.locator("#achievements").screenshot({ path: `${OUT}/mobile.png` });
await mobile.getByRole("button", { name: /Hackathon Finalist/ }).click();
await mobile.waitForTimeout(350);
console.log("mobile dialog open:", await mobile.getByRole("dialog").isVisible());
await mobile.close();

// 5. Reduced motion
const reduced = await openHome({ reducedMotion: "reduce" });
await reduced.locator("#achievements").screenshot({ path: `${OUT}/reduced-motion.png` });
await reduced.locator("#achievements h2 button").focus();
await reduced.waitForTimeout(100);
await reduced.close();

await browser.close();
console.log("total console errors:", errors.length);
if (errors.length > 0) process.exit(1);
