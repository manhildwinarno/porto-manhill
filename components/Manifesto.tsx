"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Giant narrative statement under the hero. Text rises word by word
// as the section enters the viewport. Key words use lime accent.
// Collapses to static under prefers-reduced-motion.
export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".manifesto-word",
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.03,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const statement = [
    { text: "ENGINEERING", lime: true },
    { text: "SYSTEMS." },
    { text: "CRAFTING" },
    { text: "MOTION.", lime: true },
    { text: "BUILDING" },
    { text: "PHYSICAL" },
    { text: "HARDWARE.", lime: true },
    { text: "SOFTWARE" },
    { text: "ENGINEER" },
    { text: "X" },
    { text: "DESIGNER" },
    { text: "FROM" },
    { text: "THE" },
    { text: "GROUND" },
    { text: "UP." },
  ];

  return (
    <section ref={root} className="overflow-hidden bg-black py-24 md:py-36">
      <div className="mx-auto max-w-[1600px] px-4 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#CDF22B]">
          Statement
        </p>
        <h2 className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-4xl font-bold leading-[1.05] tracking-tighter text-white md:text-7xl lg:text-8xl">
          {statement.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden">
              <span
                className={`manifesto-word inline-block ${
                  w.lime ? "text-[#CDF22B]" : "text-white"
                }`}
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
