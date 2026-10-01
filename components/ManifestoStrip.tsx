"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface WordItem {
  text: string;
  lime?: boolean;
}

const words: WordItem[] = [
  { text: "I" },
  { text: "build" },
  { text: "software" },
  { text: "systems" },
  { text: "that" },
  { text: "land.", lime: true },
  { text: "Visual" },
  { text: "systems" },
  { text: "that" },
  { text: "pop.", lime: true },
  { text: "Hardware" },
  { text: "you" },
  { text: "can" },
  { text: "hold.", lime: true },
];

// Manifesto strip: massive centered statement filling viewport width.
// Reference shows full-width centered text (~140px), tight leading (~1.0),
// lime keywords scattered sparingly through white-dominant text
// (REDEFINING LIMITS, WINS, LEGACY pattern = ~15% lime).
// Motion: word-by-word stagger reveal from yPercent 30 -> 0, 0.08s stagger.
// Degrades to static typography under prefers-reduced-motion.
export default function ManifestoStrip() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>(".manifesto-word");
      const limeWords = gsap.utils.toArray<HTMLElement>(".manifesto-word-lime");

      // Word stagger reveal
      gsap.fromTo(
        words,
        { yPercent: 30, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        },
      );

      // Lime keyword scale pulse (one-shot)
      gsap.fromTo(
        limeWords,
        { scale: 1 },
        {
          scale: 1.05,
          duration: 0.2,
          ease: "elastic.out(1,0.7)",
          yoyo: true,
          repeat: 1,
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      aria-label="Manifesto statement"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-12 text-white md:px-8 md:py-16"
    >
      {/* Geometric background pattern - increased opacity to 15% */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 30%, rgba(255,255,255,0.15) 0%, transparent 60%),
                           radial-gradient(circle at 80% 70%, rgba(255,255,255,0.12) 0%, transparent 60%)`,
        }}
      />

      <div className="relative mx-auto w-full max-w-[1500px]">
        <h2 className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-center text-5xl font-bold leading-[1.0] tracking-tighter sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl">
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden align-top">
              <span
                className={
                  w.lime
                    ? "manifesto-word manifesto-word-lime inline-block text-[#CDF22B]"
                    : "manifesto-word inline-block"
                }
              >
                {w.text}
              </span>
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
