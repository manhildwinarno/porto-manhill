"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  word: string;
  tone?: "dark" | "lime";
};

// Giant outlined section word that drifts horizontally with scroll
// scrub. Decorative, hidden from assistive tech, static when reduced
// motion is preferred.
export default function DriftWord({ word, tone = "dark" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".drift-text",
        { xPercent: 5 },
        {
          xPercent: -8,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="overflow-hidden">
      <div
        className={`drift-text whitespace-nowrap text-[18vw] font-bold leading-none tracking-tighter lg:text-[10rem] ${
          tone === "lime" ? "text-stroke-ink" : "text-stroke-lime"
        }`}
      >
        {word}
      </div>
    </div>
  );
}
