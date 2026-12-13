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
import { usePathname } from "next/navigation";
import type { Project } from "@/lib/projects";
import { certifications } from "@/lib/certifications";
import { scrollToSection } from "@/components/SmoothScroll";

gsap.registerPlugin(SplitText);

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

// Sticky header + fullscreen 3D-fold menu (after the folio-fold pattern):
// a lime curtain leads, the black panel folds over it, link rows unfold with
// rotateX in perspective, and the tilted preview card flips to the hovered
// link's visual. Hover = lime wipe block (same language as the Kiln footer
// links) plus a micro character-scatter. Opening pauses the TopoBackground
// (topo:pause) so the fold owns the main thread; closing resumes it.
// Reduced motion skips the timeline entirely (instant state swap).
export default function Navbar({ previews }: { previews: Project[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const limeRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const reducedRef = useRef(false);
  const pendingNavRef = useRef<string | null>(null);
  const pathnameRef = useRef(pathname);

  // Keep the ref in sync after commit (used by the timeline's callbacks).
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

  // Build the fold timeline once. fromTo tweens render their "from" states
  // immediately, so the (still invisible) overlay starts hidden correctly.
  useLayoutEffect(() => {
    reducedRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const lime = limeRef.current;
    const black = blackRef.current;
    const nav = navRef.current;
    if (!lime || !black || !nav) return;

    const rows = nav.querySelectorAll(".nav-row");
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: "power3.out" },
      onReverseComplete: () => {
        setMounted(false);
        window.dispatchEvent(new CustomEvent("topo:resume"));
        runPendingNav();
      },
    });

    tl.fromTo(
      lime,
      { scaleY: 0 },
      { scaleY: 1, duration: 0.5, ease: "power4.inOut" },
      0,
    )
      .fromTo(
        black,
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

    tlRef.current = tl;
    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, [runPendingNav]);

  // Open/close driver.
  useEffect(() => {
    const tl = tlRef.current;
    if (open) {
      pendingNavRef.current = null;
      queueMicrotask(() => setMounted(true));
      window.dispatchEvent(new CustomEvent("topo:pause"));
      if (reducedRef.current) {
        tl?.progress(1);
        requestAnimationFrame(() =>
          firstLinkRef.current?.focus({ preventScroll: true }),
        );
      } else {
        tl?.timeScale(1).play();
        const t = window.setTimeout(
          () => firstLinkRef.current?.focus({ preventScroll: true }),
          500,
        );
        return () => window.clearTimeout(t);
      }
    } else if (reducedRef.current) {
      tl?.progress(0);
      queueMicrotask(() => setMounted(false));
      window.dispatchEvent(new CustomEvent("topo:resume"));
      runPendingNav();
    } else {
      tl?.timeScale(1.6).reverse();
    }
  }, [open, runPendingNav]);

  // Body scroll lock + Escape while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Preview card flips (rotateX) to the newly hovered/focused link's panel.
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
        const rect = parent.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dirX = e.clientX - centerX > 0 ? 1 : -1;
        const dirY = e.clientY - centerY > 0 ? 1 : -1;

        gsap.fromTo(
          chars,
          { x: 0, y: 0, rotation: 0 },
          {
            x: () => gsap.utils.random(-15, 15) * dirX,
            y: () => gsap.utils.random(-20, 20) * dirY,
            rotation: () => gsap.utils.random(-8, 8),
            duration: 0.4,
            ease: "power3.out",
            stagger: 0.012,
          },
        );
      };

      const onLeave = () => {
        gsap.to(chars, {
          x: 0,
          y: 0,
          rotation: 0,
          duration: 0.5,
          ease: "elastic.out(1, 0.5)",
          stagger: 0.01,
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

  // Focus trap within the header while the menu is open.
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
      pendingNavRef.current = id;
    }
    setOpen(false);
  };

  const toggleMenu = () => {
    setOpen((v) => !v);
  };

  const workCover = previews[0];
  const certCover = certifications[0];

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
            className="relative z-50 text-lg font-bold leading-none tracking-tighter text-white mix-blend-difference"
          >
            MANHILL
            <br />
            DWINARNO
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/#contact"
              scroll={false}
              onClick={(e) => onNavClick(e, "contact")}
              className="hidden rounded-xl bg-black px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#CDF22B] hover:text-black md:inline-block"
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

      {/* Fullscreen fold menu — sibling of the header, NOT a child: the
          header's backdrop-blur on nested routes would otherwise become
          its containing block and clip the fixed overlay to 64px. */}
      <div
        ref={overlayRef}
        inert={!open}
        aria-hidden={!open}
        onKeyDown={onHeaderKeyDown}
        className={`fixed inset-0 z-[45] overflow-hidden ${
          mounted ? "visible" : "pointer-events-none invisible"
        }`}
      >
        {/* Double curtain: lime leads, black folds over it */}
        <div
          ref={limeRef}
          aria-hidden="true"
          className="absolute inset-0 origin-top bg-[#CDF22B]"
        />
        <div
          ref={blackRef}
          aria-hidden="true"
          className="absolute inset-0 origin-top bg-black"
        />

        <div className="relative z-10 mx-auto grid h-full max-w-[1600px] grid-cols-1 gap-8 px-4 pt-24 pb-10 md:grid-cols-[1.15fr_0.85fr] md:px-8">
          {/* Links */}
          <div ref={navRef} className="flex min-w-0 flex-col justify-between">
            <nav aria-label="Primary">
              <ul className="flex flex-col gap-1 [perspective:1200px]">
                {links.map((l, i) => (
                  <li key={l.id} className={`nav-row ${INDENTS[i]}`}>
                    <Link
                      ref={i === 0 ? firstLinkRef : undefined}
                      href={l.href}
                      scroll={false}
                      onClick={(e) => onNavClick(e, l.id)}
                      onMouseEnter={() => setActiveIdx(i)}
                      onFocus={() => setActiveIdx(i)}
                      className="group relative flex w-fit items-center gap-4 py-2 md:py-3"
                    >
                      <span
                        aria-hidden="true"
                        className="relative z-10 h-[3px] w-0 shrink-0 bg-[#CDF22B] transition-all duration-300 group-hover:w-8 group-hover:bg-black"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 origin-right scale-x-0 bg-[#CDF22B] transition-transform duration-[350ms] ease-[cubic-bezier(.7,0,.2,1)] group-hover:origin-left group-hover:scale-x-100"
                      />
                      <span
                        aria-hidden="true"
                        className="nav-link-text relative z-10 block text-[clamp(2.6rem,6.5vw,5.8rem)] leading-[0.95] font-bold tracking-tighter whitespace-nowrap text-white transition-colors duration-200 group-hover:text-black"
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
              className="flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-5"
            >
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="group relative px-1 py-0.5 text-sm font-semibold tracking-[0.18em] text-white/60 uppercase transition-colors duration-200 hover:text-black"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-right scale-x-0 bg-[#CDF22B] transition-transform duration-300 ease-[cubic-bezier(.7,0,.2,1)] group-hover:origin-left group-hover:scale-x-100"
                  />
                  <span className="relative z-10">{s.label}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Preview stage (desktop) */}
          <div className="relative hidden items-center justify-center md:flex">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              <span
                ref={ghostRef}
                className="text-[6.5rem] leading-none font-bold tracking-tighter whitespace-nowrap text-transparent select-none"
                style={{ WebkitTextStroke: "1px rgba(205,242,43,0.22)" }}
              >
                {links[activeIdx].label}
              </span>
            </div>

            <div
              ref={previewRef}
              className="relative aspect-[4/5] w-full max-w-[400px] -rotate-3 border border-[#CDF22B]/50 shadow-[14px_14px_0_#CDF22B]"
            >
              {/* WORK */}
              <div
                aria-hidden={activeIdx !== 0}
                className={`absolute inset-0 transition-opacity duration-300 ${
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
                      sizes="400px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <p className="absolute bottom-6 left-6 text-sm font-semibold uppercase tracking-widest text-[#CDF22B]">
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
                <div className="flex h-full flex-col justify-between bg-[#CDF22B] p-6 text-black">
                  <p className="text-xs font-bold tracking-[0.22em] uppercase">
                    About — Experience
                  </p>
                  <div>
                    <p className="text-6xl font-bold tracking-tighter">
                      2025—23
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
                    src={certCover.src}
                    alt=""
                    fill
                    sizes="400px"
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
                  <p className="text-xs font-bold tracking-[0.22em] text-[#CDF22B] uppercase">
                    Say hello
                  </p>
                  <div>
                    <p className="text-5xl font-bold tracking-tighter text-[#CDF22B]">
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
