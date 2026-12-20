"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  certificationsTable,
  educationsTable,
  experiencesTable,
  nowEntriesTable,
  projectsTable,
} from "@/lib/db/schema";
import { NOW_STATUS_MAX, NOW_TITLE_MAX, MAX_NOW_PUBLISHED } from "@/lib/now-config";
import {
  checkCredentials,
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
  verifySessionToken,
} from "@/lib/studio-auth";
import {
  CONTEXT_TAGS,
  CRAFT_TAGS_BY_DISCIPLINE,
  type ContextTag,
  type CraftTag,
  type Discipline,
  type ProjectLinks,
} from "@/lib/projects";

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
};
const list = (fd: FormData, key: string) =>
  fd.getAll(key).map((v) => String(v).trim()).filter(Boolean);
const lines = (v: string) => v.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
const intOr = (v: string, d = 0) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : d;
};
const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

async function requireAdmin() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!(await verifySessionToken(token))) redirect("/studio/login");
}

function requireDb() {
  const db = getDb();
  if (!db) redirect("/studio?error=db");
  return db!;
}

function revalidateContent(slug?: string) {
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/project/${slug}`);
  revalidatePath("/studio", "layout");
  revalidatePath("/sitemap.xml");
}

// ---- Auth ----

// Online brute-force throttle for the single admin password. In-memory per
// server instance (serverless instances are ephemeral, so this raises the
// cost of guessing rather than guaranteeing a global limit — the real
// backstop remains a long random ADMIN_PASSWORD in env).
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

async function loginAttemptKey(username: string): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  return `${ip}|${username.toLowerCase()}`;
}

function loginRateLimited(key: string): boolean {
  const entry = loginAttempts.get(key);
  return Boolean(entry && entry.count >= LOGIN_MAX_FAILURES && entry.resetAt > Date.now());
}

function recordLoginFailure(key: string) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
  // Bound map growth on long-lived instances.
  if (loginAttempts.size > 5000) {
    for (const [k, v] of loginAttempts) {
      if (v.resetAt <= now) loginAttempts.delete(k);
    }
  }
}

function safeStudioPath(next: string): string {
  return next === "/studio" || next.startsWith("/studio/") ? next : "/studio";
}

export async function loginAction(
  _prev: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  const username = str(formData, "username");
  const password = str(formData, "password");
  const next = str(formData, "next") || "/studio";
  const attemptKey = await loginAttemptKey(username);
  if (loginRateLimited(attemptKey)) {
    return "Too many failed attempts. Try again later.";
  }
  if (!(await checkCredentials(username, password))) {
    recordLoginFailure(attemptKey);
    // Small constant delay on failure slows password guessing.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return "Invalid credentials.";
  }
  loginAttempts.delete(attemptKey);
  const token = await createSessionToken();
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE,
  });
  redirect(safeStudioPath(next));
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
  redirect("/studio/login");
}

// ---- Projects ----

export async function saveProject(formData: FormData) {
  await requireAdmin();
  const db = requireDb();

  const idRaw = str(formData, "id");
  const id = idRaw ? parseInt(idRaw, 10) : NaN;
  const title = str(formData, "title");
  const discipline = (str(formData, "discipline") || "Engineering") as Discipline;
  const allowedCraft = CRAFT_TAGS_BY_DISCIPLINE[discipline] ?? [];
  const craft = list(formData, "craft").filter((c) =>
    allowedCraft.includes(c as CraftTag),
  ) as CraftTag[];
  const context = list(formData, "context").filter((c) =>
    CONTEXT_TAGS.includes(c as ContextTag),
  ) as ContextTag[];
  const slug = slugify(str(formData, "slug") || title) || `project-${Date.now()}`;
  const media = lines(str(formData, "media"));
  const cover = str(formData, "cover") || media[0] || "";

  const links: ProjectLinks = {};
  for (const k of ["demo", "repo", "repo2", "video", "video2"] as const) {
    const v = str(formData, k);
    if (v) links[k] = v;
  }

  const caseStudy: Record<string, string> = {};
  for (const k of ["problem", "intent", "hardware", "build", "process", "stack", "results"]) {
    const v = str(formData, `case_${k}`);
    if (v) caseStudy[k] = v;
  }

  const values = {
    slug,
    title,
    discipline,
    year: str(formData, "year"),
    role: str(formData, "role"),
    tldr: str(formData, "tldr"),
    cover,
    media,
    craft,
    context,
    stack: str(formData, "stack").split(",").map((s) => s.trim()).filter(Boolean),
    caseStudy,
    links: Object.keys(links).length ? links : null,
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    order: intOr(str(formData, "order"), 0),
    updatedAt: new Date(),
  };

  if (Number.isFinite(id)) {
    await db.update(projectsTable).set(values).where(eq(projectsTable.id, id));
  } else {
    await db
      .insert(projectsTable)
      .values({ ...values, caseStudy, links: values.links })
      .onConflictDoUpdate({ target: projectsTable.slug, set: values });
  }

  revalidateContent(slug);
  redirect("/studio/projects?saved=1");
}

export async function deleteProject(formData: FormData) {
  await requireAdmin();
  const db = requireDb();
  const slug = str(formData, "slug");
  const id = parseInt(str(formData, "id"), 10);
  if (slug) {
    await db.delete(projectsTable).where(eq(projectsTable.slug, slug));
  } else if (Number.isFinite(id)) {
    await db.delete(projectsTable).where(eq(projectsTable.id, id));
  } else {
    redirect("/studio/projects");
  }
  revalidateContent(slug || undefined);
  redirect("/studio/projects?saved=1");
}

// ---- Certifications ----

export async function saveCertification(formData: FormData) {
  await requireAdmin();
  const db = requireDb();
  const idRaw = str(formData, "id");
  const id = idRaw ? parseInt(idRaw, 10) : NaN;
  const issuer = str(formData, "issuer");
  const ghost =
    str(formData, "ghost") || (issuer.split(/\s+/)[0] ?? "").toUpperCase();
  const values = {
    src: str(formData, "src"),
    title: str(formData, "title"),
    issuer,
    year: str(formData, "year"),
    ghost,
    caption: str(formData, "caption"),
    order: intOr(str(formData, "order"), 0),
    updatedAt: new Date(),
  };
  if (Number.isFinite(id)) {
    await db.update(certificationsTable).set(values).where(eq(certificationsTable.id, id));
  } else {
    await db.insert(certificationsTable).values(values);
  }
  revalidateContent();
  redirect("/studio/certifications?saved=1");
}

export async function deleteCertification(formData: FormData) {
  await requireAdmin();
  const db = requireDb();
  const id = parseInt(str(formData, "id"), 10);
  if (!Number.isFinite(id)) redirect("/studio/certifications");
  await db.delete(certificationsTable).where(eq(certificationsTable.id, id));
  revalidateContent();
  redirect("/studio/certifications?saved=1");
}

// ---- Currently Working (Rig Bench) ----

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isImageUrl(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  return isHttpUrl(value);
}

export async function saveNowEntry(formData: FormData) {
  await requireAdmin();
  const db = requireDb();

  const idRaw = str(formData, "id");
  const id = idRaw ? parseInt(idRaw, 10) : NaN;
  const editing = Number.isFinite(id);
  const target = editing ? `/studio/now/${id}/edit` : "/studio/now/new";

  const title = str(formData, "title");
  const statusLabel = str(formData, "statusLabel");
  const windowSrc = str(formData, "windowSrc");
  const boardSrc = str(formData, "boardSrc");
  const liveUrl = str(formData, "liveUrl");
  const projectSlugRaw = str(formData, "projectSlug");
  const published = formData.get("published") === "on";
  const order = intOr(str(formData, "order"), 0);

  if (
    !title ||
    !statusLabel ||
    !windowSrc ||
    !boardSrc ||
    title.length > NOW_TITLE_MAX ||
    statusLabel.length > NOW_STATUS_MAX
  ) {
    redirect(`${target}?error=fields`);
  }
  if (!isImageUrl(windowSrc) || !isImageUrl(boardSrc) || (liveUrl && !isHttpUrl(liveUrl))) {
    redirect(`${target}?error=url`);
  }

  const projectSlug: string | null = projectSlugRaw || null;
  if (projectSlug) {
    const projectRows = await db
      .select({ slug: projectsTable.slug })
      .from(projectsTable)
      .where(eq(projectsTable.slug, projectSlug));
    if (!projectRows.length) redirect(`${target}?error=project`);
  }

  if (published) {
    const publishedRows = await db
      .select({ id: nowEntriesTable.id })
      .from(nowEntriesTable)
      .where(eq(nowEntriesTable.published, true));
    const others = publishedRows.filter((row) => !editing || row.id !== id).length;
    if (others >= MAX_NOW_PUBLISHED) redirect(`${target}?error=limit`);
  }

  const values = {
    title,
    statusLabel,
    projectSlug,
    windowSrc,
    boardSrc,
    liveUrl: liveUrl || null,
    order,
    published,
    updatedAt: new Date(),
  };

  if (editing) {
    await db.update(nowEntriesTable).set(values).where(eq(nowEntriesTable.id, id));
  } else {
    await db.insert(nowEntriesTable).values(values);
  }

  revalidateContent();
  redirect("/studio/now?saved=1");
}

export async function deleteNowEntry(formData: FormData) {
  await requireAdmin();
  const db = requireDb();
  const id = parseInt(str(formData, "id"), 10);
  if (!Number.isFinite(id)) redirect("/studio/now");
  await db.delete(nowEntriesTable).where(eq(nowEntriesTable.id, id));
  revalidateContent();
  redirect("/studio/now?saved=deleted");
}

// ---- Experience / Education (shared text-item shape) ----

async function saveTextItem(
  formData: FormData,
  kind: "experience" | "education",
) {
  await requireAdmin();
  const db = requireDb();
  const idRaw = str(formData, "id");
  const id = idRaw ? parseInt(idRaw, 10) : NaN;
  const values = {
    year: str(formData, "year"),
    title: str(formData, "title"),
    org: str(formData, "org"),
    desc: str(formData, "desc"),
    order: intOr(str(formData, "order"), 0),
    updatedAt: new Date(),
  };
  const listPath = kind === "experience" ? "/studio/experience" : "/studio/education";
  if (kind === "experience") {
    if (id > 0) await db.update(experiencesTable).set(values).where(eq(experiencesTable.id, id));
    else await db.insert(experiencesTable).values(values);
  } else {
    if (id > 0) await db.update(educationsTable).set(values).where(eq(educationsTable.id, id));
    else await db.insert(educationsTable).values(values);
  }
  revalidateContent();
  redirect(`${listPath}?saved=1`);
}

async function deleteTextItem(formData: FormData, kind: "experience" | "education") {
  await requireAdmin();
  const db = requireDb();
  const id = parseInt(str(formData, "id"), 10);
  const listPath = kind === "experience" ? "/studio/experience" : "/studio/education";
  if (id > 0) {
    if (kind === "experience") await db.delete(experiencesTable).where(eq(experiencesTable.id, id));
    else await db.delete(educationsTable).where(eq(educationsTable.id, id));
  }
  revalidateContent();
  redirect(`${listPath}?saved=1`);
}

export async function saveExperience(formData: FormData) {
  return saveTextItem(formData, "experience");
}
export async function deleteExperience(formData: FormData) {
  return deleteTextItem(formData, "experience");
}
export async function saveEducation(formData: FormData) {
  return saveTextItem(formData, "education");
}
export async function deleteEducation(formData: FormData) {
  return deleteTextItem(formData, "education");
}
