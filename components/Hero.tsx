"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MagneticButton from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

function Word({ text }: { text: string }) {
  return (
    <span className="block overflow-hidden" aria-label={text}>
      <span aria-hidden="true">
        {text.split("").map((c, i) => (
          <span key={i} className="hero-char">
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}

// Lime full viewport hero. Name loads with a char stagger, then the
// whole block drifts and fades on scroll scrub. Static when reduced
// motion is preferred.
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-char",
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, stagger: 0.045, ease: "expo.out", delay: 0.15 },
      );
      gsap.fromTo(
        ".hero-fade",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: "power3.out", delay: 0.7 },
      );
      gsap.to(".hero-inner", {
        yPercent: -12,
        opacity: 0.1,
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
    <section ref={root} className="bg-[#CDF22B] text-black">
      <div className="hero-inner mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-end px-4 pb-14 pt-24">
        <p className="hero-fade text-[11px] uppercase tracking-[0.18em] text-black">
          Software Engineer x Designer
        </p>
        <h1 className="mt-4 text-[17vw] font-bold leading-[0.9] tracking-tighter sm:text-[15vw] lg:text-[11rem]">
          <Word text="MANHILL" />
          <Word text="DWINARNO" />
        </h1>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="hero-fade max-w-[65ch] text-base font-medium leading-relaxed text-black">
            I build software, visuals, and hardware that move.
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
