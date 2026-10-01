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

// Footer per design.md: massive centered headline with char stagger reveal,
// large abstract lime graphic centerpiece (~400px outlined monogram or layered shapes),
// 2-column nav grid below, scrolling skills marquee at bottom, lime frame 3 sides.
export default function Footer() {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const centerpieceRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = headlineRef.current;
    const centerpiece = centerpieceRef.current;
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
          duration: 1,
          stagger: 0.03,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        },
      );

      // Centerpiece fade+scale after headline
      if (centerpiece) {
        gsap.fromTo(
          centerpiece,
          { scale: 0.95, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: "expo.out",
            delay: 0.4,
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
          },
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  // Marquee loop
  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const content = marquee.querySelector(".marquee-content");
    if (!content) return;

    const clone = content.cloneNode(true) as HTMLElement;
    marquee.appendChild(clone);

    gsap.to([content, clone], {
      x: "-100%",
      duration: 60,
      ease: "none",
      repeat: -1,
    });
  }, []);

  const splitText = (text: string) =>
    text.split("").map((c, i) => (
      <span key={i} className="footer-char inline-block">
        {c === " " ? "\u00A0" : c}
      </span>
    ));

  return (
    <footer className="relative bg-black">
      {/* Lime accent frame on three sides */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-full w-[2px] bg-[#CDF22B]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-full w-[2px] bg-[#CDF22B]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full bg-[#CDF22B]"
      />

      <div className="mx-auto max-w-[1600px] px-4 py-16 md:px-8 md:py-24">
        {/* Massive centered headline */}
        <h2
          ref={headlineRef}
          className="mx-auto mb-12 max-w-5xl text-center text-6xl font-bold leading-[1.1] tracking-tighter text-white md:mb-16 md:text-8xl lg:text-9xl"
        >
          {splitText("BUILD.")}
          <br />
          {splitText("DESIGN.")}
          <br />
          <span className="text-[#CDF22B]">{splitText("DELIVER.")}</span>
        </h2>

        {/* Large abstract lime graphic centerpiece: outlined "M" monogram */}
        <div
          ref={centerpieceRef}
          aria-hidden="true"
          className="mx-auto mb-16 flex h-[300px] w-[300px] items-center justify-center md:mb-24 md:h-[400px] md:w-[400px]"
        >
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full"
            fill="none"
            stroke="#CDF22B"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Abstract layered rectangles with outlined "M" negative space */}
            <rect x="20" y="40" width="160" height="120" rx="8" opacity="0.3" />
            <rect x="30" y="50" width="140" height="100" rx="6" opacity="0.5" />
            {/* "M" shape with geometric construction */}
            <path d="M 60 140 L 60 80 L 100 120 L 140 80 L 140 140" strokeWidth="6" />
          </svg>
        </div>

        {/* 2-column nav grid */}
        <div className="mx-auto mb-16 grid max-w-4xl gap-12 md:mb-24 md:grid-cols-2">
          <div>
            <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Pages
            </p>
            <ul className="space-y-3">
              {mainLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-4xl font-bold text-white transition-colors hover:text-[#CDF22B] md:text-6xl"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="text-right">
            <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Follow on
            </p>
            <ul className="space-y-3">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    className="text-2xl font-semibold text-white transition-colors hover:text-[#CDF22B] md:text-3xl"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Scrolling skills marquee */}
        <div className="relative overflow-hidden border-t border-[#CDF22B] py-8">
          <div ref={marqueeRef} className="flex whitespace-nowrap">
            <div className="marquee-content flex items-center gap-12">
              {skills.map((s, i) => (
                <span
                  key={i}
                  className="text-4xl font-bold uppercase tracking-wider text-[#CDF22B] md:text-6xl"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Micro legal */}
        <div className="mt-8 text-center">
          <p className="text-[11px] text-zinc-600">
            © {new Date().getFullYear()} Manhill Dwinarno. Engineer × Designer.
          </p>
        </div>
      </div>
    </footer>
  );
}
