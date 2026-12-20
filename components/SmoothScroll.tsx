"use client";

import { useEffect, useRef } from "react";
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

// Freeze/unfreeze the shared Lenis instance (navbar menu open state).
// Deliberately lenis-only: overflow:hidden on html/body ancestors breaks
// position:sticky (the header unsticks and scrolls away). With the
// StrictMode zombie-instance guard below, stop() now hits the live
// instance and wheel/touch are fully arrested.
export function setScrollLocked(locked: boolean) {
  if (!activeLenis) {
    // No-Lenis tier (coarse pointers): lock via the root element. The
    // navbar menu covers/clips the stage while open, so the sticky breakage
    // overflow:hidden can cause is never visible; restored on close.
    document.documentElement.style.overflow = locked ? "hidden" : "";
    return;
  }
  if (locked) activeLenis.stop();
  else activeLenis.start();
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
    // Coarse pointers get native touch scrolling: no Lenis rAF loop, no
    // virtual-scroll lag on phones. ScrollTrigger still tracks the native
    // scroll position. Menu scroll-lock falls back in setScrollLocked.
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let raf = 0;
    let cancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let lenis: any = null;
    (async () => {
      const mod = await import("lenis");
      // StrictMode remount race: a stale import resolving after cleanup
      // must not create a zombie Lenis that overwrites activeLenis while
      // the live instance keeps scrolling (breaks setScrollLocked).
      if (cancelled) return;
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
      cancelled = true;
      cancelAnimationFrame(raf);
      if (activeLenis === lenis) activeLenis = null;
      lenis?.destroy();
    };
  }, []);

  // Route change without a hash: reset to the top. The shared Lenis
  // instance survives navigation and would otherwise keep its animated
  // scroll value from the previous page, dragging the new route back
  // down to the old position. Skipped on first mount (reload keeps the
  // browser's own scroll restoration) and when a hash target exists
  // (the align effect below owns that case).
  const prevPathRef = useRef(pathname);
  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;
    if (prev === pathname) return;
    if (window.location.hash) return;
    const reset = () => {
      if (activeLenis) {
        activeLenis.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    };
    reset();
    // Re-assert after paint: Next's own route-transition scroll handling
    // runs around the same commit and can re-apply the old position.
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!window.location.hash && window.scrollY > 8) reset();
      }),
    );
    ScrollTrigger.refresh();
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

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
