import { readFileSync, existsSync } from "node:fs";
import { getByDiscipline, getFeatured, getPublished, projects, skills } from "../lib/projects";

let failures = 0;
const check = (name: string, ok: boolean, hint = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} - ${name}${ok || !hint ? "" : ` (${hint})`}`);
  if (!ok) failures += 1;
};

const root = process.cwd();
const read = (p: string) => readFileSync(`${root}/${p}`, "utf8");

// 1. Routes and components exist
const requiredFiles = [
  "app/page.tsx",
  "app/layout.tsx",
  "app/globals.css",
  "app/project/[slug]/page.tsx",
  "lib/projects.ts",
  "components/Navbar.tsx",
  "components/Footer.tsx",
  "components/SectionHeading.tsx",
  "components/TagBadge.tsx",
  "components/ProjectCard.tsx",
  "components/ProjectGrid.tsx",
  "components/WorkFilter.tsx",
  "components/WowStrip.tsx",
  "components/Reveal.tsx",
  "components/MagneticButton.tsx",
  "components/SmoothScroll.tsx",
  "components/Gallery.tsx",
  "components/Hero.tsx",
  "components/CurrentlyWorking.tsx",
  "components/NowScene.tsx",
  "components/NowBoard.tsx",
  "lib/now.ts",
  "components/DirectionalReveal.tsx",
  "components/DriftWord.tsx",
];
for (const f of requiredFiles) check(`file exists: ${f}`, existsSync(`${root}/${f}`));

// 2. Every home section present with anchor id
const page = read("app/page.tsx");
for (const id of ["top", "wow", "work", "engineering", "visual", "physical", "about", "achievements", "contact"]) {
  check(`section #${id} present`, page.includes(`id="${id}"`));
}
check("now section present", read("components/CurrentlyWorking.tsx").includes("NowScene"));
check("now entry is SASSY", read("lib/now.ts").includes('projectSlug: "sassy"'));
const nowScene = read("components/NowScene.tsx");
check("now images contain-fit", nowScene.includes("object-contain"));
check("now frames exclude topo", (nowScene.match(/data-no-topo/g) ?? []).length >= 2);
check("now has no old ledger copy", !nowScene.includes("Still building.") && !nowScene.includes("Open for internship"));
check("now glow is decorative", read("components/NowBoard.tsx").includes('aria-hidden="true"'));
check("now glow skips reduced motion", read("components/NowBoard.tsx").includes("prefers-reduced-motion"));
check("now live dot pulse", read("app/globals.css").includes("now-pulse"));

// 3. Eyebrow restraint: max 3 micro labels across page + heading component
const pageSrc = page + read("components/SectionHeading.tsx") + read("app/page.tsx");
const eyebrowHits = (pageSrc.match(/uppercase tracking/g) ?? []).length;
check("eyebrow count <= 3", eyebrowHits <= 3, `found ${eyebrowHits}`);

// 4. Single marquee on the page, carrying skills not project headers
const marqueeUses = (page.match(/<WowStrip/g) ?? []).length;
check("single WowStrip usage", marqueeUses === 1, `found ${marqueeUses}`);
check("marquee CSS defined once", read("app/globals.css").includes("wow-marquee"));
check("skills list has 6 labels", skills.length === 6, `found ${skills.length}`);
check("marquee renders skills prop", read("components/WowStrip.tsx").includes("skills"));
check("marquee free of project links", !read("components/WowStrip.tsx").includes("/project/"));
check("hero shows full name", read("components/Hero.tsx").includes("MANHILL") && read("components/Hero.tsx").includes("DWINARNO"));
check("hero on lime", read("components/Hero.tsx").includes("bg-[#FF5A1F]"));
const driftUses = (page.match(/<DriftWord/g) ?? []).length;
check("drift words on major sections", driftUses >= 3, `found ${driftUses}`);
check("GSAP hero timeline", read("components/Hero.tsx").includes("ScrollTrigger"));
check("GSAP drift scrub", read("components/DriftWord.tsx").includes("scrub"));

// 5. Zero em dashes or en dashes in shipped UI strings
const uiFiles = ["app/page.tsx", "app/layout.tsx", "app/project/[slug]/page.tsx", ...requiredFiles.filter((f) => f.startsWith("components/"))];
const dashOffenders: string[] = [];
for (const f of uiFiles) {
  const src = read(f);
  if (src.includes("\u2014") || src.includes("\u2013")) dashOffenders.push(f);
}
check("zero em/en dashes in UI files", dashOffenders.length === 0, dashOffenders.join(", "));

// 6. CTA intent consistency: banned duplicate-intent labels absent
const bannedCtas = ["Get in touch", "Let's talk", "Start a project", "Reach out", "Get started", "Sign up", "Browse projects"];
const ctaSrc = page + read("components/Hero.tsx");
const bannedFound = bannedCtas.filter((b) => ctaSrc.includes(b));
check("single CTA label per intent", bannedFound.length === 0, bannedFound.join(", "));
check("primary CTA is Contact", ctaSrc.includes("Contact"));
check("portfolio CTA is View Work", ctaSrc.includes("View Work"));

// 7. Data invariants mirror AGENTS.md vocab
const slugs = projects.map((p) => p.slug);
check("slugs unique", new Set(slugs).size === slugs.length);
check("published projects exist", getPublished().length > 0);
check("featured strip has 3", getFeatured(3).length === 3);
const disciplines = ["Engineering", "Visual", "Physical"] as const;
for (const d of disciplines) check(`${d} has published work`, getByDiscipline(d).length > 0);
const craftAllowed = new Set(["Software", "Web", "AI", "Systems", "Graphic", "Motion", "Video", "IoT", "Electronics", "Product"]);
const contextAllowed = new Set(["Academic", "Competition", "Personal", "Team"]);
check("craft tags in vocab", projects.every((p) => p.craft.every((c) => craftAllowed.has(c))));
check("context tags in vocab", projects.every((p) => p.context.every((c) => contextAllowed.has(c))));
check("published have covers", getPublished().every((p) => p.cover.startsWith("http")));

// 8. Motion safety nets present
check("reduced motion CSS", read("app/globals.css").includes("prefers-reduced-motion"));
check("Reveal uses IntersectionObserver", read("components/Reveal.tsx").includes("IntersectionObserver"));
check("Lenis gated by reduced motion", read("components/SmoothScroll.tsx").includes("prefers-reduced-motion"));
check("MagneticButton pointer fine gate", read("components/MagneticButton.tsx").includes("pointer: fine"));
check("no window scroll listener", !read("components/Reveal.tsx").includes('addEventListener("scroll"') && !read("components/WowStrip.tsx").includes('addEventListener("scroll"'));

// 9. Viewport and nav rules
check("no h-screen hero", !page.includes("h-screen"));
check("navbar height h-16", read("components/Navbar.tsx").includes("h-16"));

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll section checks passed.");
