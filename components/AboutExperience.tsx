"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextMorph } from "./ui/text-morph";
import SectionBackgroundScrub from "./SectionBackgroundScrub";

gsap.registerPlugin(ScrollTrigger);

type ExpItem = {
  year: string;
  title: string;
  org: string;
  desc: string;
};

// Cards alternate above/below the rail in a fixed slot, so every card sits
// exactly 32px off the line and every node lands under its card's centre.
const experiences: ExpItem[] = [
  {
    year: "2026",
    title: "Media and Branding Staff",
    org: "GARY — IPB University",
    desc: "Shaping GARY's visual identity: Instagram feeds, carousels, and reusable live-report frame templates aligned with community branding guidelines.",
  },
  {
    year: "2026",
    title: "Frontend Developer Staff",
    org: "Codepanda — IPB University",
    desc: "Building modular, reusable front-end components and project boilerplates while standardizing responsive, accessible interface patterns with the design team.",
  },
  {
    year: "2025",
    title: "OHS Division Staff",
    org: "Sikrab TEK — IPB University",
    desc: "Formulated event safety SOPs and led rapid on-site hazard mitigation during study-program orientation — zero safety incidents.",
  },
  {
    year: "2025",
    title: "Event Division Staff",
    org: "Qur'an Festival — IPB University",
    desc: "Coordinated cross-division stage rundowns and competition schedules for the main awarding ceremony.",
  },
  {
    year: "2022",
    title: "Freelance Visual & Motion Designer",
    org: "Self-employed — Minama Es (2022–2023)",
    desc: "Posters, social media design, and motion graphics for local SMEs, including a full visual identity refresh for Minama Es.",
  },
];

// About — Experience: pinned horizontal scrub (right → left) along a
// horizontal year line. The whole track — cards, rail, nodes — starts fully
// off-screen right and rides in on pure scrubbed x transform (no opacity
// fades). Cards alternate top/bottom; the header morphs through job titles
// driven by the active card under scroll; the entry backdrop scrubs lime →
// opaque black. Section locks until the last card, then releases.
// Mobile and prefers-reduced-motion get a static stacked list, no pin.
export default function AboutExperience() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    const el = root.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const travel = () => track.scrollWidth - window.innerWidth;
        const items = gsap.utils.toArray<HTMLElement>(".exp-item");

        // Active card = the one whose center is nearest the viewport center
        // (rects already include the track's scrub transform — no manual
        // offset math, no offsetParent mismatch).
        const nearest = () => {
          const vc = window.innerWidth / 2;
          let best = 0;
          let bestD = Infinity;
          items.forEach((item, i) => {
            const r = item.getBoundingClientRect();
            const d = Math.abs(r.left + r.width / 2 - vc);
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          });
          return best;
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => "+=" + (window.innerWidth + travel()),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: () => {
              const idx = nearest();
              el.dataset.active = String(idx);
              if (idx !== activeRef.current) {
                activeRef.current = idx;
                setActive(idx);
              }
            },
          },
        });

        // Track enters fully from off-screen right, exits left — one
        // continuous scrubbed transform for cards, rail, and nodes alike.
        tl.fromTo(
          track,
          { x: () => window.innerWidth },
          { x: () => -travel(), ease: "none", duration: 1 },
          0,
        );

        // Lime progress fill draws left → right with the same scroll.
        tl.fromTo(
          ".exp-line-fill",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", duration: 1 },
          0,
        );
      },
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      id="about-experience"
      className="relative z-10 flex min-h-screen flex-col justify-center overflow-hidden bg-black text-white"
    >
      {/* Entry backdrop: lime (93%) → opaque black, completing exactly as
          the pin starts so TopoBackground never leaks through black. */}
      <SectionBackgroundScrub
        from="rgba(205, 242, 43, 0.93)"
        to="rgba(0, 0, 0, 1)"
        start="top bottom"
        end="top top"
        className="absolute inset-0"
      >
        {null}
      </SectionBackgroundScrub>

      <div className="relative flex w-full flex-col pt-20 pb-10 md:pt-24 md:pb-8">
        <div className="mx-auto w-full max-w-[1600px] px-4 pb-6 md:px-8">
          <h2>
            <span className="sr-only">Experience — </span>
            <TextMorph
              index={active}
              words={experiences.map((e) => e.title)}
              className="text-3xl font-bold tracking-tighter text-white md:text-5xl"
            />
          </h2>
        </div>

        {/* Horizontal track: staggered top/bottom cards around a centered year line.
            Static stacked list on mobile / reduced-motion. */}
        <div className="relative">
          <div
            ref={trackRef}
            className="exp-track relative flex w-full flex-col gap-6 px-4 pb-12 md:w-max md:flex-row md:items-stretch md:gap-12 md:px-0 md:pb-0 md:ps-[max(2rem,calc((100vw-1600px)/2+2rem))] md:pe-[30vw]"
          >
            {/* Continuous year line — centered vertically on the rail track */}
            <div
              aria-hidden="true"
              className="exp-year-line pointer-events-none absolute top-1/2 right-0 left-0 hidden h-[2px] -translate-y-1/2 md:block"
            >
              <div className="absolute inset-0 rounded-full bg-zinc-800" />
              <div className="exp-line-fill absolute inset-0 origin-left scale-x-0 rounded-full bg-[#CDF22B]" />
            </div>

            {experiences.map((item, i) => {
              const pos = i % 2 === 0 ? "top" : "bottom";
              const card = (
                <article className="exp-card group relative flex w-full flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-7 transition-colors hover:border-[#CDF22B]/40 md:w-[420px] md:shrink-0 md:p-8">
                  {/* Abstract geometric anchor */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-gradient-to-br from-[#CDF22B]/15 to-transparent opacity-60 transition-transform duration-700 group-hover:scale-125"
                  />
                  <h3 className="mb-1 text-2xl font-bold">{item.title}</h3>
                  <p className="mb-4 text-sm text-zinc-400">{item.org}</p>
                  <p className="leading-relaxed text-zinc-300">{item.desc}</p>
                </article>
              );
              return (
                <div
                  key={`${item.year}-${item.title}`}
                  className="exp-item relative flex shrink-0 flex-col md:h-[clamp(440px,56vh,540px)] md:w-[420px]"
                >
                  <div
                    className={`exp-slot-top flex md:h-1/2 md:items-end md:justify-center md:pb-8 ${
                      pos === "top" ? "order-2 pb-2 md:order-none" : "exp-slot-empty hidden md:flex"
                    }`}
                  >
                    {pos === "top" ? card : null}
                  </div>

                  {/* Year node: absolutely centered on the column so the rail,
                      dot, and year label line up no matter how tall a card is. */}
                  <div className="exp-node relative order-1 flex items-center gap-3 pb-2 md:absolute md:top-1/2 md:left-0 md:order-none md:h-10 md:w-full md:-translate-y-1/2 md:justify-center md:pb-0">
                    {/* Vertical connector from node to its card (desktop only) */}
                    <span
                      aria-hidden="true"
                      className={`exp-stem hidden w-px bg-zinc-800 md:absolute md:left-1/2 md:block md:h-6 md:-translate-x-1/2 ${
                        pos === "top" ? "md:-top-3" : "md:-bottom-3"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className="exp-dot h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#CDF22B] bg-black md:absolute md:top-1/2 md:left-1/2 md:h-4 md:w-4 md:-translate-x-1/2 md:-translate-y-1/2"
                    />
                    <span
                      className={`exp-year text-sm font-semibold tabular-nums tracking-[0.12em] text-white md:absolute md:left-1/2 md:-translate-x-1/2 ${
                        pos === "top"
                          ? "md:top-[calc(50%+14px)]"
                          : "md:bottom-[calc(50%+14px)]"
                      }`}
                    >
                      {item.year}
                    </span>
                  </div>

                  <div
                    className={`exp-slot-bottom flex md:h-1/2 md:items-start md:justify-center md:pt-8 ${
                      pos === "bottom" ? "order-2 pb-2 md:order-none md:pb-0" : "exp-slot-empty hidden md:flex"
                    }`}
                  >
                    {pos === "bottom" ? card : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
