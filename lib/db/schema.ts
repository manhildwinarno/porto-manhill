import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// Studio content tables. JSONB columns mirror the typed shapes in
// lib/projects.ts / lib/certifications.ts so the store can map rows 1:1.

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  discipline: text("discipline").notNull(),
  year: text("year").notNull(),
  role: text("role").notNull(),
  tldr: text("tldr").notNull(),
  cover: text("cover").notNull(),
  media: jsonb("media").$type<string[]>().notNull().default([]),
  craft: jsonb("craft").$type<string[]>().notNull().default([]),
  context: jsonb("context").$type<string[]>().notNull().default([]),
  stack: jsonb("stack").$type<string[]>().notNull().default([]),
  caseStudy: jsonb("case_study")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  links: jsonb("links").$type<Record<string, string>>(),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(false),
  order: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const certificationsTable = pgTable("certifications", {
  id: serial("id").primaryKey(),
  src: text("src").notNull(),
  title: text("title").notNull(),
  issuer: text("issuer").notNull(),
  year: text("year").notNull(),
  ghost: text("ghost").notNull().default(""),
  caption: text("caption").notNull().default(""),
  order: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const experiencesTable = pgTable("experiences", {
  id: serial("id").primaryKey(),
  year: text("year").notNull(),
  title: text("title").notNull(),
  org: text("org").notNull(),
  desc: text("desc").notNull(),
  order: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const educationsTable = pgTable("educations", {
  id: serial("id").primaryKey(),
  year: text("year").notNull(),
  title: text("title").notNull(),
  org: text("org").notNull(),
  desc: text("desc").notNull(),
  order: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// Currently Working: Rig Bench entries. project_slug is a plain optional
// reference (no FK): deleting or drafting a project never removes the rig, it
// only hides the "View case study" CTA until the project is published again.
export const nowEntriesTable = pgTable("now_entries", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  statusLabel: text("status_label").notNull(),
  projectSlug: text("project_slug"),
  windowSrc: text("window_src").notNull(),
  boardSrc: text("board_src").notNull(),
  liveUrl: text("live_url"),
  order: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export type ProjectRow = typeof projectsTable.$inferSelect;
export type CertificationRow = typeof certificationsTable.$inferSelect;
export type ExperienceRow = typeof experiencesTable.$inferSelect;
export type EducationRow = typeof educationsTable.$inferSelect;
export type NowEntryRow = typeof nowEntriesTable.$inferSelect;
