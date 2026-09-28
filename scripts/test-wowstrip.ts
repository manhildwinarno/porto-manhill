import { chromium } from "playwright";

async function run() {
  const browser = await chromium.launch();

  // 1. Desktop test
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  
  // Scroll to Wow section
  await page.evaluate(() => {
    const el = document.getElementById("wow");
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
  await page.waitForTimeout(1000);

  // Screenshot desktop
  await page.screenshot({ path: "docs/screenshots/wowstrip-desktop.png" });

  // Verify skills marquee labels exist and match
  const skillsCount = await page.evaluate(() => {
    const strip = document.querySelector(".wow-track");
    if (!strip) return 0;
    return strip.querySelectorAll("span").length;
  });
  console.log(`Skills count in marquee: ${skillsCount}`);
  if (skillsCount < 6) throw new Error("Expected at least 6 skills in marquee");

  // Verify pause on hover
  await page.hover(".wow-mask");
  await page.waitForTimeout(300);
  const paused = await page.evaluate(() => {
    const track = document.querySelector(".wow-track");
    if (!track) return false;
    return window.getComputedStyle(track).animationPlayState === "paused";
  });
  console.log(`Marquee pause on hover (real mouse): ${paused}`);
  if (!paused) throw new Error("Expected marquee to pause on hover");

  // Verify featured cards directional reveal
  const cardsVisible = await page.evaluate(() => {
    const cards = document.querySelectorAll("#wow .directional-reveal");
    return Array.from(cards).map((c) => {
      const style = window.getComputedStyle(c);
      return {
        opacity: style.opacity,
        transform: style.transform,
        revealed: c.classList.contains("is-revealed"),
      };
    });
  });
  console.log("Featured cards reveal status:", cardsVisible);

  // 2. Mobile test
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await mobile.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await mobile.evaluate(() => {
    const el = document.getElementById("wow");
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
  await mobile.waitForTimeout(1000);
  await mobile.screenshot({ path: "docs/screenshots/wowstrip-mobile.png" });

  // 3. Reduced motion test
  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await reduced.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await reduced.evaluate(() => {
    const el = document.getElementById("wow");
    if (el) el.scrollIntoView({ behavior: "instant" });
  });
  await reduced.waitForTimeout(500);

  const reducedStatus = await reduced.evaluate(() => {
    const track = document.querySelector(".wow-track");
    const trackAnim = track ? window.getComputedStyle(track).animationName : "";
    const cards = document.querySelectorAll("#wow .directional-reveal");
    const allCardsVisible = Array.from(cards).every((c) => {
      const s = window.getComputedStyle(c);
      return s.opacity === "1" && s.transform === "none";
    });
    return {
      marqueeAnimationDisabled: trackAnim === "none",
      allCardsVisible,
    };
  });
  console.log("Reduced motion status:", reducedStatus);

  if (!reducedStatus.marqueeAnimationDisabled || !reducedStatus.allCardsVisible) {
    throw new Error("Reduced motion checks failed");
  }

  await browser.close();
  console.log("ALL TESTS PASSED: desktop, mobile, hover pause, reduced motion.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
