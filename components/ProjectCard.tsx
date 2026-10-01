"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/projects";
import TagBadge from "./TagBadge";

type Props = {
  project: Project;
  tone?: "dark" | "lime";
};

// Project card with notched label tab (title + year) on bottom-right
// corner. Hover raises a lime border frame and slightly lifts the
// notch. Adapted from the helmet gallery pattern: cards with clean
// borders plus a year badge that sits on the border edge.
export default function ProjectCard({ project, tone = "dark" }: Props) {
  const notchRef = useRef<HTMLDivElement>(null);
  const onLime = tone === "lime";
  const notchBg = onLime ? "#CDF22B" : "#000000";
  const notchLine = onLime ? "rgba(0,0,0,0.3)" : "#27272a";
  const borderDefault = onLime ? "rgba(0,0,0,0.15)" : "#27272a";

  useEffect(() => {
    const el = notchRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.transition = "transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)";
          el.style.transform = "scale(1)";
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    el.style.transform = "scale(0.85)";
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Link
      href={`/project/${project.slug}`}
      className="group relative block overflow-hidden rounded-3xl border transition-colors"
      style={{
        borderColor: borderDefault,
        ["--notch-bg" as string]: notchBg,
        ["--notch-line" as string]: notchLine,
      }}
    >
      {/* Cover */}
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-950">
        <Image
          src={project.cover}
          alt={`${project.title} cover`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105 group-hover:brightness-110"
        />
      </div>

      {/* Content */}
      <div className="relative p-6">
        <p
          className={`text-sm leading-relaxed ${
            onLime ? "text-black/80" : "text-zinc-300"
          }`}
        >
          {project.tldr}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TagBadge label={project.discipline} tone={tone} />
          {project.craft.slice(0, 2).map((c) => (
            <TagBadge key={c} label={c} tone={tone} />
          ))}
        </div>

        {/* Notched tab: sits on border edge, background matches section */}
        <div
          ref={notchRef}
          className="notch-tab text-sm font-bold transition-transform group-hover:-translate-y-1"
          style={{
            background: notchBg,
            borderColor: notchLine,
          }}
        >
          <span className={onLime ? "text-black" : "text-white"}>
            {project.title}
          </span>
          <span className="text-[#CDF22B]">{project.year}</span>
        </div>
      </div>

      {/* Lime border frame on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-[#CDF22B] opacity-0 transition-opacity group-hover:opacity-100"
      />

    </Link>
  );
}
