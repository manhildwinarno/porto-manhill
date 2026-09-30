"use client";

import { useMemo, useState } from "react";
import type { Discipline, Project } from "@/lib/projects";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ProjectCard from "./ProjectCard";
import DirectionalReveal from "./DirectionalReveal";

const tabsList: Array<"All" | Discipline> = [
  "All",
  "Engineering",
  "Visual",
  "Physical",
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

  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => setActiveTab(val ?? "All")}
      className="w-full"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <TabsList
          className={`flex-wrap rounded-full p-1.5 ${
            onLime
              ? "border border-black/20 bg-black/10 text-black"
              : "border border-zinc-800 bg-zinc-900 text-zinc-400"
          }`}
        >
          {tabsList.map((t) => (
            <TabsTrigger
              key={t}
              value={t}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                onLime
                  ? "text-black hover:text-black data-active:bg-black data-active:text-[#CDF22B]"
                  : "text-zinc-400 hover:text-white data-active:bg-[#CDF22B] data-active:text-black"
              }`}
            >
              {t}
            </TabsTrigger>
          ))}
        </TabsList>

        <p
          className={`font-mono text-xs ${
            onLime ? "text-black/70" : "text-zinc-500"
          }`}
          aria-live="polite"
        >
          Showing {visible.length} of {projects.length}
        </p>
      </div>

      {tabsList.map((t) => (
        <TabsContent key={t} value={t} className="mt-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((p, i) => (
              <DirectionalReveal
                key={`${t}-${p.slug}`}
                direction="up"
                delay={i * 80}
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
