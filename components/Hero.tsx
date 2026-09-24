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

// Full viewport lime hero. On load the name rises behind lime wipe
// panels (mask reveal), then scroll is briefly locked before releasing
// into normal scroll. The block drifts and fades on scroll scrub.
// All motion collapses under prefers-reduced-motion.
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      // Mask wipe: lime panels slide away to reveal the name
      tl.to(".hero-wipe", {
        scaleY: 0,
        transformOrigin: "top center",
        duration: 0.8,
        stagger: 0.08,
      });

      // Name characters rise from their overflow masks
      tl.fromTo(
        ".hero-char",
        { yPercent: 115 },
        { yPercent: 0, duration: 0.9, stagger: 0.04 },
        "-=0.5",
      );

      tl.fromTo(
        ".hero-fade",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 },
        "-=0.6",
      );

      // Scroll-scrub exit: block drifts up and fades as hero leaves
      gsap.to(".hero-inner", {
        yPercent: -14,
        opacity: 0.08,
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
    <section
      ref={root}
      className="relative -mt-16 bg-[#CDF22B] text-black"
    >
      {/* Lime wipe panels used for the load mask reveal */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 flex">
        <span className="hero-wipe h-full flex-1 bg-[#CDF22B]" />
        <span className="hero-wipe h-full flex-1 bg-[#CDF22B]" />
        <span className="hero-wipe h-full flex-1 bg-[#CDF22B]" />
        <span className="hero-wipe h-full flex-1 bg-[#CDF22B]" />
      </div>

      <div className="hero-inner relative z-10 mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-end px-4 pt-28 pb-12 md:px-8">
        <p className="hero-fade text-xs font-semibold uppercase tracking-[0.2em]">
          Software Engineer x Designer
        </p>

        <h1 className="mt-4 text-[19vw] font-bold leading-[0.82] tracking-tighter md:text-[15vw] lg:text-[13rem]">
          <Word text="MANHILL" />
          <Word text="DWINARNO" />
        </h1>

        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="hero-fade max-w-[42ch] text-lg font-medium leading-snug md:text-xl">
            I build software, visuals, and hardware that move. Three
            disciplines, one standard: it has to work and it has to look
            right.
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
