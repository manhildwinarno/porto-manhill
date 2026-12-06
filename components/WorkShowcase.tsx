"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import AgencyPrismLight from "@/components/ui/agency-prism-light";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Discipline, Project } from "@/lib/projects";

const FILTERS = [
  { value: "All", label: "All" },
  { value: "Engineering", label: "Engineer" },
  { value: "Visual", label: "Visual" },
  { value: "Physical", label: "Physical" },
] as const;

type Filter = "All" | Discipline;

// Round computed positions so server and client render the same string.
const round = (value: number) => Math.round(value * 1000) / 1000;

/**
 * Work showcase. One project at a time: an elliptical index of project
 * names on the left, the active project's copy and documentation on the
 * right. Adapted from the Cathedral awards section (light layer and the
 * orbital name selector only); the award data, accordions and embedded
 * font are not used.
 */
export default function WorkShowcase({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [activeSlug, setActiveSlug] = useState(() => projects[0]?.slug ?? "");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () =>
      filter === "All"
        ? projects
        : projects.filter((project) => project.discipline === filter),
    [projects, filter],
  );

  const activeIndex = Math.max(
    0,
    filtered.findIndex((project) => project.slug === activeSlug),
  );
  const active = filtered[activeIndex];

  const media = useMemo(() => {
    if (!active) return [];
    return active.media?.length ? active.media : [active.cover];
  }, [active]);

  const photo = Math.min(photoIndex, Math.max(0, media.length - 1));

  const selectProject = useCallback((slug: string) => {
    setActiveSlug(slug);
    setPhotoIndex(0);
    setViewerOpen(false);
  }, []);

  const changeFilter = (value: Filter) => {
    setFilter(value);
    const next =
      value === "All"
        ? projects
        : projects.filter((project) => project.discipline === value);
    if (!next.some((project) => project.slug === activeSlug)) {
      setActiveSlug(next[0]?.slug ?? "");
      setPhotoIndex(0);
      setViewerOpen(false);
    }
  };

  const move = useCallback(
    (direction: 1 | -1) => {
      if (filtered.length < 2) return;
      const base = filtered.findIndex(
        (project) => project.slug === activeSlug,
      );
      const from = base < 0 ? 0 : base;
      const next = (from + direction + filtered.length) % filtered.length;
      selectProject(filtered[next].slug);
    },
    [filtered, activeSlug, selectProject],
  );

  const onOrbitKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  };

  // Keep the active name centred in the mobile rail without moving the page.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const item = rail.querySelector<HTMLElement>('[data-active="true"]');
    if (!item) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({
      left: item.offsetLeft - rail.clientWidth / 2 + item.clientWidth / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [active?.slug]);

  if (!active) return null;

  const count = filtered.length;

  return (
    <section
      id="work"
      aria-label="Selected work"
      className="relative z-10 overflow-hidden bg-black text-white"
    >
      <AgencyPrismLight
        color="#cdf22b"
        lightColor="#ffffed"
        intensity={0.55}
        opacity={0.32}
        speed={0.22}
        grain={0.14}
        origin={{ x: 0.58, y: 0.32 }}
        maxFPS={30}
        fadeEdges
      />

      <div className="relative z-10 mx-auto max-w-[1600px] px-4 py-14 md:px-8 md:py-20">
        <h2 className="sr-only">Selected work</h2>

        {/* Navigation + discipline filter. No eyebrow, no counts. */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-none items-center gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={count < 2}
              aria-label="Previous project"
              className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B] disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              disabled={count < 2}
              aria-label="Next project"
              className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B] disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Filter by discipline"
            className="flex min-w-0 items-center gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-8"
          >
            {FILTERS.map((item) => {
              const selected = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => changeFilter(item.value)}
                  className={`relative flex-none pb-2 text-xs transition-colors md:text-sm ${
                    selected
                      ? "text-white"
                      : "text-white/45 hover:text-white/70"
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#CDF22B] transition-opacity ${
                      selected ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-10 md:mt-12 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:items-center xl:gap-16">
          {/* Orbital project index, desktop */}
          <div
            role="group"
            aria-label="Projects"
            onKeyDown={onOrbitKeyDown}
            className="relative hidden h-[500px] xl:block"
          >
            {filtered.map((project, index) => {
              const slot = (index - activeIndex + count) % count;
              const theta = (slot * 2 * Math.PI) / count;
              const x = 62 + 30 * Math.cos(theta);
              const y = 50 + 35 * Math.sin(theta);
              const rotate = -16 * Math.sin(theta);
              const selected = project.slug === active.slug;
              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => selectProject(project.slug)}
                  aria-current={selected ? "true" : undefined}
                  data-active={selected}
                  className={`work-orbit-item absolute max-w-[260px] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap tracking-[0.01em] transition-colors ${
                    selected
                      ? "text-[clamp(1.35rem,1.6vw,1.85rem)] font-medium leading-tight text-[#CDF22B]"
                      : "text-[13px] text-white/45 hover:text-white/80"
                  }`}
                  style={{
                    left: `${round(x)}%`,
                    top: `${round(y)}%`,
                    transform: `translate(-50%, -50%) rotate(${round(rotate)}deg)`,
                    zIndex: selected ? 2 : 1,
                  }}
                >
                  {project.title}
                </button>
              );
            })}
          </div>

          {/* Mobile project rail */}
          <div
            ref={railRef}
            role="group"
            aria-label="Projects"
            className="-mx-4 flex snap-x gap-6 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:hidden"
          >
            {filtered.map((project) => {
              const selected = project.slug === active.slug;
              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => selectProject(project.slug)}
                  aria-current={selected ? "true" : undefined}
                  data-active={selected}
                  className={`shrink-0 snap-center whitespace-nowrap transition-colors ${
                    selected
                      ? "text-xl text-[#CDF22B]"
                      : "text-lg text-white/45 hover:text-white/70"
                  }`}
                >
                  {project.title}
                </button>
              );
            })}
          </div>

          {/* Active project */}
          <div className="min-w-0">
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {active.year} {active.discipline}: {active.title}
            </p>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <p className="text-sm text-white/45">
                {active.year} · {active.discipline}
              </p>
              <Link
                href={`/project/${active.slug}`}
                aria-label={`Open ${active.title} case study`}
                className="group flex size-12 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-[#CDF22B] hover:bg-[#CDF22B] hover:text-black"
              >
                <ArrowUpRight
                  className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <h3
              key={active.slug}
              className="work-detail mt-2 text-balance text-[clamp(2.4rem,4.8vw,4.8rem)] font-medium leading-[0.92] tracking-[-0.045em]"
            >
              {active.title}
            </h3>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/60 md:text-lg">
              {active.tldr}
            </p>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                aria-label={`View ${active.title} documentation, image ${photo + 1} of ${media.length}`}
                className="group relative block aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950"
              >
                <Image
                  key={media[photo]}
                  src={media[photo]}
                  alt={`${active.title} documentation`}
                  fill
                  sizes="(max-width: 1279px) 100vw, 50vw"
                  className="work-photo object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-white/10 ring-inset"
                />
              </button>

              {media.length > 1 ? (
                <div
                  role="group"
                  aria-label={`${active.title} photos`}
                  className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {media.map((src, index) => {
                    const selected = index === photo;
                    return (
                      <button
                        key={`${src}-${index}`}
                        type="button"
                        onClick={() => setPhotoIndex(index)}
                        aria-label={`Show photo ${index + 1} of ${media.length}`}
                        aria-pressed={selected}
                        className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition ${
                          selected
                            ? "border-[#CDF22B] opacity-100"
                            : "border-white/10 opacity-55 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={src}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
        <DialogContent className="max-w-[min(1200px,94vw)] gap-0 overflow-hidden border border-white/10 bg-black p-0 sm:max-w-[min(1200px,94vw)]">
          <DialogTitle className="sr-only">
            {active.title} documentation
          </DialogTitle>
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={media[photo]}
              alt={`${active.title} documentation, full view`}
              fill
              sizes="94vw"
              className="object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
