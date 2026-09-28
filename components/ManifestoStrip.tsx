"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface WordItem {
  text: string;
  italic?: boolean;
}

const words: WordItem[] = [
  { text: "I" },
  { text: "build" },
  { text: "software", italic: true },
  { text: "that" },
  { text: "moves.", italic: true },
  { text: "Visual", italic: true },
  { text: "systems", italic: true },
  { text: "that" },
  { text: "land.", italic: true },
  { text: "Hardware", italic: true },
  { text: "you" },
  { text: "can" },
  { text: "hold.", italic: true },
];

// Below-hero manifesto strip: 2-line statement in single sans family (Geist).
// Skill keywords emphasized with semantic <em> (no font switching or serif injection).
// Motion: word-by-word stagger reveal from below (yPercent 30 -> 0, 0.08s stagger).
// Degrades to clean static typography under prefers-reduced-motion.
export default function ManifestoStrip() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".manifesto-word",
        { yPercent: 30, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none reverse",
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
      className="overflow-hidden bg-black pt-20 pb-10 text-white md:pt-32 md:pb-14"
    >
      <div className="mx-auto max-w-[1600px] px-4 md:px-8">
        <h2 className="flex flex-wrap gap-x-3.5 gap-y-2 pb-1 text-3xl font-bold tracking-tight leading-[1.15] sm:text-5xl md:text-6xl md:leading-[1.1] lg:text-7xl">
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden align-top">
              <span className="manifesto-word inline-block">
                {w.italic ? (
                  <em className="italic">{w.text}</em>
                ) : (
                  <span>{w.text}</span>
                )}
              </span>
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
