"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type EduItem = {
  year: string;
  title: string;
  org: string;
  desc: string;
};

const education: EduItem[] = [
  {
    year: "2024–Present",
    title: "Bachelor of Applied Science — Computer Engineering Technology",
    org: "IPB University — Bogor",
    desc: "Coursework in industrial automation & PLC systems, IoT, embedded systems, digital design & PCB layout, computer networking, cloud computing, and web development.",
  },
  {
    year: "2021–2024",
    title: "IPA (Science)",
    org: "SMA TQT Madinatul Qur'an — Depok",
    desc: "Science program at TQT Madinatul Qur'an, Depok, West Java.",
  },
];

// About — Education: vertical scroll scrub (top → down)
// along a vertical year line on the left edge.
export default function AboutEducation() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".edu-card");
      const line = el.querySelector<HTMLElement>(".edu-year-line");

      // Year line grows downward on scroll
      gsap.to(line, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          end: "bottom 30%",
          scrub: 1,
        },
      });

      // Cards fade+slide from top to position
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: i * 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  // This section is full-bleed lime: fade the global topo layer to a
  // whisper (32%) while it's on screen so contours stay barely-there
  // texture instead of crossing the card text.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.dispatchEvent(
          new CustomEvent(entry.isIntersecting ? "topo:suppress" : "topo:unsuppress", {
            detail: { opacity: 0.32 },
          }),
        );
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.dispatchEvent(new CustomEvent("topo:unsuppress"));
    };
  }, []);

  return (
    <section
      ref={root}
      id="about-education"
      className="relative z-10 overflow-hidden bg-[#CDF22B] text-black"
    >
      <div className="mx-auto flex max-w-[1600px] gap-8 px-4 py-16 md:gap-16 md:px-8 md:py-24">
        {/* Vertical year line */}
        <div className="relative hidden shrink-0 flex-col items-center md:flex">
          <span className="mb-6 text-xs font-semibold uppercase tracking-widest text-black/50">
            Education
          </span>
          <div className="relative flex flex-1 flex-col items-center">
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-black/15" />
            <div className="edu-year-line absolute inset-y-0 left-1/2 w-px -translate-x-1/2 origin-top bg-black scale-y-0" />
          </div>
        </div>

        {/* Cards */}
        <div className="flex flex-1 flex-col gap-6">
          {education.map((item, i) => (
            <article
              key={i}
              className="edu-card group relative overflow-hidden rounded-3xl border border-black/15 bg-white p-8 transition-all hover:border-black/30 md:p-10"
            >
              {/* Geometric accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-3xl bg-[#CDF22B]/20 rotate-12 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-6"
              />

              <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#1E47FB] uppercase">
                {item.year}
              </p>
              <h3 className="mb-1 text-2xl font-bold tracking-tighter md:text-3xl">
                {item.title}
              </h3>
              <p className="mb-3 text-sm font-semibold text-zinc-600">{item.org}</p>
              <p className="leading-relaxed text-zinc-600">{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
