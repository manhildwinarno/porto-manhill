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

// Fanned achievement cards per design.md brief: -4.5° to +4.5° rotation at rest,
// scrub-to-upright on scroll (trigger top 85%, end center 55%, scrub 1).
// Large abstract visual anchors (expanding lime circle from corner, gradient blocks,
// outlined shapes). Stagger reveal from scale 0.92, opacity 0. Notch tab pop 0.9→1
// elastic. Hover tilt. Text-primary but visual anchor adds focal weight.
export default function FanStack({ items }: { items: FanItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (items.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = cardsRef.current.filter(Boolean) as HTMLElement[];
      const mid = (cards.length - 1) / 2;

      cards.forEach((card, i) => {
        const offset = i - mid;
        const tilt = offset * -4.5;
        const notch = card.querySelector(".fan-notch");

        // Initial state: rotated, scaled down, transparent
        gsap.set(card, { rotation: tilt, transformOrigin: "center center" });
        gsap.fromTo(
          card,
          { scale: 0.92, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.8,
            delay: i * 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          }
        );

        // Notch tab pop: 0.9→1 elastic
        if (notch) {
          gsap.fromTo(
            notch,
            { scale: 0.9, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 1.2,
              delay: i * 0.15 + 0.3,
              ease: "elastic.out(1, 0.5)",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                once: true,
              },
            }
          );
        }
      });

      // Scrub rotation to upright on scroll
      gsap.to(cards, {
        rotation: 0,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          end: "center 55%",
          scrub: 1,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [items.length]);

  return (
    <div
      ref={root}
      className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((a, i) => (
        <article
          key={a.title}
          ref={(node) => { cardsRef.current[i] = node; }}
          className="fan-card group relative flex min-h-[420px] flex-col overflow-hidden rounded-3xl border border-zinc-800/50 bg-zinc-950 p-8 transition-all duration-500 hover:border-[#CDF22B] hover:rotate-1 md:min-h-[480px]"
          style={{ transformOrigin: "center center" }}
        >
          {/* Large abstract visual anchor: massive expanding gradient circle from top-right, fills ~65% card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-gradient-to-br from-[#CDF22B]/20 via-[#CDF22B]/10 to-transparent opacity-60 transition-all duration-700 group-hover:scale-125 group-hover:opacity-80 md:h-96 md:w-96 md:-right-40 md:-top-40"
          />

          {/* Body text (primary, fills middle) */}
          <p className="relative z-10 mt-auto text-base leading-relaxed text-zinc-300 md:text-lg">
            {a.body}
          </p>

          {/* Compact corner notch tab with title + year (bottom-left) */}
          <div className="fan-notch relative z-10 mt-6 inline-flex w-fit items-baseline gap-3 rounded-2xl border border-[#CDF22B]/30 bg-black/60 px-4 py-2 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-white md:text-[28px]">{a.title}</h3>
            {a.meta ? (
              <span className="font-mono text-xl text-[#CDF22B] md:text-2xl">{a.meta}</span>
            ) : null}
          </div>

          {/* Secondary decorative element: outlined arc bottom-left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full border-2 border-[#CDF22B]/20 transition-transform duration-700 group-hover:scale-110"
          />
        </article>
      ))}
    </div>
  );
}
