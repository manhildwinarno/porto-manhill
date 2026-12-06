"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import type { Project } from "@/lib/projects";

import { usePathname } from "next/navigation";
import { scrollToSection } from "@/components/SmoothScroll";

gsap.registerPlugin(SplitText);

const links = [
  { href: "/#work", id: "work", label: "WORK" },
  { href: "/#about", id: "about", label: "ABOUT" },
  { href: "/#achievements", id: "achievements", label: "PROOF" },
  { href: "/#contact", id: "contact", label: "CONTACT" },
];

const socials = [
  { href: "https://github.com", label: "GitHub" },
  { href: "https://linkedin.com", label: "LinkedIn" },
  { href: "https://instagram.com", label: "Instagram" },
];

// Sticky header with a fullscreen overlay menu. The overlay cycles
// project covers as background previews while nav links use GSAP
// SplitText to push characters away from cursor on hover. Menu is a
// focus-managed dialog: Escape closes, body scroll locks.
export default function Navbar({ previews }: { previews: Project[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);
  const splitsRef = useRef<SplitText[]>([]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open || previews.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setActive((v) => (v + 1) % previews.length),
      2200,
    );
    return () => window.clearInterval(id);
  }, [open, previews.length]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !open) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    splitsRef.current.forEach((s) => s.revert());
    splitsRef.current = [];

    const linkEls = nav.querySelectorAll<HTMLElement>(".nav-link-text");
    linkEls.forEach((el) => {
      const split = SplitText.create(el, {
        type: "chars",
        charsClass: "nav-char",
      });
      splitsRef.current.push(split);

      const chars = split.chars;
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

      parent.addEventListener("mouseenter", onEnter);
      parent.addEventListener("mouseleave", onLeave);
    });

    return () => {
      splitsRef.current.forEach((s) => s.revert());
      splitsRef.current = [];
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 h-16 ${
        pathname === "/" ? "" : "border-b border-white/10 bg-black/80 backdrop-blur-md"
      }`}
    >
      <nav className="relative z-50 mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 md:px-8">
        <Link
          href="/#top"
          scroll={false}
          onClick={(e) => {
            if (pathname === "/") {
              e.preventDefault();
              scrollToSection("top");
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
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                scrollToSection("contact");
              }
            }}
            className="hidden rounded-xl border border-white/20 bg-black px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white hover:text-black md:inline-block"
          >
            HIRE ME
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative z-50 grid h-12 w-12 place-items-center rounded-xl bg-white text-black transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            {open ? (
              <span className="text-xl leading-none">x</span>
            ) : (
              <span className="flex flex-col gap-[5px]">
                <span className="block h-[2px] w-6 bg-black" />
                <span className="block h-[2px] w-6 bg-black" />
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Fullscreen overlay */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 z-40 bg-black transition-[opacity,visibility] duration-500 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="mx-auto grid h-full max-w-[1600px] grid-cols-1 gap-8 px-4 pt-24 pb-10 md:grid-cols-2 md:px-8">
          {/* Cycling preview stack */}
          <div className="relative hidden md:block">
            {previews.map((p, i) => (
              <div
                key={p.slug}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              >
                <Image
                  src={p.cover}
                  alt=""
                  fill
                  sizes="50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <p className="absolute bottom-6 left-6 text-sm font-semibold uppercase tracking-widest text-[#CDF22B]">
                  {p.title}
                </p>
              </div>
            ))}
          </div>

          {/* Giant nav links with character split hover */}
          <div ref={navRef} className="flex flex-col justify-between">
            <ul className="flex flex-col gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    scroll={false}
                    onClick={(e) => {
                      setOpen(false);
                      if (pathname === "/") {
                        e.preventDefault();
                        scrollToSection(l.id);
                      }
                    }}
                    className="group block overflow-visible py-3"
                  >
                    <span
                      className="nav-link-text block text-5xl font-bold tracking-tighter text-white md:text-7xl"
                      aria-hidden="true"
                    >
                      {l.label}
                    </span>
                    <span className="sr-only">{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-6 border-t border-zinc-800 pt-6">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="text-sm font-semibold uppercase tracking-widest text-zinc-400 transition-colors hover:text-[#CDF22B]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
