"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/lib/projects";

gsap.registerPlugin(ScrollTrigger);

const FILTERS = [
  { key: "All", label: "All" },
  { key: "Engineering", label: "Engineer" },
  { key: "Visual", label: "Visual" },
  { key: "Physical", label: "Physical" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

// Asymmetric indent cycle (desktop) — editorial rhythm, no index numbers.
const INDENTS = ["lg:pl-0", "lg:pl-10", "lg:pl-5", "lg:pl-14"];

// Work: editorial index — giant title rows with a lime wipe on hover, and a
// sticky tilted preview card (hard lime offset shadow, matching the navbar
// preview language) that flips to the active row's project. Rows are direct
// links to the case study. Images render object-contain on a near-black
// matte so screenshots/posters are never cropped.
export default function WorkShowcase({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterKey>("All");
  const [activeSlug, setActiveSlug] = useState(projects[0]?.slug);
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const prefetchedRef = useRef(new Set<string>());

  // Viewport prefetch is disabled on the row links: the navbar fold
  // applies a 3D transform to the whole page stage, which projects these
  // far-below links into the viewport for an instant and made Next prefetch
  // every case study mid-animation (a first-open stall). Hover/focus
  // prefetch keeps the intent without the mass fetch.
  const prefetchProject = (slug: string) => {
    if (prefetchedRef.current.has(slug)) return;
    prefetchedRef.current.add(slug);
    router.prefetch(`/project/${slug}`);
  };

  const visible = useMemo(
    () =>
      filter === "All"
        ? projects
        : projects.filter((p) => p.discipline === filter),
    [filter, projects],
  );
  const active = visible.find((p) => p.slug === activeSlug) ?? visible[0];

  const pickFilter = (key: FilterKey) => {
    setFilter(key);
    const first =
      key === "All" ? projects[0] : projects.find((p) => p.discipline === key);
    if (first) setActiveSlug(first.slug);
  };

  // Entrance reveal (once) — skipped for reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".work-row",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.05,
          scrollTrigger: { trigger: listRef.current, start: "top 85%", once: true },
        },
      );
    }, listRef);
    return () => ctx.revert();
  }, []);

  // Preview card flips to the newly active project.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = previewRef.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { rotationX: 55, y: 14 },
      { rotationX: 0, y: 0, duration: 0.45, ease: "power3.out", transformPerspective: 900 },
    );
    return () => {
      tween.kill();
    };
  }, [activeSlug]);

  return (
    <section id="work" aria-label="Selected work" className="relative z-10 bg-black text-white">
      <div className="mx-auto max-w-[1600px] px-4 py-16 md:px-8 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
          <h2 className="text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.9] font-bold tracking-tighter">
            Work<span className="text-[#FF5A1F]">.</span>
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by discipline">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => pickFilter(f.key)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  filter === f.key
                    ? "border-[#FF5A1F] bg-[#FF5A1F] text-black"
                    : "border-white/20 text-white/60 hover:border-[#FF5A1F]/60 hover:text-[#FF5A1F]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <ul ref={listRef} className="flex flex-col">
            {visible.map((p, i) => (
              <li key={p.slug} className="work-row border-t border-white/10 first:border-t-0 last:border-b">
                <Link
                  href={`/project/${p.slug}`}
                  prefetch={false}
                  onMouseEnter={() => {
                    setActiveSlug(p.slug);
                    prefetchProject(p.slug);
                  }}
                  onFocus={() => {
                    setActiveSlug(p.slug);
                    prefetchProject(p.slug);
                  }}
                  className="group relative block overflow-hidden px-2 py-5 focus-visible:outline-none md:px-4 md:py-6"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-right scale-x-0 bg-[#FF5A1F] transition-transform duration-[350ms] ease-[cubic-bezier(.7,0,.2,1)] group-hover:origin-left group-hover:scale-x-100"
                  />
                  <span className={`relative z-10 block ${INDENTS[i % INDENTS.length]}`}>
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="text-3xl font-bold tracking-tighter text-white transition-all duration-300 group-hover:translate-x-2 group-hover:text-black md:text-5xl">
                        {p.title}
                      </span>
                      <span className="shrink-0 text-sm text-white/60 tabular-nums transition-colors group-hover:text-black/60">
                        {p.year} · {p.discipline}
                      </span>
                    </span>
                    <span className="mt-2 block max-w-[52ch] text-sm leading-relaxed text-white/50 transition-colors group-hover:text-black/70 lg:hidden">
                      {p.tldr}
                    </span>
                  </span>
                  <span data-no-topo className="relative z-10 mt-4 block overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0A] lg:hidden">
                    <span className="relative block aspect-[16/10] w-full">
                      <Image
                        src={p.cover}
                        alt=""
                        fill
                        sizes="(max-width: 1023px) 92vw, 420px"
                        quality={90}
                        className="object-contain"
                      />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <aside className="sticky top-28 hidden self-start lg:block" aria-live="polite">
            {active ? (
              <div
                ref={previewRef}
                className="-rotate-2 border border-[#FF5A1F]/50 bg-black shadow-[14px_14px_0_#FF5A1F]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0A]" data-no-topo>
                  <Image
                    key={active.slug}
                    src={active.cover}
                    alt={`${active.title} preview`}
                    fill
                    sizes="(max-width: 1279px) 40vw, 560px"
                    quality={90}
                    className="object-contain"
                  />
                </div>
                <div className="border-t border-white/10 p-5">
                  <p className="text-xs font-semibold tracking-[0.18em] text-[#FF5A1F] uppercase tabular-nums">
                    {active.year} · {active.discipline}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tighter text-white">
                    {active.title}
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/55">
                    {active.tldr}
                  </p>
                  <Link
                    href={`/project/${active.slug}`}
                    prefetch={false}
                    onMouseEnter={() => prefetchProject(active.slug)}
                    onFocus={() => prefetchProject(active.slug)}
                    className="mt-4 inline-block rounded-full bg-[#FF5A1F] px-4 py-2 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                  >
                    View case study
                  </Link>
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
