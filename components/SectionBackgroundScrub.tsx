"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Background color scrub: smoothly transitions between lime and black
// at discipline section boundaries. Scoped strictly to lime/black tokens.
// Gated by prefers-reduced-motion.
export default function SectionBackgroundScrub({
  from,
  to,
  children,
  className = "",
}: {
  from: string;
  to: string;
  children: React.ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { backgroundColor: from },
        {
          backgroundColor: to,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            end: "bottom 15%",
            scrub: 1,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [from, to]);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
