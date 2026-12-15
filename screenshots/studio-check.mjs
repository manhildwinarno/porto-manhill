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

const OUT = "screenshots/studio";
await mkdir(OUT, { recursive: true });
const browser = await launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

// Guard: /studio redirects to login
await page.goto("http://localhost:3000/studio", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);
console.log("guard redirect url:", page.url());

// Wrong password -> generic error
await page.fill("#username", "admin");
await page.fill("#password", "wrong-password");
await page.getByRole("button", { name: "Sign in" }).click();
await page.waitForTimeout(1200);
console.log("after wrong login url:", page.url());
await page.screenshot({ path: `${OUT}/login-error.png` });

// Right login -> dashboard
await page.fill("#username", "admin");
await page.fill("#password", "studio-test-123");
await page.getByRole("button", { name: "Sign in" }).click();
await page.waitForTimeout(1800);
console.log("after login url:", page.url());
await page.screenshot({ path: `${OUT}/dashboard.png` });

// Projects list + new form
await page.goto("http://localhost:3000/studio/projects", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/projects.png` });
await page.goto("http://localhost:3000/studio/projects/new", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/project-form.png` });

// Save without DATABASE_URL -> redirected to dashboard with error=db (action wiring proof)
await page.fill("#title", "Test Project XYZ");
await page.fill("#year", "2026");
await page.fill("#role", "Tester");
await page.fill("#tldr", "Temporary verification entry.");
await page.fill("#cover", "https://res.cloudinary.com/jih8u2u5/image/upload/sample.jpg");
await page.getByRole("button", { name: "Save project" }).click();
await page.waitForTimeout(1800);
console.log("after save (no DB) url:", page.url());

// Logout
await page.goto("http://localhost:3000/studio", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
await page.getByRole("button", { name: "Sign out" }).click();
await page.waitForTimeout(1200);
console.log("after logout url:", page.url());

await browser.close();
console.log("console errors:", errors.length, errors.slice(0, 3));
