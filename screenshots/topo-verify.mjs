import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const OUT = "screenshots/topo-refactor";

const shots = [
  { name: "hero", scrollTo: "#top", mouse: true },
  { name: "manifesto", scrollTo: 'section[aria-label="Manifesto statement"]', mouse: true },
  { name: "experience", scrollTo: "#about-experience", mouse: false },
  { name: "education", scrollTo: "#about-education", mouse: false },
];

const browser = await chromium.launch();
try {
  for (const vp of [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
    });
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(1800); // hero entrance + topo first frames
    for (const s of shots) {
      await page.evaluate((sel) => {
        document.querySelector(sel)?.scrollIntoView({ block: "start" });
      }, s.scrollTo);
      await page.waitForTimeout(1400); // ScrollTrigger pin/scrub settle
      if (s.mouse && vp.name === "desktop") {
        await page.mouse.move(vp.width / 2, vp.height / 2);
        await page.waitForTimeout(500); // let cursor ripple bloom
      }
      await page.screenshot({ path: `${OUT}/${s.name}-${vp.name}.png` });
      console.log("saved", `${OUT}/${s.name}-${vp.name}.png`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
