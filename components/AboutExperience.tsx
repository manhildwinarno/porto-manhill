"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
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

const experiences: ExpItem[] = [
  {
    year: "2025",
    title: "Frontend Developer Intern",
    org: "Tech Startup",
    desc: "Built interactive dashboards and landing pages using React, Next.js, and GSAP animations.",
  },
  {
    year: "2024",
    title: "Freelance UI Designer",
    org: "Self-employed",
    desc: "Delivered brand identity systems, motion graphics, and responsive web designs for 5+ clients.",
  },
  {
    year: "2023",
    title: "Junior Web Developer",
    org: "Campus Agency",
    desc: "Developed university event portals and student-facing tools with full-stack JavaScript.",
  },
];

// Vertical offset system (deterministic 3-step cycle, ±28px): cards sit off
// the row axis without looking random — the rail, dots, and labels stay on
// the shared grid while card bodies stagger. Desktop only.
const dyFor = (i: number) => ((i % 3) - 1) * 28; // -28, 0, +28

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
            end: () =>
              "+=" + (window.innerWidth + travel()),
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

      <div className="relative">
        <div className="mx-auto w-full max-w-[1600px] px-4 pt-24 pb-6 md:px-8">
          <h2>
            <span className="sr-only">Experience — </span>
            <TextMorph
              index={active}
              words={experiences.map((e) => e.title)}
              className="text-3xl font-bold tracking-tighter text-white md:text-5xl"
            />
          </h2>
        </div>

        {/* Horizontal track: staggered top/bottom cards around a year line.
            Static stacked list on mobile / reduced-motion. */}
        <div className="relative">
          <div
            ref={trackRef}
            className="exp-track relative flex w-full flex-col gap-6 px-4 pb-20 md:w-max md:flex-row md:items-stretch md:gap-10 md:pb-0 md:ps-[8vw] md:pe-[35vw]"
          >
            {/* Continuous year line — rides with the track (desktop only) */}
            <div
              aria-hidden="true"
              className="exp-year-line pointer-events-none absolute top-1/2 right-0 left-0 hidden h-[2px] md:block"
            >
              <div className="absolute inset-0 rounded-full bg-zinc-800" />
              <div className="exp-line-fill absolute inset-0 origin-left scale-x-0 rounded-full bg-[#CDF22B]" />
            </div>

            {experiences.map((item, i) => {
              const pos = i % 2 === 0 ? "top" : "bottom";
              const card = (
                <article
                  style={{ "--exp-dy": `${dyFor(i)}px` } as CSSProperties}
                  className="exp-card group relative flex w-full flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-8 transition-colors hover:border-[#CDF22B]/40 md:w-[440px] md:shrink-0 md:translate-y-[var(--exp-dy)]"
                >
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
                  key={item.year}
                  className="exp-item relative flex shrink-0 flex-col md:h-[62vh] md:min-h-[480px] md:w-[440px]"
                >
                  <div className="flex flex-1 items-end justify-center pb-4 md:pb-8">
                    {pos === "top" ? card : null}
                  </div>
                  {/* Year node: ring centered exactly on the rail, label
                      always below the line at a fixed offset */}
                  <div className="relative h-16">
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-[#CDF22B] bg-black"
                    />
                    <span className="absolute top-[calc(50%+14px)] left-7 font-mono text-sm font-bold tracking-widest text-white">
                      {item.year}
                    </span>
                  </div>
                  <div className="flex flex-1 items-start justify-center pt-4 md:pt-8">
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
