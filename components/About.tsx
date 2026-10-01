"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const aboutCards = [
  {
    title: "Education",
    body: "University studies with coursework across software, systems, and design. Academic projects ship as Engineering or Physical cases.",
    tone: "dark" as const,
    rotation: -2.5,
    offset: { x: -2, y: 3 },
  },
  {
    title: "Build",
    body: "Next.js, React, TypeScript, Tailwind, Neon, Drizzle, ESP32, firmware basics.",
    tone: "light" as const,
    rotation: 1.5,
    offset: { x: 1, y: -2 },
  },
  {
    title: "Visual",
    body: "Graphic systems, posters, motion idents, short video edits with a type-first approach.",
    tone: "dark" as const,
    rotation: 2.8,
    offset: { x: 3, y: 4 },
  },
];

// About section: scattered card layout with abstract geometric icons.
// Reference: fanned/scattered photo cards with rotation + organic overlaps.
// Adaptation: lime background, sans headline, abstract icons, subtle rotation.
// No emoji, no photos per AGENTS differentiation + audit requirement.
export default function About() {
  const root = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, i) => {
        if (!card) return;
        gsap.set(card, {
          rotation: aboutCards[i].rotation,
          xPercent: aboutCards[i].offset.x,
          yPercent: aboutCards[i].offset.y,
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={root} className="relative overflow-hidden bg-[#CDF22B] py-16 text-black md:py-24">
      <div className="mx-auto max-w-[1600px] px-4 md:px-8">
        <div className="mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-black/60">Profile</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tighter md:text-7xl">About</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-black/80 md:text-lg">
            Manhill Dwinarno. Student and aspiring software engineer with a strong visual practice.
          </p>
        </div>

        {/* Scattered card layout */}
        <div className="relative min-h-[520px] md:min-h-[420px]">
          {aboutCards.map((card, i) => (
            <div
              key={card.title}
              ref={(node) => { cardsRef.current[i] = node; }}
              className={`about-card group absolute w-full md:w-[46%] lg:w-[30%] ${
                i === 0
                  ? "left-0 top-0 md:left-[2%] md:top-[40px]"
                  : i === 1
                    ? "left-0 top-[280px] md:left-[38%] md:top-[200px]"
                    : "left-0 top-[560px] md:left-[20%] md:top-[420px] lg:left-[68%] lg:top-[20px]"
              }`}
            >
              <div
                className={`relative overflow-hidden rounded-3xl border-2 p-8 transition-all duration-500 ${
                  card.tone === "dark"
                    ? "border-[#CDF22B] bg-black text-white hover:shadow-[0_0_40px_rgba(0,0,0,0.25)]"
                    : "border-black/20 bg-white text-black hover:border-black/40 hover:shadow-xl"
                }`}
              >
                {/* Large abstract geometric anchor */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute transition-transform duration-700 group-hover:scale-110 ${
                    card.tone === "dark"
                      ? "-right-10 -top-10 h-40 w-40 rounded-full border-[6px] border-[#CDF22B]/40"
                      : "-right-8 -top-8 h-32 w-32 rounded-3xl bg-[#CDF22B]/20 rotate-12"
                  }`}
                />

                <div
                  className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl ${
                    card.tone === "dark" ? "bg-[#CDF22B]" : "bg-black"
                  }`}
                >
                  {card.title === "Education" && (
                    <svg className="h-7 w-7 text-black" fill="currentColor" viewBox="0 0 24 24">
                      <rect x="3" y="4" width="18" height="3" rx="1.5" />
                      <rect x="3" y="10" width="14" height="3" rx="1.5" />
                      <rect x="3" y="16" width="10" height="3" rx="1.5" />
                    </svg>
                  )}
                  {card.title === "Build" && (
                    <svg className="h-7 w-7 text-[#CDF22B]" fill="currentColor" viewBox="0 0 24 24">
                      <rect x="3" y="3" width="7" height="7" rx="2" />
                      <rect x="14" y="3" width="7" height="7" rx="2" />
                      <rect x="3" y="14" width="7" height="7" rx="2" />
                      <circle cx="17.5" cy="17.5" r="4.5" />
                    </svg>
                  )}
                  {card.title === "Visual" && (
                    <svg className="h-7 w-7 text-black" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="4" fill="currentColor" />
                    </svg>
                  )}
                </div>

                <h3 className={`text-2xl font-bold ${card.tone === "dark" ? "text-white" : "text-black"}`}>
                  {card.title}
                </h3>
                <p className={`mt-4 text-sm leading-relaxed ${card.tone === "dark" ? "text-zinc-300" : "text-black/80"}`}>
                  {card.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
