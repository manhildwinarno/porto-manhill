// One-shot Cloudinary inventory: lists everything under portfolio-web/
// via the Admin API. Credentials are read from .env.local and never printed.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const envText = readFileSync(".env.local", "utf8");
const env = {};
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}
const cloud = env.CLOUDINARY_CLOUD_NAME;
const key = env.CLOUDINARY_API_KEY;
const secret = env.CLOUDINARY_API_SECRET;
if (!cloud || !key || !secret) throw new Error("Missing CLOUDINARY_* vars in .env.local");

const auth = Buffer.from(`${key}:${secret}`).toString("base64");
const url = `https://api.cloudinary.com/v1_1/${cloud}/resources/image?max_results=500&type=upload`;
const res = await fetch(url, { headers: { Authorization: `Basic ${auth}` } });
if (!res.ok) throw new Error(`Cloudinary API ${res.status}: ${await res.text()}`);
const data = await res.json();
const resources = (data.resources ?? []).sort((a, b) => a.public_id.localeCompare(b.public_id));

const outDir = join(tmpdir(), "opencode");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "cloudinary-assets.json");
writeFileSync(outPath, JSON.stringify(resources, null, 2));

const folders = new Map();
for (const r of resources) {
  const folder = r.folder || "(root)";
  if (!folders.has(folder)) folders.set(folder, []);
  folders.get(folder).push(r);
}

console.log(`cloud: ${cloud} | assets: ${resources.length} | json: ${outPath}`);
console.log("sample fields:", Object.keys(resources[0] ?? {}).join(", "));
for (const [folder, items] of folders) {
  console.log(`\n== ${folder} (${items.length})`);
  for (const r of items) {
    const tags = (r.tags ?? []).join(",");
    const ctx = r.context ? Object.values(r.context.custom ?? {}).flat().join(",") : "";
    console.log(`  ${r.public_id}.${r.format} ${r.width}x${r.height} ${Math.round(r.bytes / 1024)}KB ${String(r.created_at).slice(0, 10)}${tags ? ` tags=[${tags}]` : ""}${ctx ? ` ctx=[${ctx}]` : ""}`);
  }
}
