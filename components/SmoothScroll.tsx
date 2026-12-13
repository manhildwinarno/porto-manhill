"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let activeLenis: any = null;

export function scrollToSection(id: string, immediate = false) {
  const el = document.getElementById(id);
  if (!el) return;

  ScrollTrigger.refresh();
  const top = el.getBoundingClientRect().top + window.scrollY;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (activeLenis) {
    activeLenis.resize();
    activeLenis.scrollTo(top, {
      immediate: immediate || reduced,
      force: true,
    });
  } else {
    window.scrollTo({
      top,
      behavior: immediate || reduced ? "auto" : "smooth",
    });
  }
  ScrollTrigger.refresh();
}

export function scrollToTop(immediate = false) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (activeLenis) {
    activeLenis.resize();
    activeLenis.scrollTo(0, { immediate: immediate || reduced, force: true });
  } else {
    window.scrollTo({ top: 0, behavior: immediate || reduced ? "auto" : "smooth" });
  }
  ScrollTrigger.refresh();
}

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let lenis: any = null;
    (async () => {
      const mod = await import("lenis");
      const Lenis = mod.default;
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      activeLenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const loop = (time: number) => {
        lenis?.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      ScrollTrigger.refresh();
    })();
    return () => {
      cancelAnimationFrame(raf);
      if (activeLenis === lenis) activeLenis = null;
      lenis?.destroy();
    };
  }, []);

  // Re-align hash targets (like /#work from case study pages) after GSAP
  // ScrollTrigger pins on home finish mounting and insert their spacers.
  useEffect(() => {
    if (pathname !== "/") return;

    let raf1 = 0;
    let raf2 = 0;
    let timer = 0;

    const alignHash = (immediate: boolean) => {
      const id = window.location.hash.replace(/^#/, "");
      if (!id) return;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(timer);

      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          scrollToSection(id, immediate);
          // Second pass after ScrollTrigger settles pin progress above target
          timer = window.setTimeout(() => scrollToSection(id, true), 120);
        });
      });
    };

    alignHash(true);
    const onHash = () => alignHash(false);
    window.addEventListener("hashchange", onHash);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", onHash);
    };
  }, [pathname]);

  return null;
}
