import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";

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

// Credentials read locally, never printed.
const envText = readFileSync(".env.local", "utf8");
const env = {};
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}

const OUT = "screenshots/studio-db";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
page.on("dialog", (d) => d.accept());

await page.goto("http://localhost:3000/studio/login", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
await page.fill("#username", env.ADMIN_USERNAME ?? "");
await page.fill("#password", env.ADMIN_PASSWORD ?? "");
await page.getByRole("button", { name: "Sign in" }).click();
await page.waitForTimeout(1800);
console.log("after login url:", page.url());
await page.screenshot({ path: `${OUT}/dashboard-db.png` });

const dashText = await page.evaluate(() => document.body.innerText.slice(0, 400));
console.log("dashboard snippet:", dashText.replace(/\s+/g, " ").slice(0, 220));

// Create a DRAFT test project
await page.goto("http://localhost:3000/studio/projects/new", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
await page.fill("#title", "Test Seed Check XYZ");
await page.fill("#year", "2026");
await page.fill("#role", "Tester");
await page.fill("#tldr", "Temporary verification entry, deleted right after.");
await page.fill("#cover", "https://res.cloudinary.com/jih8u2u5/image/upload/sample.jpg");
// uncheck Published (draft)
await page.uncheck('input[name="published"]');
await page.getByRole("button", { name: "Save project" }).click();
await page.waitForTimeout(2200);
console.log("after save url:", page.url());
const inList = await page.evaluate(() => document.body.innerText.includes("Test Seed Check XYZ"));
console.log("test project appears in studio list:", inList);
await page.screenshot({ path: `${OUT}/projects-after-create.png` });

// Draft must NOT be public
const draftResp = await page.goto("http://localhost:3000/project/test-seed-check-xyz", { waitUntil: "domcontentloaded" });
console.log("draft public status (expect 404):", draftResp?.status());

// Delete it via studio list
await page.goto("http://localhost:3000/studio/projects", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
const row = page.locator("li", { hasText: "Test Seed Check XYZ" });
await row.getByRole("button", { name: "Delete" }).click();
await page.waitForTimeout(1800);
const stillThere = await page.evaluate(() => document.body.innerText.includes("Test Seed Check XYZ"));
console.log("test project still listed after delete (expect false):", stillThere);

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
if (errors.length) process.exit(1);
