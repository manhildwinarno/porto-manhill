import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  certificationsTable,
  educationsTable,
  experiencesTable,
  projectsTable,
  type CertificationRow,
  type ProjectRow,
} from "@/lib/db/schema";
import {
  projects as staticProjects,
  type CaseStudy,
  type CraftTag,
  type ContextTag,
  type Discipline,
  type Project,
  type ProjectLinks,
} from "@/lib/projects";
import { certifications as staticCertifications, type Certification } from "@/lib/certifications";
import {
  educations as staticEducations,
  experiences as staticExperiences,
  type TextItem,
} from "@/lib/static-content";

// DB-backed content store with static fallback. When DATABASE_URL is unset
// (or the DB errors), every getter returns the lib/*.ts static content so
// the public site and builds keep working unchanged.

const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

const caseStudyOf = (v: unknown): CaseStudy => {
  const o = (v && typeof v === "object") ? (v as Record<string, unknown>) : {};
  const s = (k: string) => (typeof o[k] === "string" ? o[k] : undefined);
  return {
    problem: s("problem"),
    intent: s("intent"),
    hardware: s("hardware"),
    build: s("build"),
    process: s("process"),
    stack: s("stack"),
    results: s("results") ?? "",
  };
};

const linksOf = (v: unknown): ProjectLinks | undefined => {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  const pick = (k: string) => (typeof o[k] === "string" && o[k] ? (o[k] as string) : undefined);
  const links: ProjectLinks = {
    demo: pick("demo"),
    repo: pick("repo"),
    repo2: pick("repo2"),
    video: pick("video"),
    video2: pick("video2"),
  };
  return Object.values(links).some(Boolean) ? links : undefined;
};

export function mapProjectRow(r: ProjectRow): Project {
  return {
    slug: r.slug,
    title: r.title,
    discipline: r.discipline as Discipline,
    year: r.year,
    role: r.role,
    tldr: r.tldr,
    cover: r.cover,
    media: strList(r.media),
    craft: strList(r.craft) as CraftTag[],
    context: strList(r.context) as ContextTag[],
    stack: strList(r.stack),
    caseStudy: caseStudyOf(r.caseStudy),
    links: linksOf(r.links),
    featured: r.featured,
    published: r.published,
    order: r.order,
  };
}

export function mapCertificationRow(r: CertificationRow): Certification {
  return {
    id: String(r.id),
    src: r.src,
    title: r.title,
    issuer: r.issuer,
    year: r.year,
    ghost: r.ghost,
    caption: r.caption,
  };
}

const warn = (where: string, err: unknown) =>
  console.warn(`[store] ${where} DB read failed, using static fallback:`, err);

export async function getPublishedProjects(): Promise<Project[]> {
  const db = getDb();
  if (!db) return staticProjects.filter((p) => p.published).sort((a, b) => a.order - b.order);
  try {
    const rows = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.published, true))
      .orderBy(asc(projectsTable.order));
    return rows.map(mapProjectRow);
  } catch (err) {
    warn("getPublishedProjects", err);
    return staticProjects.filter((p) => p.published).sort((a, b) => a.order - b.order);
  }
}

export async function getAllProjectsAdmin(): Promise<Project[]> {
  const db = getDb();
  if (!db) return [...staticProjects].sort((a, b) => a.order - b.order);
  const rows = await db.select().from(projectsTable).orderBy(asc(projectsTable.order));
  return rows.map(mapProjectRow);
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  const list = await getPublishedProjects();
  return list.find((p) => p.slug === slug);
}

export async function getCertificationsList(): Promise<Certification[]> {
  const db = getDb();
  if (!db) return staticCertifications;
  try {
    const rows = await db
      .select()
      .from(certificationsTable)
      .orderBy(asc(certificationsTable.order));
    return rows.length ? rows.map(mapCertificationRow) : staticCertifications;
  } catch (err) {
    warn("getCertificationsList", err);
    return staticCertifications;
  }
}

export async function getExperiencesList(): Promise<TextItem[]> {
  const db = getDb();
  if (!db) return staticExperiences;
  try {
    const rows = await db
      .select()
      .from(experiencesTable)
      .orderBy(asc(experiencesTable.order));
    return rows.length
      ? rows.map((r) => ({ year: r.year, title: r.title, org: r.org, desc: r.desc }))
      : staticExperiences;
  } catch (err) {
    warn("getExperiencesList", err);
    return staticExperiences;
  }
}

/** Admin lists keep row ids for edit forms (public lists drop them). */
export async function getExperienceRowsAdmin() {
  const db = getDb();
  if (!db) return staticExperiences.map((s, i) => ({ id: -(i + 1), ...s, order: i }));
  const rows = await db
    .select()
    .from(experiencesTable)
    .orderBy(asc(experiencesTable.order));
  return rows.map((r) => ({ id: r.id, year: r.year, title: r.title, org: r.org, desc: r.desc, order: r.order }));
}

export async function getEducationRowsAdmin() {
  const db = getDb();
  if (!db) return staticEducations.map((s, i) => ({ id: -(i + 1), ...s, order: i }));
  const rows = await db
    .select()
    .from(educationsTable)
    .orderBy(asc(educationsTable.order));
  return rows.map((r) => ({ id: r.id, year: r.year, title: r.title, org: r.org, desc: r.desc, order: r.order }));
}

export async function getEducationsList(): Promise<TextItem[]> {
  const db = getDb();
  if (!db) return staticEducations;
  try {
    const rows = await db
      .select()
      .from(educationsTable)
      .orderBy(asc(educationsTable.order));
    return rows.length
      ? rows.map((r) => ({ year: r.year, title: r.title, org: r.org, desc: r.desc }))
      : staticEducations;
  } catch (err) {
    warn("getEducationsList", err);
    return staticEducations;
  }
}
