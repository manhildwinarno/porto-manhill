"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_NOW_PUBLISHED, NOW_STATUS_MAX, NOW_TITLE_MAX } from "@/lib/now-config";

const labelCls = "mb-1.5 block text-sm font-medium text-white/70";
const hintCls = "mt-1.5 text-xs leading-relaxed text-white/40";
const inputCls =
  "flex h-9 w-full min-w-0 rounded-lg border border-input/60 bg-white/[0.03] px-2.5 text-sm text-white outline-none placeholder:text-white/30 focus-visible:border-[#FF5A1F]";

export type NowProjectOption = {
  slug: string;
  title: string;
  published: boolean;
  cover: string;
  media: string[];
  demoUrl?: string;
};

export type NowEntryFormInitial = {
  id?: number;
  title: string;
  statusLabel: string;
  projectSlug: string | null;
  windowSrc: string;
  boardSrc: string;
  liveUrl: string | null;
  order?: number;
  published?: boolean;
};

export default function NowEntryForm({
  action,
  initial,
  projects,
  publishLocked = false,
  submitLabel = "Save entry",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: NowEntryFormInitial;
  projects: NowProjectOption[];
  publishLocked?: boolean;
  submitLabel?: string;
}) {
  const initialProject = initial?.projectSlug;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [statusLabel, setStatusLabel] = useState(initial?.statusLabel ?? "");
  const [projectSlug, setProjectSlug] = useState(
    initialProject && projects.some((p) => p.slug === initialProject) ? initialProject : "",
  );
  const [windowSrc, setWindowSrc] = useState(initial?.windowSrc ?? "");
  const [boardSrc, setBoardSrc] = useState(initial?.boardSrc ?? "");
  const [liveUrl, setLiveUrl] = useState(initial?.liveUrl ?? "");

  const selectedProject = projects.find((p) => p.slug === projectSlug);
  const windowPreview = windowSrc.trim();
  const boardPreview = boardSrc.trim();

  const fillFromProject = () => {
    if (!selectedProject) return;
    const wordmark = selectedProject.title.trim().split(/\s+/)[0]?.slice(0, NOW_TITLE_MAX) ?? "";
    setTitle(wordmark);
    setWindowSrc(selectedProject.media[0] ?? selectedProject.cover ?? "");
    setBoardSrc(selectedProject.media[1] ?? selectedProject.cover ?? "");
    setLiveUrl(selectedProject.demoUrl ?? "");
  };

  return (
    <form action={action} className="space-y-6">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="title" className={labelCls}>
            Wordmark title *
          </label>
          <Input
            id="title"
            name="title"
            required
            maxLength={NOW_TITLE_MAX}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="SASSY"
            autoComplete="off"
          />
          <p className={hintCls}>
            3-6 huruf paling kuat. Maks {NOW_TITLE_MAX} karakter; ukuran menyesuaikan otomatis.
          </p>
        </div>
        <div>
          <label htmlFor="statusLabel" className={labelCls}>
            Status label *
          </label>
          <Input
            id="statusLabel"
            name="statusLabel"
            required
            maxLength={NOW_STATUS_MAX}
            value={statusLabel}
            onChange={(e) => setStatusLabel(e.target.value)}
            placeholder="Finalization"
            autoComplete="off"
          />
          <p className={hintCls}>Tampil di kanan header, di samping LED biru.</p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <label htmlFor="projectSlug" className={labelCls}>
          Link project (opsional)
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            id="projectSlug"
            name="projectSlug"
            value={projectSlug}
            onChange={(e) => setProjectSlug(e.target.value)}
            className={inputCls + " bg-[#0A0A0A] sm:flex-1"}
          >
            <option value="">Tanpa project</option>
            {projects.map((project) => (
              <option key={project.slug} value={project.slug}>
                {project.title}
                {project.published ? "" : " (draft)"}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            onClick={fillFromProject}
            disabled={!selectedProject}
          >
            Isi dari project
          </Button>
        </div>
        <p className={hintCls}>
          Project hanya dipakai untuk CTA “View case study”, muncul kalau project Published dan
          masih tertaut. Tombol “Isi dari project” menimpa judul, dua gambar, dan Live site dengan
          data project; Status, Order, dan Published tidak diubah.
        </p>
      </div>

      <div>
        <label htmlFor="windowSrc" className={labelCls}>
          Dashboard image URL *
        </label>
        <Input
          id="windowSrc"
          name="windowSrc"
          required
          value={windowSrc}
          onChange={(e) => setWindowSrc(e.target.value)}
          placeholder="https://res.cloudinary.com/…"
          autoComplete="off"
          spellCheck={false}
        />
        <p className={hintCls}>
          Window depan: screenshot dashboard asli, ditampilkan utuh (object-contain) di atas
          #0A0A0A.
        </p>
        {windowPreview ? (
          <div className="relative mt-3 aspect-[1918/882] w-full overflow-hidden rounded-lg border border-white/10 bg-[#0A0A0A]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={windowPreview}
              alt="Dashboard preview"
              className="h-full w-full object-contain"
            />
          </div>
        ) : null}
      </div>

      <div>
        <label htmlFor="boardSrc" className={labelCls}>
          PCB / board image URL *
        </label>
        <Input
          id="boardSrc"
          name="boardSrc"
          required
          value={boardSrc}
          onChange={(e) => setBoardSrc(e.target.value)}
          placeholder="https://res.cloudinary.com/…"
          autoComplete="off"
          spellCheck={false}
        />
        <p className={hintCls}>
          Schematic PCB: otomatis diberi duotone biru listrik + glow di home; pakai gambar
          schematic/board ber-kontras tinggi.
        </p>
        {boardPreview ? (
          <div className="relative mt-3 aspect-[1207/756] w-full overflow-hidden rounded-lg border border-white/10 bg-[#0A0A0A]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={boardPreview}
              alt="PCB preview"
              className="now-pcb h-full w-full object-contain"
            />
            <span aria-hidden="true" className="now-pcb-tint pointer-events-none absolute inset-0" />
          </div>
        ) : null}
      </div>

      <div>
        <label htmlFor="liveUrl" className={labelCls}>
          Live site URL (opsional)
        </label>
        <Input
          id="liveUrl"
          name="liveUrl"
          type="url"
          value={liveUrl}
          onChange={(e) => setLiveUrl(e.target.value)}
          placeholder="https://sassy.biz.id"
          autoComplete="off"
          spellCheck={false}
        />
        <p className={hintCls}>
          Tombol “Live site” membuka tab baru. Kosongkan untuk menyembunyikan tombol.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-[160px_1fr] md:items-start">
        <div>
          <label htmlFor="order" className={labelCls}>
            Order
          </label>
          <Input id="order" name="order" type="number" defaultValue={initial?.order ?? 0} />
          <p className={hintCls}>Kecil → besar; entri pertama jadi rig awal.</p>
        </div>
        <div className="md:pt-1">
          <label
            htmlFor="published"
            className={
              "flex items-center gap-2.5 text-sm font-medium " +
              (publishLocked ? "cursor-not-allowed text-white/45" : "cursor-pointer text-white/80")
            }
          >
            <input
              id="published"
              name="published"
              type="checkbox"
              defaultChecked={initial?.published ?? false}
              disabled={publishLocked}
              className="size-4 accent-[#FF5A1F] disabled:cursor-not-allowed disabled:opacity-40"
            />
            Published di home
          </label>
          <p className={hintCls}>
            {publishLocked
              ? `Kuota ${MAX_NOW_PUBLISHED} entri Published penuh. Jadikan entri lain draft dulu untuk mem-publish ini.`
              : `Maksimal ${MAX_NOW_PUBLISHED} entri Published. Draft tidak pernah tampil di home.`}
          </p>
        </div>
      </div>

      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
    </form>
  );
}
