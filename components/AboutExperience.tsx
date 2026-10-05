"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type ExpItem = {
  year: string;
  title: string;
  org: string;
  desc: string;
};

const experiences: ExpItem[] = [
  {
    year: "2025",
    title: "Frontend Developer Intern",
    org: "Tech Startup",
    desc: "Built interactive dashboards and landing pages using React, Next.js, and GSAP animations.",
  },
  {
    year: "2024",
    title: "Freelance UI Designer",
    org: "Self-employed",
    desc: "Delivered brand identity systems, motion graphics, and responsive web designs for 5+ clients.",
  },
  {
    year: "2023",
    title: "Junior Web Developer",
    org: "Campus Agency",
    desc: "Developed university event portals and student-facing tools with full-stack JavaScript.",
  },
];

// About — Experience: horizontal scroll scrub from right to left,
// along a horizontal year line at the top of the track.
export default function AboutExperience() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const track = trackRef.current;
    if (!el || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".exp-card");

      // Horizontal scrub: right-to-left as user scrolls through the section
      gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => "+=" + (track.scrollWidth - window.innerWidth),
          pin: true,
          scrub: 1,
        },
      });

      // Stagger fade-in for cards as they enter viewport
      items.forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            delay: i * 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "left 85%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="about-experience"
      className="relative z-10 overflow-hidden bg-black text-white"
    >
      {/* Year line */}
      <div className="sticky top-0 z-20 border-b border-zinc-800 bg-black px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-[1600px] items-center gap-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#CDF22B]">
            Experience
          </span>
          <div className="h-px flex-1 bg-zinc-800" />
          {experiences.map((e) => (
            <span key={e.year} className="text-sm font-mono text-zinc-500">
              {e.year}
            </span>
          ))}
        </div>
      </div>

      {/* Horizontal scroll track */}
      <div
        ref={trackRef}
        className="flex w-max gap-6 px-4 py-16 md:gap-10 md:px-8 md:py-24"
      >
        {experiences.map((item, i) => (
          <article
            key={i}
            className="exp-card group relative flex w-[420px] shrink-0 flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-8 transition-colors hover:border-[#CDF22B]/40 md:w-[520px]"
          >
            {/* Abstract geometric anchor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gradient-to-br from-[#CDF22B]/15 to-transparent opacity-60 transition-transform duration-700 group-hover:scale-125"
            />

            <p className="mb-2 font-mono text-xs font-bold uppercase tracking-widest text-[#CDF22B]">
              {item.year}
            </p>
            <h3 className="mb-1 text-2xl font-bold">{item.title}</h3>
            <p className="mb-4 text-sm text-zinc-400">{item.org}</p>
            <p className="leading-relaxed text-zinc-300">{item.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
