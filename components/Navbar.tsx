"use client";

import Link from "next/link";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import type { Project } from "@/lib/projects";
import { certifications } from "@/lib/certifications";
import { scrollToSection, setScrollLocked } from "@/components/SmoothScroll";

gsap.registerPlugin(SplitText, ScrollTrigger);

const links = [
  { href: "/#work", id: "work", label: "WORK" },
  { href: "/#about-experience", id: "about-experience", label: "EXPERIENCE" },
  { href: "/#achievements", id: "achievements", label: "ACHIEVEMENTS" },
  { href: "/#contact", id: "contact", label: "CONTACT" },
];

// Asymmetric indent per row (md+) — eccentric rhythm instead of a flat list.
const INDENTS = ["md:pl-0", "md:pl-12", "md:pl-5", "md:pl-16"];

const socials = [
  { href: "https://github.com/manhildwinarno", label: "GitHub" },
  { href: "https://linkedin.com/in/hilmandwinarno", label: "LinkedIn" },
  { href: "https://instagram.com/manhillih", label: "Instagram" },
  { href: "mailto:hilmandwinarno@gmail.com", label: "Email" },
];

type MenuMode = "fold" | "curtain";

// Two-mode fullscreen menu:
// - FOLD (only when opened at the hero top, scrollY < 75% viewport): the
//   folio-fold pattern — the page stage drops and tips back into a rounded
//   sheet (rotationX 10°, scale .94) while links rise into the vacated top
//   space over a black gradient backing (keeps white links + dimmed
//   siblings readable over the lime hero sheet).
// - CURTAIN (everywhere else): the opaque custom overlay — lime→black
//   double curtain, link rows unfold in perspective, preview stage right,
//   ghost label behind it. The page behind stays untouched.
// Both share: lime wipe hover + sibling dimming + micro character-scatter,
// per-link preview card, social pills, TopoBackground pause, real scroll
// lock (lenis.stop() — body overflow alone does not stop Lenis).
// Reduced motion: timelines jump to end/start; fold drops without tilt.
export default function Navbar({ previews }: { previews: Project[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<MenuMode>("curtain");
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const limeRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const tlFoldRef = useRef<gsap.core.Timeline | null>(null);
  const tlCurtainRef = useRef<gsap.core.Timeline | null>(null);
  const modeRef = useRef<MenuMode>("curtain");
  const reducedRef = useRef(false);
  const settledRef = useRef(false);

  // "Settled" = window load fired and fonts ready. Before that, late
  // ScrollTrigger refreshes (load/font-driven) can land mid-fold and make
  // the page jump/blink; the fold then applies instantly instead of
  // animating through the jank window (see the driver below).
  useEffect(() => {
    let cancelled = false;
    let loadDone = document.readyState === "complete";
    let fontsDone = false;
    const check = () => {
      if (!cancelled && loadDone && fontsDone) settledRef.current = true;
    };
    const onLoad = () => {
      loadDone = true;
      check();
    };
    if (!loadDone) window.addEventListener("load", onLoad, { once: true });
    document.fonts?.ready.then(() => {
      fontsDone = true;
      check();
    });
    check();
    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
    };
  }, []);
  const pendingNavRef = useRef<string | null>(null);
  const pathnameRef = useRef(pathname);

  // Keep the ref in sync after commit (used by timeline callbacks).
  useEffect(() => {
    pathnameRef.current = pathname;
  });

  const runPendingNav = useCallback(() => {
    const id = pendingNavRef.current;
    pendingNavRef.current = null;
    if (id && pathnameRef.current === "/") {
      scrollToSection(id);
    }
  }, []);

  const finishClose = useCallback(() => {
    const stage = document.getElementById("page-stage");
    if (stage)
      gsap.set(stage, {
        clearProps: "transform,overflow,borderRadius,height",
      });
    setMounted(false);
    setScrollLocked(false);
    window.dispatchEvent(new CustomEvent("topo:resume"));
    runPendingNav();
    ScrollTrigger.refresh();
  }, [runPendingNav]);

  // Build both timelines once (paused). Each owns its mode's choreography;
  // the driver plays/reverses the active mode's timeline.
  useLayoutEffect(() => {
    const stage = document.getElementById("page-stage");
    const nav = navRef.current;
    if (!stage || !nav) return;
    reducedRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const reduced = reducedRef.current;
    const rows = nav.querySelectorAll(".nav-row");
    const clearRows = () => gsap.set(rows, { clearProps: "opacity,transform" });

    // ---- Fold timeline: the page itself folds away ----
    // Reference pose drops the page 34% of the stage height. Our stage is a
    // long page, so the drop is measured against the viewport instead
    // (40% desktop / 34% mobile, where links must fit the vacated strip).
    const dropPx = () =>
      window.innerHeight * (window.innerWidth < 768 ? 0.34 : 0.46);
    const tlFold = gsap.timeline({
      paused: true,
      defaults: { ease: "power3.out" },
      onReverseComplete: finishClose,
      onComplete: clearRows,
    });
    tlFold
      // Clip the sheet to one viewport before tipping it back. Transforming
      // the full multi-thousand-pixel page made the first open expensive to
      // rasterize (rAF stalled → no visible transition on the first click)
      // and projected far-below links into viewport, triggering mass route
      // prefetch mid-animation. The fold reads identically: only the visible
      // screen sheet drops; the rest stays clipped until close restores it.
      .set(stage, { height: "100dvh", overflow: "hidden" }, 0)
      .to(
        stage,
        {
          y: dropPx,
          rotationX: reduced ? 0 : 10,
          scale: reduced ? 1 : 0.94,
          borderRadius: 20,
          transformPerspective: 1200,
          transformOrigin: "50% 0%",
          duration: reduced ? 0.25 : 0.6,
          ease: "power3.inOut",
        },
        0,
      )
      .fromTo(
        rows,
        { y: 56, opacity: 0, rotationX: 0 },
        {
          y: 0,
          opacity: 1,
          rotationX: 0,
          duration: reduced ? 0.2 : 0.32,
          stagger: 0.05,
        },
        reduced ? 0.05 : 0.18,
      )
      .fromTo(
        previewRef.current,
        { y: 36, opacity: 0, rotation: 5 },
        { y: 0, opacity: 1, rotation: -3, duration: 0.45 },
        0.3,
      )
      .fromTo(
        footRef.current?.children ?? [],
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.04 },
        0.42,
      );

    // ---- Curtain timeline: opaque lime→black curtains + unfolding rows ----
    const tlCurtain = gsap.timeline({
      paused: true,
      defaults: { ease: "power3.out" },
      onReverseComplete: finishClose,
      onComplete: clearRows,
    });
    tlCurtain
      .fromTo(
        limeRef.current,
        { scaleY: 0 },
        { scaleY: 1, duration: 0.5, ease: "power4.inOut" },
        0,
      )
      .fromTo(
        blackRef.current,
        { scaleY: 0 },
        { scaleY: 1, duration: 0.5, ease: "power4.inOut" },
        0.09,
      )
      .fromTo(
        ghostRef.current,
        { opacity: 0, x: -40 },
        { opacity: 1, x: 0, duration: 0.8 },
        0.35,
      )
      .fromTo(
        rows,
        { rotationX: -75, opacity: 0, y: 34 },
        { rotationX: 0, opacity: 1, y: 0, duration: 0.65, stagger: 0.07 },
        0.32,
      )
      .fromTo(
        previewRef.current,
        { y: 48, opacity: 0, scale: 0.94, rotation: 5 },
        { y: 0, opacity: 1, scale: 1, rotation: -3, duration: 0.7 },
        0.45,
      )
      .fromTo(
        footRef.current?.children ?? [],
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.05 },
        0.62,
      );

    tlFoldRef.current = tlFold;
    tlCurtainRef.current = tlCurtain;
    return () => {
      tlFold.kill();
      tlCurtain.kill();
      tlFoldRef.current = null;
      tlCurtainRef.current = null;
    };
    // Rebuild when returning from /studio (header unmounts there).
  }, [finishClose, pathname]);

  // Open/close driver: picks the timeline for the mode chosen at open time.
  useEffect(() => {
    const tl =
      modeRef.current === "fold" ? tlFoldRef.current : tlCurtainRef.current;
    if (open) {
      pendingNavRef.current = null;
      setScrollLocked(true);
      queueMicrotask(() => setMounted(true));
      window.dispatchEvent(new CustomEvent("topo:pause"));
      // Before window load + fonts settle, a fold play can race late
      // ScrollTrigger refreshes (hero pin, experience heights) and visibly
      // jank. In that narrow window the fold applies instantly; once the
      // page is settled every open — including the first — animates.
      const instantFold =
        modeRef.current === "fold" && !settledRef.current;
      if (instantFold) ScrollTrigger.refresh();
      if (reducedRef.current || instantFold) {
        tl?.progress(1);
        // Absorb any pending load-driven refresh now (same repaint as the
        // pose jump) so it can't land mid-open later.
        if (instantFold) ScrollTrigger.refresh();
        const rowEls = navRef.current?.querySelectorAll(".nav-row");
        if (rowEls) gsap.set(rowEls, { clearProps: "opacity,transform" });
        requestAnimationFrame(() =>
          firstLinkRef.current?.focus({ preventScroll: true }),
        );
      } else {
        // The paused curtain timeline leaves rotationX(-75) on the rows
        // (its fromTo immediateRender runs at build time). The fold
        // timeline must start from a flat row or the first fold open shows
        // tilted link text until its onComplete clearProps.
        if (modeRef.current === "fold") {
          const rowEls = navRef.current?.querySelectorAll(".nav-row");
          if (rowEls) gsap.set(rowEls, { rotationX: 0 });
        }
        if (tl && tl.progress() === 0) tl.invalidate();
        tl?.timeScale(1).play();
        const t = window.setTimeout(
          () => firstLinkRef.current?.focus({ preventScroll: true }),
          500,
        );
        return () => window.clearTimeout(t);
      }
    } else if (reducedRef.current) {
      tl?.progress(0);
      finishClose();
    } else {
      tl?.timeScale(modeRef.current === "fold" ? 2.6 : 1.6).reverse();
    }
  }, [open, finishClose]);

  // Escape closes and returns focus to the hamburger.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Preview card flips (rotationX) to the newly hovered/focused link's panel.
  useEffect(() => {
    if (!open || reducedRef.current) return;
    const el = previewRef.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { rotationX: 55, y: 14 },
      {
        rotationX: 0,
        y: 0,
        duration: 0.45,
        ease: "power3.out",
        transformPerspective: 900,
      },
    );
    return () => {
      tween.kill();
    };
  }, [activeIdx, open]);

  // Character-scatter micro-hover. Listeners are cleaned up via
  // AbortController + SplitText revert, so reopening never stacks handlers.
  useEffect(() => {
    if (!open || !mounted) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nav = navRef.current;
    if (!nav) return;

    const ac = new AbortController();
    const splits: SplitText[] = [];

    nav.querySelectorAll<HTMLElement>(".nav-link-text").forEach((el) => {
      const split = SplitText.create(el, {
        type: "chars",
        charsClass: "nav-char",
      });
      splits.push(split);
      const chars = split.chars as HTMLElement[];
      const parent = el.parentElement!;

      const onEnter = (e: MouseEvent) => {
        // Neat split-char wave: glyphs lift on a Gaussian bump centered on
        // the cursor's x (no rotation, no random scatter), nudged slightly
        // away from the cursor horizontally.
        const rect = parent.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const bump = (target: HTMLElement, amp: number) => {
          const c = target.offsetLeft + target.offsetWidth / 2;
          const d = Math.abs(c - x);
          return amp * Math.exp(-(d * d) / (2 * 42 * 42));
        };
        gsap.to(chars, {
          x: (i, target) => {
            const t = target as HTMLElement;
            const c = t.offsetLeft + t.offsetWidth / 2;
            return Math.sign(c - x || 1) * bump(t, 5);
          },
          y: (_i, target) => -bump(target as HTMLElement, 9),
          duration: 0.35,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      const onLeave = () => {
        gsap.to(chars, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: "elastic.out(1, 0.5)",
          stagger: 0.012,
          overwrite: "auto",
        });
      };

      parent.addEventListener("mouseenter", onEnter, { signal: ac.signal });
      parent.addEventListener("mouseleave", onLeave, { signal: ac.signal });
    });

    return () => {
      ac.abort();
      splits.forEach((s) => s.revert());
    };
  }, [open, mounted]);

  // Focus trap within header + menu while open.
  const onHeaderKeyDown = (e: React.KeyboardEvent) => {
    if (!open || e.key !== "Tab") return;
    const roots = [headerRef.current, overlayRef.current].filter(
      Boolean,
    ) as HTMLElement[];
    if (roots.length === 0) return;
    const focusables = roots
      .flatMap((root) => [
        ...root.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        ),
      ])
      .filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  };

  const onNavClick = (e: React.MouseEvent, id: string) => {
    if (pathnameRef.current === "/") {
      e.preventDefault();
      // Menu open: close first, scroll when the close finishes
      // (finishClose → runPendingNav). Menu closed (header HIRE ME):
      // scroll right away — pendingNav would never run without a close.
      if (open) pendingNavRef.current = id;
      else scrollToSection(id);
    }
    setOpen(false);
  };

  const toggleMenu = () => {
    if (!open) {
      // Folio-fold only at the hero top; opaque curtain everywhere else.
      const m: MenuMode =
        pathnameRef.current === "/" && window.scrollY < window.innerHeight * 0.3
          ? "fold"
          : "curtain";
      modeRef.current = m;
      setMode(m);
      // No ScrollTrigger.refresh() here: it used to land in a paint before
      // the driver effect ran (visible blink on first open). The driver
      // refreshes immediately before applying/playing the fold instead.
    }
    setOpen((v) => !v);
  };

  const workCover = previews[0];
  const certCover = certifications[0];
  const isFold = mode === "fold";

  // The studio shell has its own header; the public navbar doesn't render there.
  if (pathname.startsWith("/studio")) return null;

  return (
    <>
      <header
        ref={headerRef}
        onKeyDown={onHeaderKeyDown}
        className={`sticky top-0 z-50 h-16 ${
          pathname === "/"
            ? ""
            : "border-b border-white/10 bg-black/80 backdrop-blur-md"
        }`}
      >
        <nav className="relative z-50 mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 md:px-8">
          <Link
            href="/#top"
            scroll={false}
            onClick={(e) => {
              setOpen(false);
              if (pathname === "/") {
                e.preventDefault();
                pendingNavRef.current = "top";
                if (!open) scrollToSection("top");
              }
            }}
            aria-label="Manhill Dwinarno"
            className="relative z-50 block shrink-0 mix-blend-difference"
          >
            <Image
              src="/logo.png"
              alt=""
              width={120}
              height={120}
              sizes="60px"
              className="h-15 w-15"
            />
            <span className="sr-only">Manhill Dwinarno</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/#contact"
              scroll={false}
              onClick={(e) => onNavClick(e, "contact")}
              className="hidden rounded-xl bg-black px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white hover:text-black md:inline-block"
            >
              HIRE ME
            </Link>
            <button
              ref={buttonRef}
              type="button"
              onClick={toggleMenu}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative z-50 grid h-12 w-12 cursor-pointer place-items-center rounded-xl bg-white text-black transition-transform hover:-translate-y-0.5"
            >
              <span aria-hidden="true" className="relative block h-[8px] w-6">
                <span
                  className={`absolute top-0 left-0 block h-[2px] w-6 bg-black transition-transform duration-300 ${
                    open ? "translate-y-[3px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute top-[6px] left-0 block h-[2px] w-6 bg-black transition-transform duration-300 ${
                    open ? "-translate-y-[3px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Menu overlay — sibling of the header (its backdrop-blur on nested
          routes would clip a fixed child). Fold mode: top strip only.
          Curtain mode: full-screen opaque curtains. */}
      <div
        ref={overlayRef}
        inert={!open}
        aria-hidden={!open}
        onKeyDown={onHeaderKeyDown}
        className={`fixed z-[45] ${
          isFold ? "inset-x-0 top-0" : "inset-0 overflow-hidden"
        } ${mounted ? "visible" : "pointer-events-none invisible"}`}
      >
        {/* Curtain panels (curtain mode; held at scaleY 0 in fold mode) */}
        <div
          ref={limeRef}
          aria-hidden="true"
          className="absolute inset-0 origin-top bg-[#FF5A1F]"
          style={{ transform: "scaleY(0)" }}
        />
        <div
          ref={blackRef}
          aria-hidden="true"
          className="absolute inset-0 origin-top bg-black"
          style={{ transform: "scaleY(0)" }}
        />
        {/* Fold-mode backing: darkens the vacated strip so white links and
            dimmed siblings stay readable over the lime folded sheet. */}
        {isFold ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[62dvh] bg-gradient-to-b from-black/90 via-black/70 to-transparent"
          />
        ) : null}

        <div
          className={
            isFold
              ? "relative mx-auto max-w-[1600px] px-4 pt-20 md:px-8"
              : "relative mx-auto grid h-full max-w-[1600px] grid-cols-1 gap-8 px-4 pt-24 pb-10 md:grid-cols-[1.15fr_0.85fr] md:px-8"
          }
        >
          <div
            ref={navRef}
            className={
              isFold
                ? "flex min-w-0 flex-col"
                : "flex h-full min-w-0 flex-col justify-between"
            }
          >
            <nav aria-label="Primary">
              <ul
                className="flex flex-col gap-1 [perspective:1200px]"
                onMouseLeave={() => setHoverIdx(null)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node))
                    setHoverIdx(null);
                }}
              >
                {links.map((l, i) => (
                  <li
                    key={l.id}
                    className={`nav-row ${INDENTS[i]} transition-opacity duration-200 [will-change:transform,opacity] ${
                      hoverIdx === null || hoverIdx === i
                        ? "opacity-100"
                        : "opacity-40"
                    }`}
                  >
                    <Link
                      ref={i === 0 ? firstLinkRef : undefined}
                      href={l.href}
                      scroll={false}
                      onClick={(e) => onNavClick(e, l.id)}
                      onMouseEnter={() => {
                        setHoverIdx(i);
                        setActiveIdx(i);
                      }}
                      onFocus={() => {
                        setHoverIdx(i);
                        setActiveIdx(i);
                      }}
                      className="nav-menu-link group relative flex w-fit items-center gap-4 py-1 focus-visible:outline-none"
                    >
                      <span
                        aria-hidden="true"
                        className="relative z-10 h-[3px] w-0 shrink-0 bg-[#FF5A1F] transition-all duration-300 group-hover:w-8 group-hover:bg-black"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 origin-right scale-x-0 bg-[#FF5A1F] transition-transform duration-[350ms] ease-[cubic-bezier(.7,0,.2,1)] group-hover:origin-left group-hover:scale-x-100"
                      />
                      <span
                        aria-hidden="true"
                        className="nav-link-text relative z-10 block text-[clamp(2.1rem,5.2vw,4rem)] leading-[1.02] font-bold tracking-tighter whitespace-nowrap text-white transition-colors duration-200 group-hover:text-black"
                      >
                        {l.label}
                      </span>
                      <span className="sr-only">{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div
              ref={footRef}
              className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 md:gap-x-6"
            >
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  {...(s.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group relative overflow-hidden rounded-full bg-black/70 px-3 py-1.5 text-sm font-semibold tracking-[0.18em] text-white/70 uppercase backdrop-blur-sm transition-colors duration-200 hover:text-black"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-right scale-x-0 bg-white transition-transform duration-300 ease-[cubic-bezier(.7,0,.2,1)] group-hover:origin-left group-hover:scale-x-100"
                  />
                  <span className="relative z-10">{s.label}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Preview card: overlaps the folded sheet (fold) or centers in
              the right grid cell (curtain). Ghost label is curtain-only. */}
          <div
            className={
              isFold
                ? "absolute top-24 right-8 hidden w-[300px] xl:block"
                : "relative hidden w-full max-w-[420px] items-center justify-center justify-self-center md:flex"
            }
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden ${
                isFold ? "hidden" : ""
              }`}
            >
              <span
                ref={ghostRef}
                className="text-[6.5rem] leading-none font-bold tracking-tighter whitespace-nowrap text-transparent select-none"
                style={{ WebkitTextStroke: "1px rgba(255,90,31,0.22)" }}
              >
                {links[activeIdx].label}
              </span>
            </div>
            <div
              ref={previewRef}
              className="relative aspect-[16/10] w-full -rotate-3 border border-[#FF5A1F]/50 shadow-[14px_14px_0_#FF5A1F] [will-change:transform,opacity]"
            >
              {/* WORK */}
              <div
                aria-hidden={activeIdx !== 0}
                className={`absolute inset-0 bg-[#0A0A0A] transition-opacity duration-300 ${
                  activeIdx === 0
                    ? "z-10 opacity-100"
                    : "pointer-events-none opacity-0"
                }`}
              >
                {workCover ? (
                  <>
                    <Image
                      src={workCover.cover}
                      alt=""
                      fill
                      sizes="(max-width: 1279px) 300px, 420px"
                      quality={90}
                      className="object-contain"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <p className="absolute bottom-6 left-6 text-sm font-semibold uppercase tracking-widest text-[#FF5A1F]">
                      {workCover.title}
                    </p>
                  </>
                ) : null}
              </div>

              {/* EXPERIENCE */}
              <div
                aria-hidden={activeIdx !== 1}
                className={`absolute inset-0 transition-opacity duration-300 ${
                  activeIdx === 1
                    ? "z-10 opacity-100"
                    : "pointer-events-none opacity-0"
                }`}
              >
                <div className="flex h-full flex-col justify-between bg-[#FF5A1F] p-6 text-black">
                  <p className="text-xs font-bold tracking-[0.22em] uppercase">
                    About — Experience
                  </p>
                  <div>
                    <p className="text-5xl font-bold tracking-tighter">
                      2022—26
                    </p>
                    <p className="mt-2 text-sm font-medium text-black/60">
                      Frontend · UI · Web
                    </p>
                  </div>
                </div>
              </div>

              {/* ACHIEVEMENTS */}
              <div
                aria-hidden={activeIdx !== 2}
                className={`absolute inset-0 bg-[#F3EFE3] transition-opacity duration-300 ${
                  activeIdx === 2
                    ? "z-10 opacity-100"
                    : "pointer-events-none opacity-0"
                }`}
              >
                {certCover ? (
                  <Image
                    src={certCover.src.replace(
                      "/image/upload/",
                      "/image/upload/c_pad,w_1050,h_1470,b_rgb:F3EFE3/",
                    )}
                    alt=""
                    fill
                    sizes="420px"
                    unoptimized
                    className="object-contain p-5"
                  />
                ) : null}
              </div>

              {/* CONTACT */}
              <div
                aria-hidden={activeIdx !== 3}
                className={`absolute inset-0 transition-opacity duration-300 ${
                  activeIdx === 3
                    ? "z-10 opacity-100"
                    : "pointer-events-none opacity-0"
                }`}
              >
                <div className="flex h-full flex-col justify-between bg-black p-6">
                  <p className="text-xs font-bold tracking-[0.22em] text-[#FF5A1F] uppercase">
                    Say hello
                  </p>
                  <div>
                    <p className="text-4xl font-bold tracking-tighter text-[#FF5A1F]">
                      manhill
                    </p>
                    <p className="mt-2 text-sm text-white/50">
                      hilmandwinarno@gmail.com
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
