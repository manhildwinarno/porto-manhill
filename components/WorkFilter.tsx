"use client";

import { useMemo, useState } from "react";
import type { Discipline, Project } from "@/lib/projects";
import ProjectGrid from "./ProjectGrid";

const tabs: Array<"All" | Discipline> = ["All", "Engineering", "Visual", "Physical"];

export default function WorkFilter({
  projects,
  tone = "dark",
}: {
  projects: Project[];
  tone?: "dark" | "lime";
}) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const onLime = tone === "lime";

  const visible = useMemo(
    () => (tab === "All" ? projects : projects.filter((p) => p.discipline === tab)),
    [projects, tab],
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter work">
        {tabs.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors active:translate-y-[1px] ${
              tab === t
                ? onLime
                  ? "bg-black text-[#CDF22B]"
                  : "bg-[#CDF22B] text-black"
                : onLime
                  ? "border border-black/30 text-black"
                  : "border border-zinc-700 text-zinc-300"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <p
        className={`mt-4 font-mono text-xs ${onLime ? "text-black/60" : "text-zinc-500"}`}
        aria-live="polite"
      >
        Showing {visible.length} of {projects.length}
      </p>
      <div className="mt-6">
        <ProjectGrid projects={visible} tone={tone} stagger />
      </div>
    </div>
  );
}
