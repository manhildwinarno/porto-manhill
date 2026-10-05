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

export default function AboutExperience() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const track = trackRef.current;
    if (!el || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".exp-card");
      const line = el.querySelector<HTMLElement>(".year-line-track");
      const maxScroll = track.scrollWidth - window.innerWidth;

      // 1) Horizontal scrub: track slides right-to-left
      gsap.to(track, {
        x: () => -maxScroll,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => "+=" + maxScroll,
          pin: true,
          scrub: 1,
        },
      });

      // 2) Year line fills as scroll progresses
      if (line) {
        gsap.fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: () => "+=" + maxScroll,
              scrub: 1,
            },
          }
        );
      }

      // 3) Cards: start off-screen to the right, stagger in
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { x: 120, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            delay: i * 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "left 90%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="about-experience"
      className="relative h-screen overflow-hidden bg-black text-white"
    >
      {/* Sticky header: eyebrow + year line */}
      <div className="absolute inset-x-0 top-0 z-20 border-b border-zinc-800 bg-black/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1600px] items-center gap-6 px-4 py-4 md:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#CDF22B]">
            Experience
          </span>
          <div className="relative h-px flex-1 bg-zinc-800">
            <div className="year-line-track absolute inset-y-0 left-0 w-full bg-[#CDF22B]" />
          </div>
          <div className="flex items-center gap-4">
            {experiences.map((e) => (
              <span key={e.year} className="text-sm font-mono text-zinc-500">
                {e.year}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Horizontal scroll track */}
      <div
        ref={trackRef}
        className="flex h-full w-max items-center gap-6 px-4 pt-20 md:gap-10 md:px-8"
      >
        {experiences.map((item, i) => (
          <article
            key={i}
            className={`exp-card group relative flex w-[85vw] shrink-0 flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-8 transition-colors hover:border-[#CDF22B]/40 md:w-[520px] ${
              i % 2 === 0 ? "self-start mt-24" : "self-end mb-24"
            }`}
          >
            {/* Abstract geometric anchor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gradient-to-br from-[#CDF22B]/15 to-transparent opacity-60 transition-transform duration-700 group-hover:scale-125"
            />

            <p className="mb-2 font-mono text-xs font-bold uppercase tracking-widest text-[#CDF22B]">
              {item.year}
            </p>
            <h3 className="mb-1 text-2xl font-bold">{item.title}</h3>
            <p className="mb-4 text-sm text-zinc-400">{item.org}</p>
            <p className="leading-relaxed text-zinc-300">{item.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
