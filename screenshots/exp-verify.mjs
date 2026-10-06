import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(1800);

const geom = await page.evaluate(() => {
  const el = document.querySelector("#about-experience");
  const track = el.querySelector(".exp-track");
  return {
    expTop: el.getBoundingClientRect().top + window.scrollY,
    vh: window.innerHeight,
    vw: window.innerWidth,
    travel: track.scrollWidth - window.innerWidth,
  };
});
const pinDist = geom.vw + geom.travel;
console.log("geom:", JSON.stringify(geom), "pinDist:", pinDist);

async function shot(y, name, checkHeader) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(1500);
  let header = null;
  if (checkHeader) {
    header = await page.evaluate(
      () => document.querySelector("#about-experience h2")?.textContent,
    );
  }
  await page.screenshot({ path: `screenshots/topo-refactor/${name}.png` });
  console.log("saved", name, header ? `| header: "${header}"` : "");
}

// BG transition: 0% / 50% / 100% (== pin start)
await shot(geom.expTop - geom.vh, "exp-bg0-desktop", false);
await shot(geom.expTop - geom.vh / 2, "exp-bg50-desktop", false);
await shot(geom.expTop, "exp-bg100-desktop", true);
// Pin journey: 1/3 (card 0), 0.8 (card 1), 0.97 (card 2), end → release
await shot(geom.expTop + pinDist / 3, "exp-pin1-desktop", true);
await shot(geom.expTop + pinDist * 0.8, "exp-pin2-desktop", true);
await shot(geom.expTop + pinDist * 0.97, "exp-pin3-desktop", true);
await page.evaluate(() => {
  document.querySelector("#about-education")?.scrollIntoView();
});
await page.waitForTimeout(1500);
await page.screenshot({ path: "screenshots/topo-refactor/exp-end-desktop.png" });
console.log("saved exp-end-desktop");
await page.close();

// Mobile
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto("http://localhost:3000", { waitUntil: "networkidle" });
await mob.waitForTimeout(1800);
await mob.evaluate(() => {
  document.querySelector("#about-experience")?.scrollIntoView({ block: "start" });
});
await mob.waitForTimeout(1200);
await mob.screenshot({ path: "screenshots/topo-refactor/exp-mobile.png" });
const mobHeader = await mob.evaluate(
  () => document.querySelector("#about-experience h2")?.textContent,
);
console.log("saved exp-mobile", `| header: "${mobHeader}"`);
await mob.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await mob.waitForTimeout(1200);
await mob.screenshot({ path: "screenshots/topo-refactor/exp-mobile-end.png" });
console.log("saved exp-mobile-end");
await mob.close();
await browser.close();
console.log("done");
