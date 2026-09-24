"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/projects";

// The single marquee on the page. Pauses on hover via CSS.
// Collapses to a static row under reduced motion.
export default function WowStrip({ projects }: { projects: Project[] }) {
  const row = [...projects, ...projects];
  return (
    <div className="wow-mask overflow-hidden border-y border-zinc-800 py-6">
      <div className="wow-track flex w-max items-center gap-6 pr-6">
        {row.map((p, i) => (
          <Link
            key={`${p.slug}-${i}`}
            href={`/project/${p.slug}`}
            className="flex shrink-0 items-center gap-4"
            aria-hidden={i >= projects.length}
            tabIndex={i >= projects.length ? -1 : undefined}
          >
            <span className="relative block h-16 w-24 overflow-hidden rounded-xl border border-zinc-800">
              <Image
                src={p.cover}
                alt=""
                fill
                sizes="96px"
                className="object-cover"
              />
            </span>
            <span className="whitespace-nowrap text-2xl font-semibold tracking-tighter text-white">
              {p.title}
            </span>
            <span className="h-2 w-2 rounded-full bg-[#CDF22B]" />
          </Link>
        ))}
      </div>
    </div>
  );
}
