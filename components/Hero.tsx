"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticButton from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

function Word({ text }: { text: string }) {
  return (
    <span className="block overflow-hidden" aria-label={text}>
      <span aria-hidden="true" className="inline-block">
        {text.split("").map((c, i) => (
          <span key={i} className="hero-char inline-block">
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}

// Full viewport lime hero, pure typographic. Giant name loads with
// char stagger, then the whole block drifts and fades on scroll scrub.
// No portrait, no wipe panels - bold editorial type only.
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-char",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.035,
          ease: "expo.out",
          delay: 0.2,
        },
      );

      gsap.fromTo(
        ".hero-fade",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          delay: 0.8,
        },
      );

      gsap.to(".hero-inner", {
        yPercent: -15,
        opacity: 0.05,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative -mt-16 bg-[#CDF22B] text-black">
      <div className="hero-inner relative z-10 mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-end px-4 pt-28 pb-16 md:px-8 md:pb-20">
        <div className="hero-fade mb-4 inline-flex items-center gap-3 rounded-full border border-black/20 bg-black/5 px-4 py-2 backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-black opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-black" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider">
            Available for internships and builds 2026
          </span>
        </div>

        <h1 className="text-[19vw] font-bold leading-[0.8] tracking-tighter md:text-[15vw] lg:text-[13rem]">
          <Word text="MANHILL" />
          <Word text="DWINARNO" />
        </h1>

        <p className="hero-fade mt-6 text-sm font-medium uppercase tracking-widest opacity-70">
          Software / Systems / Motion / Hardware
        </p>

        <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="hero-fade max-w-[45ch] text-xl font-semibold leading-snug md:text-2xl">
            I build software, visuals, and hardware that move.{" "}
            <span className="opacity-70">
              Three disciplines, one standard: it works and it looks right.
            </span>
          </p>
          <div className="hero-fade flex flex-wrap gap-3">
            <MagneticButton href="#contact" variant="black">
              Contact
            </MagneticButton>
            <MagneticButton href="#work" variant="ink">
              View Work
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
