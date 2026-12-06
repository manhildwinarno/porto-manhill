"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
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

// Round computed angles so server and client render the exact same attribute.
const round = (value: number) => Math.round(value * 1000) / 1000;
const modulo = (value: number, length: number) =>
  ((value % length) + length) % length;

/**
 * Work showcase. One project at a time: a left-clipped circular dial of
 * project names on the left, the active project's copy and documentation
 * on the right. Adapted from the Cathedral awards section (light layer and
 * wheel geometry only); awards data, accordions, and embedded font are omitted.
 */
export default function WorkShowcase({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [turn, setTurn] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);

  const dialRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () =>
      filter === "All"
        ? projects
        : projects.filter((project) => project.discipline === filter),
    [projects, filter],
  );

  const count = filtered.length;
  const activeIndex = count ? modulo(turn, count) : 0;
  const active = filtered[activeIndex];

  const media = useMemo(() => {
    if (!active) return [];
    return active.media?.length ? active.media : [active.cover];
  }, [active]);

  const photo = Math.min(photoIndex, Math.max(0, media.length - 1));

  const move = useCallback(
    (direction: 1 | -1) => {
      if (count < 2) return;
      setTurn((prev) => prev + direction);
      setPhotoIndex(0);
      setViewerOpen(false);
    },
    [count],
  );

  const moveRef = useRef(move);
  useEffect(() => {
    moveRef.current = move;
  }, [move]);

  const selectIndex = useCallback(
    (targetIndex: number) => {
      if (!count) return;
      let delta = modulo(targetIndex - activeIndex, count);
      if (delta > count / 2) delta -= count;
      setTurn((prev) => prev + delta);
      setPhotoIndex(0);
      setViewerOpen(false);
    },
    [activeIndex, count],
  );

  const changeFilter = (value: Filter) => {
    setFilter(value);
    setTurn(0);
    setPhotoIndex(0);
    setViewerOpen(false);
  };

  const onDialKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    }
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    }
  };

  // Cycle projects on wheel ONLY when cursor is inside the circular dial area.
  useEffect(() => {
    const element = dialRef.current;
    if (!element || count < 2) return;

    let accumulated = 0;
    let last = 0;
    let lastEvent = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX;
      if (!delta) return;

      event.preventDefault();
      event.stopPropagation();
      const now = performance.now();
      if (now - last < 220) return;
      if (now - lastEvent > 200) accumulated = 0;
      lastEvent = now;

      accumulated +=
        delta * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? 500 : 1);
      if (Math.abs(accumulated) >= 35) {
        moveRef.current(Math.sign(accumulated) > 0 ? 1 : -1);
        accumulated = 0;
        last = now;
      }
    };

    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [count]);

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

  // Use a continuous 360deg wheel when enough projects fill the arc; switch to
  // a compact arc for small filtered subsets so no item hides behind the clip.
  const fullWheel = count >= 8;
  const step = fullWheel ? 360 / count : 22;
  const wheelTurn = fullWheel ? -turn * step : 0;

  const dialControls = (label: string, className = "") => (
    <div
      className={`flex items-center justify-between gap-4 border-t border-white/10 pt-4 ${className}`}
    >
      <span className="text-xs text-white/45">{label}</span>
      <div className="flex flex-none gap-2.5">
        <button
          type="button"
          onClick={() => move(-1)}
          disabled={count < 2}
          aria-label="Previous project"
          className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B] disabled:pointer-events-none disabled:opacity-30"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={count < 2}
          aria-label="Next project"
          className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B] disabled:pointer-events-none disabled:opacity-30"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <section
      id="work"
      aria-label="Selected work"
      className="relative z-10 scroll-mt-16 overflow-hidden bg-black text-white"
    >
      <AgencyPrismLight
        color="#cdf22b"
        lightColor="#ffffed"
        intensity={0.75}
        opacity={0.32}
        speed={0.22}
        grain={0.14}
        origin={{ x: 0.06, y: 0.52 }}
        maxFPS={30}
        fadeEdges
      />

      <div className="relative z-10 py-14 md:py-20">
        <h2 className="sr-only">Selected work</h2>

        {/* Discipline filter. No eyebrow, no counts. */}
        <div className="mx-auto max-w-[1600px] px-4 md:px-8">
          <div className="flex items-center justify-end gap-4 border-b border-white/10 pb-4">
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
                    className={`relative flex-none cursor-pointer pb-2 text-xs transition-colors md:text-sm ${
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
        </div>

        {/* Flush to left viewport edge so the wheel clips into a half-circle */}
        <div className="mx-auto mt-8 grid max-w-[1600px] gap-10 px-4 md:mt-10 md:px-8 xl:grid-cols-[490px_minmax(0,1fr)] xl:items-center xl:gap-14 xl:pl-0">
          {/* Left-clipped circular dial + bottom arrow controls, desktop */}
          <div className="hidden xl:block">
            <div
              ref={dialRef}
              role="group"
              aria-label="Projects"
              data-lenis-prevent
              onKeyDown={onDialKeyDown}
              className="work-dial relative h-[540px] cursor-pointer select-none overflow-hidden"
              style={
                {
                  "--work-dial-x": "-64px",
                  "--work-dial-y": "270px",
                  "--work-orbit": "260px",
                } as CSSProperties
              }
            >
              <div
                className="work-wheel absolute left-[var(--work-dial-x)] top-[var(--work-dial-y)] size-0"
                style={{ transform: `rotate(${round(wheelTurn)}deg)` }}
              >
                {filtered.map((project, index) => {
                  const selected = project.slug === active.slug;
                  let angle = index * step;
                  if (!fullWheel) {
                    let delta = modulo(index - activeIndex, count);
                    if (delta > count / 2) delta -= count;
                    angle = delta * step;
                  }
                  return (
                    <div
                      key={project.slug}
                      className="work-arm absolute size-0"
                      style={{ transform: `rotate(${round(angle)}deg)` }}
                    >
                      <button
                        type="button"
                        onClick={() => selectIndex(index)}
                        aria-current={selected ? "true" : undefined}
                        data-active={selected}
                        className={`work-orbit-item absolute left-[var(--work-orbit)] top-0 max-w-[235px] -translate-y-1/2 cursor-pointer truncate text-left tracking-[-0.02em] ${
                          selected
                            ? "translate-x-4 text-[clamp(1.35rem,1.65vw,1.85rem)] font-medium text-[#CDF22B]"
                            : "text-[15px] text-white/45 hover:text-white/80"
                        }`}
                      >
                        {project.title}
                      </button>
                    </div>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-[calc(var(--work-dial-x)+var(--work-orbit)-16px)] top-[calc(var(--work-dial-y)-3px)] size-1.5 rounded-full bg-[#CDF22B]"
              />
            </div>

            {dialControls("Scroll dial to browse projects.", "mt-2 pl-8")}
          </div>

          {/* Mobile project rail */}
          <div
            ref={railRef}
            role="group"
            aria-label="Projects"
            className="-mx-4 flex snap-x gap-6 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:hidden"
          >
            {filtered.map((project, index) => {
              const selected = project.slug === active.slug;
              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => selectIndex(index)}
                  aria-current={selected ? "true" : undefined}
                  data-active={selected}
                  className={`shrink-0 snap-center whitespace-nowrap transition-colors ${
                    selected
                      ? "text-xl font-medium text-[#CDF22B]"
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
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3.5">
              <p className="text-sm text-white/50">
                {active.year} · {active.discipline}
              </p>
              <Link
                href={`/project/${active.slug}`}
                className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#CDF22B] hover:bg-[#CDF22B] hover:text-black"
              >
                View case study
              </Link>
            </div>

            <h3
              key={active.slug}
              className="work-detail mt-4 text-balance text-[clamp(2.4rem,4.6vw,4.6rem)] font-medium leading-[0.94] tracking-[-0.045em]"
            >
              <Link
                href={`/project/${active.slug}`}
                className="transition-colors hover:text-[#CDF22B]"
              >
                {active.title}
              </Link>
            </h3>

            <p className="mt-3 max-w-lg text-base leading-relaxed text-white/60 md:text-lg">
              {active.tldr}
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                aria-label={`View ${active.title} documentation, image ${photo + 1} of ${media.length}`}
                className="group relative block aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-zinc-950"
              >
                <Image
                  key={media[photo]}
                  src={media[photo]}
                  alt={`${active.title} documentation ${photo + 1}`}
                  fill
                  sizes="(max-width: 1279px) 100vw, 55vw"
                  className="work-photo object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                />
              </button>

              {media.length > 1 && (
                <div
                  role="group"
                  aria-label={`${active.title} photos`}
                  className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {media.map((src, index) => {
                    const selected = index === photo;
                    return (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setPhotoIndex(index)}
                        aria-label={`Show photo ${index + 1} of ${media.length}`}
                        aria-pressed={selected}
                        className={`relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition ${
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
              )}
            </div>

            {dialControls("Swipe or tap to browse.", "mt-6 xl:hidden")}
          </div>
        </div>
      </div>

      {/* Lightbox: full documentation image without cropping */}
      <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
        <DialogContent className="max-w-[min(1200px,94vw)] gap-0 overflow-hidden border border-white/10 bg-black p-0 sm:max-w-[min(1200px,94vw)]">
          <DialogTitle className="sr-only">
            {active.title} documentation
          </DialogTitle>
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={media[photo]}
              alt={`${active.title} documentation ${photo + 1}`}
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
