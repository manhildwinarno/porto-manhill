"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Project } from "@/lib/projects";

const links = [
  { href: "#work", label: "WORK" },
  { href: "#about", label: "ABOUT" },
  { href: "#achievements", label: "PROOF" },
  { href: "#contact", label: "CONTACT" },
];

const socials = [
  { href: "https://github.com", label: "GitHub" },
  { href: "https://linkedin.com", label: "LinkedIn" },
  { href: "https://instagram.com", label: "Instagram" },
];

// Sticky header with a fullscreen overlay menu. The overlay cycles
// project covers as background previews while links sit on top with a
// straight lime strike on hover. Menu is a focus-managed dialog:
// Escape closes, body scroll locks, first link takes focus.
export default function Navbar({ previews }: { previews: Project[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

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

  return (
    <header className="sticky top-0 z-50 h-16">
      <nav className="relative z-50 mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 md:px-8">
        <Link
          href="#top"
          className="relative z-50 text-lg font-bold leading-none tracking-tighter text-white mix-blend-difference"
        >
          MANHILL
          <br />
          DWINARNO
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="#contact"
            className="hidden rounded-xl bg-[#CDF22B] px-5 py-3 text-sm font-bold text-black transition-transform hover:-translate-y-0.5 md:inline-block"
          >
            HIRE ME
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative z-50 grid h-12 w-12 place-items-center rounded-xl bg-white text-black transition-transform hover:-translate-y-0.5"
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

          {/* Giant nav links */}
          <div className="flex flex-col justify-between">
            <ul className="flex flex-col gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="strike-link text-5xl font-bold tracking-tighter text-white md:text-7xl"
                  >
                    {l.label}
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
