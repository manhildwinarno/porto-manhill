"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CONTEXT_TAGS,
  CRAFT_TAGS_BY_DISCIPLINE,
  type ContextTag,
  type CraftTag,
  type Discipline,
  type Project,
} from "@/lib/projects";

const labelCls = "mb-1.5 block text-sm font-medium text-white/70";
const inputCls =
  "flex h-9 w-full min-w-0 rounded-lg border border-input/60 bg-white/[0.03] px-2.5 text-sm text-white outline-none placeholder:text-white/30 focus-visible:border-[#FF5A1F]";
const areaCls =
  "w-full min-w-0 rounded-lg border border-input/60 bg-white/[0.03] px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/30 focus-visible:border-[#FF5A1F]";

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export default function ProjectForm({
  action,
  initial,
  dbId,
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: Project;
  dbId?: number;
}) {
  const [discipline, setDiscipline] = useState<Discipline>(initial?.discipline ?? "Engineering");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [cover, setCover] = useState(initial?.cover ?? "");
  const [media, setMedia] = useState((initial?.media ?? []).join("\n"));
  const slugTouched = useRef(Boolean(initial?.slug));

  const craftOptions = CRAFT_TAGS_BY_DISCIPLINE[discipline];
  const mediaLines = media.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

  return (
    <form action={action} className="space-y-6">
      {dbId ? <input type="hidden" name="id" value={dbId} /> : null}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="title" className={labelCls}>Title *</label>
          <Input
            id="title"
            name="title"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched.current) setSlug(slugify(e.target.value));
            }}
          />
        </div>
        <div>
          <label htmlFor="slug" className={labelCls}>Slug *</label>
          <Input
            id="slug"
            name="slug"
            required
            value={slug}
            onChange={(e) => {
              slugTouched.current = true;
              setSlug(e.target.value);
            }}
          />
        </div>
        <div>
          <label htmlFor="discipline" className={labelCls}>Discipline *</label>
          <select
            id="discipline"
            name="discipline"
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value as Discipline)}
            className={inputCls + " bg-[#0A0A0A]"}
          >
            <option value="Engineering">Engineering</option>
            <option value="Visual">Visual</option>
            <option value="Physical">Physical</option>
          </select>
        </div>
        <div>
          <label htmlFor="year" className={labelCls}>Year *</label>
          <Input id="year" name="year" required defaultValue={initial?.year} placeholder="2026" />
        </div>
        <div>
          <label htmlFor="role" className={labelCls}>Role *</label>
          <Input id="role" name="role" required defaultValue={initial?.role} />
        </div>
        <div>
          <label htmlFor="order" className={labelCls}>Order</label>
          <Input id="order" name="order" type="number" defaultValue={initial?.order ?? 0} />
        </div>
      </div>

      <div>
        <label htmlFor="tldr" className={labelCls}>TL;DR *</label>
        <textarea id="tldr" name="tldr" required rows={2} defaultValue={initial?.tldr} className={areaCls} />
      </div>

      <div>
        <label htmlFor="cover" className={labelCls}>Cover URL (Cloudinary) *</label>
        <Input
          id="cover"
          name="cover"
          required
          value={cover}
          onChange={(e) => setCover(e.target.value)}
          placeholder="https://res.cloudinary.com/…"
        />
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="Cover preview" className="mt-3 h-36 w-full rounded-lg border border-white/10 bg-[#0A0A0A] object-contain" />
        ) : null}
      </div>

      <div>
        <label htmlFor="media" className={labelCls}>
          Gallery URLs — satu URL per baris, urutan tampilan mengikuti urutan baris
        </label>
        <textarea
          id="media"
          name="media"
          rows={5}
          value={media}
          onChange={(e) => setMedia(e.target.value)}
          className={areaCls}
          placeholder={"https://res.cloudinary.com/…/foto-1.jpg\nhttps://res.cloudinary.com/…/foto-2.jpg"}
        />
        {mediaLines.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {mediaLines.slice(0, 8).map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt="" className="h-14 w-24 rounded-md border border-white/10 bg-[#0A0A0A] object-contain" />
            ))}
          </div>
        ) : null}
      </div>

      <fieldset>
        <legend className={labelCls}>Craft tags</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {craftOptions.map((tag: CraftTag) => (
            <label key={tag} className="flex cursor-pointer items-center gap-2 text-sm text-white/75">
              <input
                type="checkbox"
                name="craft"
                value={tag}
                defaultChecked={initial?.craft.includes(tag)}
                className="size-4 accent-[#FF5A1F]"
              />
              {tag}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={labelCls}>Context tags</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {CONTEXT_TAGS.map((tag: ContextTag) => (
            <label key={tag} className="flex cursor-pointer items-center gap-2 text-sm text-white/75">
              <input
                type="checkbox"
                name="context"
                value={tag}
                defaultChecked={initial?.context.includes(tag)}
                className="size-4 accent-[#FF5A1F]"
              />
              {tag}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="stack" className={labelCls}>Stack / tools (pisahkan koma)</label>
        <Input id="stack" name="stack" defaultValue={initial?.stack.join(", ")} placeholder="Next.js, Tailwind CSS, ESP32" />
      </div>

      <fieldset className="rounded-xl border border-white/10 p-4">
        <legend className="px-1 text-sm font-semibold text-white">Links (opsional)</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="demo" className={labelCls}>Live site URL</label>
            <Input id="demo" name="demo" defaultValue={initial?.links?.demo ?? ""} />
          </div>
          <div>
            <label htmlFor="video" className={labelCls}>Video URL</label>
            <Input id="video" name="video" defaultValue={initial?.links?.video ?? ""} />
          </div>
          <div>
            <label htmlFor="repo" className={labelCls}>Repository URL</label>
            <Input id="repo" name="repo" defaultValue={initial?.links?.repo ?? ""} />
          </div>
          <div>
            <label htmlFor="repo2" className={labelCls}>Repository 2 (firmware/OTA)</label>
            <Input id="repo2" name="repo2" defaultValue={initial?.links?.repo2 ?? ""} />
          </div>
          <div>
            <label htmlFor="video2" className={labelCls}>Video 2 URL</label>
            <Input id="video2" name="video2" defaultValue={initial?.links?.video2 ?? ""} />
          </div>
        </div>
      </fieldset>

      <fieldset className="rounded-xl border border-white/10 p-4">
        <legend className="px-1 text-sm font-semibold text-white">Case study</legend>
        <div className="space-y-4">
          {(
            [
              ["problem", "Problem (Engineering / Physical)"],
              ["intent", "Intent (Visual)"],
              ["hardware", "Hardware & BOM (Physical)"],
              ["build", "Build"],
              ["process", "Process (Visual)"],
              ["stack", "Stack (Engineering)"],
              ["results", "Results *"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`case_${key}`} className={labelCls}>{label}</label>
              <textarea
                id={`case_${key}`}
                name={`case_${key}`}
                rows={3}
                defaultValue={initial?.caseStudy[key] ?? ""}
                className={areaCls}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-white/80">
          <input type="checkbox" name="published" defaultChecked={initial?.published ?? true} className="size-4 accent-[#FF5A1F]" />
          Published
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-white/80">
          <input type="checkbox" name="featured" defaultChecked={initial?.featured ?? false} className="size-4 accent-[#FF5A1F]" />
          Featured
        </label>
      </div>

      <Button type="submit" size="lg">
        Save project
      </Button>
    </form>
  );
}
