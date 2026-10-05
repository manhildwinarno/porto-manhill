"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TopoBackground from "./TopoBackground";

gsap.registerPlugin(ScrollTrigger);

function Word({ text }: { text: string }) {
  return (
    <span className="hero-line" aria-label={text}>
      <span className="hero-line-inner inline-block" aria-hidden="true">
        {text.split("").map((c, i) => (
          <span key={i} className="hero-char">
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}

// Hero: name only, lime canvas + looping organic outline shape (hover-reactive).
// Exit: GSAP ScrollTrigger pin + scrub — the whole stack shrinks toward center
// and fades as the user scrolls, handing off to Manifesto below.
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const isReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (isReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      // Hero name rise: per-character stagger from below the line mask.
      tl.fromTo(
        ".hero-char",
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1,
          stagger: 0.035,
          delay: 0.15,
          onComplete: () => {
            el.querySelectorAll<HTMLElement>(".hero-name").forEach((n) =>
              n.classList.add("hero-ready"),
            );
            gsap.set(".hero-char", { clearProps: "transform" });
          },
        },
      );

      // Shrink-to-center + fade on scroll: pin the hero while it compresses
      // toward viewport center, then releases into Manifesto.
      const scrubTl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=90%",
          pin: true,
          pinSpacing: true,
          scrub: 1,
        },
      });

      scrubTl.to(".hero-stack", {
        scale: 0.4,
        opacity: 1,
        ease: "power2.inOut",
      });
    }, el);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      className="relative -mt-16 overflow-hidden bg-[#CDF22B] text-black"
    >
      {/* Topographic contour background ported from terrain-erosion-carve */}
      <TopoBackground />

      <div className="hero-stack relative z-10 mx-auto flex min-h-[100dvh] max-w-6xl flex-col items-center justify-center px-4 pt-20 pb-12 text-center md:px-8">
        <h1 className="hero-name text-[18vw] font-bold leading-[0.82] tracking-tighter md:text-[14vw] lg:text-[11.5rem] cursor-pointer">
          <Word text="MANHILL" />
          <Word text="DWINARNO" />
        </h1>
      </div>
    </section>
  );
}
