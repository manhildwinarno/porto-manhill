import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function launch() {
  try {
    return await chromium.launch();
  } catch {
    const { readdir } = await import("node:fs/promises");
    const { join: j } = await import("node:path");
    const root = j(process.env.LOCALAPPDATA ?? "", "ms-playwright");
    const dirs = await readdir(root);
    const d = dirs.filter((x) => /^chromium-\d+$/.test(x)).sort().pop();
    if (!d) throw new Error("no chromium");
    return chromium.launch({ executablePath: j(root, d, "chrome-win64", "chrome.exe") });
  }
}

const data = JSON.parse(readFileSync(join(tmpdir(), "opencode", "cloudinary-assets.json"), "utf8"));
const real = data.filter((r) => String(r.created_at).startsWith("2026-12-13"));

const groups = new Map();
for (const r of real) {
  const f = r.asset_folder || "(root)";
  if (!groups.has(f)) groups.set(f, []);
  groups.get(f).push(r);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let html = `<body style="margin:0;background:#111;color:#eee;font-family:sans-serif">`;
for (const [folder, items] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  html += `<h2 style="margin:16px 12px 4px;font-size:15px;color:#CDF22B">${esc(folder)}</h2>`;
  html += `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:0 12px 12px">`;
  for (const r of items) {
    const thumb = r.secure_url.replace("/upload/", "/upload/c_thumb,w_480,h_300/");
    html += `<figure style="margin:0"><img loading="eager" src="${thumb}" style="width:100%;height:190px;object-fit:cover;background:#000;display:block"><figcaption style="font-size:11px;margin-top:4px;word-break:break-all">${esc(r.public_id.split("/").pop() + "." + r.format + " " + r.width + "x" + r.height)}</figcaption></figure>`;
  }
  html += `</div>`;
}
html += `</body>`;

await mkdir("screenshots/cloudinary", { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.setContent(html, { waitUntil: "load" });
await page.waitForTimeout(4000);
await page.screenshot({ path: "screenshots/cloudinary/contact-sheet.png", fullPage: true });
await browser.close();
console.log("sheet done");
