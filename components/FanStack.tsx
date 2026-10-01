"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type FanItem = {
  title: string;
  body: string;
  meta?: string;
};

// Fanned achievement cards. Each card carries a slight rotation that
// scrubs toward upright as the section nears viewport center, giving a
// settle-into-place read. Static grid under prefers-reduced-motion.
// Adapted from the experience-section fanned card pattern.
export default function FanStack({ items }: { items: FanItem[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (items.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".fan-card");
      const mid = (cards.length - 1) / 2;
      cards.forEach((card, i) => {
        const offset = i - mid;
        const tilt = offset * -2;
        // Set initial rotation immediately
        gsap.set(card, { rotation: tilt });
      });

      // Create scrub animation
      const scrub = gsap.to(cards, {
        rotation: 0,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          end: "center 55%",
          scrub: 1,
        },
      });

      // Return function to kill scrub
      return () => scrub.scrollTrigger?.kill();
    }, el);

    return () => ctx.revert();
  }, [items.length]);

  return (
    <div
      ref={root}
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((a) => (
        <article
          key={a.title}
          className="fan-card group relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-8 transition-colors hover:border-[#CDF22B]"
          style={{ transformOrigin: "center center" }}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-lg font-semibold text-white">{a.title}</h3>
            {a.meta ? (
              <span className="font-mono text-xs text-[#CDF22B]">{a.meta}</span>
            ) : null}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">{a.body}</p>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full border border-[#CDF22B]/30 transition-transform duration-500 group-hover:scale-150"
          />
        </article>
      ))}
    </div>
  );
}
