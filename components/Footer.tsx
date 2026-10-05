"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import MagneticButton from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const socials = [
  { href: "https://linkedin.com", label: "LinkedIn" },
  { href: "https://github.com", label: "GitHub" },
  { href: "https://instagram.com", label: "Instagram" },
  { href: "mailto:hello@example.com", label: "Email" },
];

const navLinks = [
  { href: "#top", label: "Top" },
  { href: "#work", label: "Work" },
  { href: "#about-experience", label: "Experience" },
  { href: "#about-education", label: "Education" },
  { href: "#achievements", label: "Achievements" },
];

// Footer (Contact merged) per Redesign v2 spec:
// - Headline char reveal (0.03s stagger)
// - Abstract geometric lime shape centerpiece with scale+opacity reveal + subtle pulse loop
// - Social action buttons using MagneticButton
// - Clean nav and copyright, no clipped framing or SVG scribbles
export default function Footer() {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const centerpieceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = headlineRef.current;
    const centerpiece = centerpieceRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>(".footer-char");

      // Char stagger reveal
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

      // Centerpiece reveal + continuous subtle pulse
      if (centerpiece) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        });

        tl.fromTo(
          centerpiece,
          { scale: 0.85, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: "expo.out",
            delay: 0.3,
          },
        ).to(centerpiece, {
          scale: 1.05,
          duration: 2.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      }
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
    <footer id="contact" className="relative z-10 overflow-hidden bg-black text-white">
      <div className="mx-auto max-w-[1600px] px-4 py-20 md:px-8 md:py-32">
        {/* Massive headline */}
        <h2
          ref={headlineRef}
          className="mx-auto mb-12 max-w-5xl text-center text-6xl font-bold leading-[1.05] tracking-tighter sm:text-7xl md:mb-16 md:text-8xl lg:text-9xl"
        >
          {splitText("BUILD.")}
          <br />
          {splitText("DESIGN.")}
          <br />
          <span className="text-[#CDF22B]">{splitText("DELIVER.")}</span>
        </h2>

        {/* Abstract lime centerpiece: concentric geometric circles */}
        <div
          ref={centerpieceRef}
          aria-hidden="true"
          className="mx-auto mb-16 flex h-48 w-48 items-center justify-center rounded-full border-2 border-[#CDF22B]/30 md:mb-20 md:h-64 md:w-64"
        >
          <div className="flex h-32 w-32 items-center justify-center rounded-full border border-[#CDF22B]/50 md:h-44 md:w-44">
            <div className="h-12 w-12 rounded-full bg-[#CDF22B]" />
          </div>
        </div>

        {/* Magnetic social actions */}
        <div className="mb-16 flex flex-wrap items-center justify-center gap-4 md:mb-24">
          {socials.map((s) => (
            <MagneticButton key={s.label} href={s.href} variant="black">
              {s.label}
            </MagneticButton>
          ))}
        </div>

        {/* Bottom bar: nav links + copyright */}
        <div className="flex flex-col items-center justify-between gap-6 border-t border-zinc-900 pt-8 sm:flex-row">
          <ul className="flex flex-wrap items-center gap-6">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="font-mono text-xs uppercase tracking-widest text-zinc-500 transition-colors hover:text-[#CDF22B]"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="font-mono text-xs text-zinc-600">
            © {new Date().getFullYear()} Manhill Dwinarno. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
