"use client";

import { useMemo, useState } from "react";
import type { Discipline, Project } from "@/lib/projects";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ProjectCard from "./ProjectCard";
import DirectionalReveal from "./DirectionalReveal";

const tabs: Array<{ value: "All" | Discipline; label: string }> = [
  { value: "All", label: "All" },
  { value: "Engineering", label: "Engineer" },
  { value: "Visual", label: "Visual" },
  { value: "Physical", label: "Physical" },
];

export default function WorkFilter({
  projects,
  tone = "dark",
}: {
  projects: Project[];
  tone?: "dark" | "lime";
}) {
  const [activeTab, setActiveTab] = useState<string>("All");
  const onLime = tone === "lime";

  const visible = useMemo(
    () =>
      activeTab === "All"
        ? projects
        : projects.filter((p) => p.discipline === activeTab),
    [projects, activeTab],
  );

  const counts = useMemo(() => {
    const m = new Map<string, number>([["All", projects.length]]);
    for (const t of tabs) {
      if (t.value === "All") continue;
      m.set(t.value, projects.filter((p) => p.discipline === t.value).length);
    }
    return m;
  }, [projects]);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => setActiveTab(val ?? "All")}
      className="w-full"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        {/* Underline-index treatment on the shadcn line variant: mono
            uppercase labels + counts, lime rule + lime active underline.
            No pill chrome. */}
        <TabsList
          variant="line"
          className="h-auto w-full justify-start gap-6 overflow-x-auto rounded-none border-b border-zinc-800 bg-transparent p-0 md:gap-10"
        >
          {tabs.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="group flex-none gap-0 rounded-none border-0 px-1 pt-2 pb-4 font-mono text-xs uppercase tracking-[0.25em] text-zinc-500 transition-colors hover:text-white data-active:bg-transparent data-active:text-white md:text-sm dark:text-zinc-500 dark:hover:text-white dark:data-active:bg-transparent dark:data-active:text-white"
            >
              {/* Active index rule — explicit element, not the base ::after
                  (its group-data positioning never matches this DOM). */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-px hidden h-[2px] rounded-full bg-[#CDF22B] group-[[data-active]]:block"
              />
              {t.label}
              <span
                aria-hidden="true"
                className="ml-2 text-[10px] tracking-normal text-zinc-600"
              >
                {counts.get(t.value) ?? 0}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        <p
          className={`font-mono text-xs whitespace-nowrap ${
            onLime ? "text-black/70" : "text-zinc-500"
          }`}
          aria-live="polite"
        >
          Showing {visible.length} of {projects.length}
        </p>
      </div>

      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value} className="mt-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((p, i) => (
              <DirectionalReveal
                key={`${t.value}-${p.slug}`}
                direction="up"
                delay={i * 90}
              >
                <ProjectCard project={p} tone={tone} />
              </DirectionalReveal>
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
