"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let lenis: { raf: (t: number) => void; destroy: () => void; on: (event: string, cb: () => void) => void } | null = null;
    (async () => {
      const mod = await import("lenis");
      const Lenis = mod.default;
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true }) as any;
      (lenis as any).on('scroll', ScrollTrigger.update);
      const loop = (time: number) => {
        lenis?.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      ScrollTrigger.refresh();
    })();
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);

  return null;
}
