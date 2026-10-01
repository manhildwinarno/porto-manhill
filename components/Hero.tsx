"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticButton from "./MagneticButton";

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

// Centered typographic hero on lime canvas.
// Motion layers:
// 1. Entrance: both name lines slide up from behind masked bounds (expo.out).
// 2. Cursor glow: soft radial highlight trails the cursor via quickTo.
// 3. Hover wave: hovering individual characters lifts them with a blue flash.
// 4. Scroll scrub: entire centered stack drifts up and fades smoothly on scroll.
// Strict prefers-reduced-motion fallback degrades to a clean static poster.
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const g = glow.current;
    if (!el) return;

    // Cursor glow tracking on fine pointers only (no React re-renders)
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const isReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let cleanupPointer: (() => void) | undefined;

    if (g && isFine && !isReduced) {
      const setX = gsap.quickTo(g, "x", { duration: 0.5, ease: "power3" });
      const setY = gsap.quickTo(g, "y", { duration: 0.5, ease: "power3" });

      const onMove = (e: MouseEvent) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - g.offsetWidth / 2;
        const y = e.clientY - r.top - g.offsetHeight / 2;
        setX(x);
        setY(y);
        if (g.style.opacity !== "1") g.style.opacity = "1";
      };

      const onLeave = () => {
        g.style.opacity = "0";
      };

      el.addEventListener("mousemove", onMove);
      el.addEventListener("mouseleave", onLeave);
      cleanupPointer = () => {
        el.removeEventListener("mousemove", onMove);
        el.removeEventListener("mouseleave", onLeave);
      };
    }

    if (isReduced) return cleanupPointer;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      // Hero name rise (design.md): per-character stagger from below the
      // line mask — yPercent 110 -> 0, 0.035s stagger, 1s expo.out.
      tl.fromTo(
        ".hero-char",
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1,
          stagger: 0.035,
          delay: 0.15,
          onComplete: () => {
            // Release the inline transform + CSS pre-offset so the
            // transform-based hover wave can drive characters again.
            el.querySelectorAll<HTMLElement>(".hero-name").forEach((n) =>
              n.classList.add("hero-ready"),
            );
            gsap.set(".hero-char", { clearProps: "transform" });
          },
        },
      );

      tl.fromTo(
        ".hero-fade",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.5",
      );

      gsap.to(".hero-stack", {
        yPercent: -18,
        opacity: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, el);

    return () => {
      ctx.revert();
      cleanupPointer?.();
    };
  }, []);

  return (
    <section
      ref={root}
      className="relative -mt-16 overflow-hidden bg-[#CDF22B] text-black"
    >
      {/* Cursor glow: trails the pointer across the lime canvas */}
      <div
        ref={glow}
        aria-hidden="true"
        className="hero-glow opacity-0 transition-opacity duration-500"
      />

      <div className="hero-stack relative z-10 mx-auto flex min-h-[100dvh] max-w-6xl flex-col items-center justify-center px-4 pt-20 pb-12 text-center md:px-8">
        <div className="hero-fade mb-5 inline-flex items-center gap-2.5 rounded-full border border-black/20 bg-black/5 px-4 py-1.5 backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-black opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-black" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider cursor-default">
            Available for internships and builds 2026
          </span>
        </div>

        <h1 className="hero-name text-[18vw] font-bold leading-[0.82] tracking-tighter md:text-[14vw] lg:text-[11.5rem] cursor-pointer">
          <Word text="MANHILL" />
          <Word text="DWINARNO" />
        </h1>

        <p className="hero-fade mt-8 max-w-[42ch] text-lg font-medium leading-relaxed text-black/85 md:text-xl cursor-default">
          Student engineer and designer. Building software systems, kinetic
          visuals, and physical prototypes that work.
        </p>

        <div className="hero-fade mt-9 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton href="#contact" variant="black">
            Contact
          </MagneticButton>
          <MagneticButton href="#work" variant="ink">
            View Work
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
