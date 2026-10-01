"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { skills } from "@/lib/projects";

gsap.registerPlugin(ScrollTrigger);

const mainLinks = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#achievements", label: "Achievements" },
  { href: "#contact", label: "Contact" },
];

const socials = [
  { href: "https://github.com", label: "GitHub" },
  { href: "https://linkedin.com", label: "LinkedIn" },
  { href: "mailto:hello@example.com", label: "Email" },
];

// Footer with giant headline, sitemap columns, skills strip at bottom,
// and a thin lime accent frame. Adapted from the partner marquee
// pattern: brand identity statement plus logo strip, but replaced
// with skills labels to stay consistent with #wow marquee content.
// Headline has character-stagger reveal per design.md (0.03s stagger).
export default function Footer() {
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = headlineRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>(".footer-char");
      gsap.fromTo(
        chars,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.03,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const splitText = (text: string) =>
    text.split("").map((c, i) => (
      <span key={i} className="footer-char inline-block">
        {c === " " ? "\u00A0" : c}
      </span>
    ));

  return (
    <footer className="relative border-t border-zinc-800 bg-black">
      {/* Lime accent frame on three sides */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-full w-1 bg-[#CDF22B]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-full w-1 bg-[#CDF22B]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-1 w-full bg-[#CDF22B]"
      />

      <div className="mx-auto max-w-[1600px] px-4 md:px-8">
        {/* Headline + columns */}
        <div className="grid gap-12 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h2
              ref={headlineRef}
              className="text-5xl font-bold leading-tight tracking-tighter text-white md:text-7xl"
            >
              <span className="block overflow-hidden">
                <span className="inline-block">{splitText("BUILD.")}</span>
              </span>
              <br />
              <span className="block overflow-hidden">
                <span className="inline-block">{splitText("DESIGN.")}</span>
              </span>
              <br />
              <span className="block overflow-hidden text-[#CDF22B]">
                <span className="inline-block">{splitText("DELIVER.")}</span>
              </span>
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                Sitemap
              </p>
              <ul className="space-y-2">
                {mainLinks.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-zinc-300 transition-colors hover:text-[#CDF22B]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                Connect
              </p>
              <ul className="space-y-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      className="text-sm text-zinc-300 transition-colors hover:text-[#CDF22B]"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Skills strip */}
        <div className="border-t border-zinc-800 py-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">
            What I do
          </p>
          <div className="flex flex-wrap gap-3">
            {skills.map((s) => (
              <span
                key={s}
                className="rounded-full border border-zinc-800 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-400"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-zinc-800 py-6">
          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} Manhill Dwinarno. Engineer × Designer.
          </p>
        </div>
      </div>
    </footer>
  );
}
