"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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

// About — Experience: pinned horizontal scrub (right → left) along a
// horizontal year line. Cards alternate top/bottom around the line; cards,
// nodes, and line all start invisible and reveal on scrub. The section locks
// until the last card, then releases to Education below.
// Desktop + motion only — mobile and prefers-reduced-motion get a static
// stacked list with no pin (content always visible, never clipped).
export default function AboutExperience() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const items = gsap.utils.toArray<HTMLElement>(".exp-card");
        const travel = () => track.scrollWidth - window.innerWidth;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => "+=" + travel(),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        // Track slides right → left across the full pin distance.
        tl.fromTo(
          track,
          { x: 0 },
          { x: () => -travel(), ease: "none", duration: 1 },
          0,
        );

        // Year line + nodes fade in, then the lime fill draws left → right.
        tl.fromTo(
          [".exp-year-line", ".exp-node"],
          { opacity: 0 },
          { opacity: 1, ease: "none", duration: 0.15 },
          0,
        );
        tl.fromTo(
          ".exp-line-fill",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", duration: 0.9 },
          0.05,
        );

        // Cards rise into place as the scrub reaches them (top cells drop
        // from above, bottom cells lift from below).
        items.forEach((card, i) => {
          const fromY = card.dataset.pos === "top" ? -48 : 48;
          tl.fromTo(
            card,
            { opacity: 0, y: fromY },
            {
              opacity: 1,
              y: 0,
              ease: "power2.out",
              duration: 0.25,
            },
            0.08 + (i / items.length) * 0.6,
          );
        });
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
      <div className="mx-auto w-full max-w-[1600px] px-4 pt-24 pb-6 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#CDF22B]">
          Experience
        </p>
        <p className="mt-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
          Scroll to travel through roles
        </p>
      </div>

      {/* Horizontal track: staggered top/bottom cards around a year line.
          Static stacked list on mobile / reduced-motion. */}
      <div className="relative">
        <div
          ref={trackRef}
          className="exp-track flex w-full flex-col gap-6 px-4 pb-20 md:w-max md:flex-row md:items-stretch md:gap-10 md:pb-0 md:ps-[8vw] md:pe-[35vw]"
        >
          {/* Continuous year line (desktop scrub only) */}
          <div
            aria-hidden="true"
            className="exp-year-line pointer-events-none absolute top-1/2 right-0 left-0 hidden h-px md:block"
          >
            <div className="absolute inset-0 bg-zinc-800" />
            <div className="exp-line-fill absolute inset-0 origin-left scale-x-0 bg-[#CDF22B]" />
          </div>

          {experiences.map((item, i) => {
            const pos = i % 2 === 0 ? "top" : "bottom";
            const card = (
              <article
                data-pos={pos}
                className="exp-card group relative flex w-full flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-8 transition-colors hover:border-[#CDF22B]/40 md:w-[440px] md:shrink-0"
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
                className="relative flex shrink-0 flex-col md:h-[62vh] md:min-h-[480px] md:w-[440px]"
              >
                <div className="flex flex-1 items-end justify-center pb-4 md:pb-8">
                  {pos === "top" ? card : null}
                </div>
                {/* Node on the year line */}
                <div className="exp-node flex h-12 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full bg-[#CDF22B]"
                  />
                  <span className="font-mono text-sm font-bold tracking-widest text-white">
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
    </section>
  );
}
