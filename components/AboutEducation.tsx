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
    year: "2022–Present",
    title: "Bachelor of Computer Science",
    org: "State University",
    desc: "Core coursework: data structures, web systems, user interfaces, and embedded systems. Active in student dev communities.",
  },
  {
    year: "2024",
    title: "Exchange Program",
    org: "Technical Institute",
    desc: "Intensive module in IoT prototyping and systems design with hands-on sensor integration.",
  },
  {
    year: "2021",
    title: "High School Diploma",
    org: "SMA Negeri 1",
    desc: "Graduated with honors; led the school media and design club producing campus publications.",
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

              <p className="mb-2 font-mono text-xs font-bold uppercase tracking-widest text-[#1E47FB]">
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
