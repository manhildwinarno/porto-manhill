import type { Project } from "@/lib/projects";
import ProjectCard from "./ProjectCard";

type Props = {
  projects: Project[];
  layout?: "grid" | "bento" | "feature";
};

export default function ProjectGrid({ projects, layout = "grid" }: Props) {
  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-800 p-10 text-center">
        <p className="text-lg font-semibold text-white">Nothing here yet</p>
        <p className="mt-2 text-sm text-zinc-400">
          New work in this discipline is on the way.
        </p>
      </div>
    );
  }

  if (layout === "bento" && projects.length >= 3) {
    const [first, ...rest] = projects;
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="md:row-span-2">
          <ProjectCard project={first} />
        </div>
        {rest.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    );
  }

  if (layout === "feature" && projects.length >= 2) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ProjectCard project={projects[0]} />
        </div>
        <div className="grid gap-6 lg:col-span-2">
          {projects.slice(1).map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <ProjectCard key={p.slug} project={p} />
      ))}
    </div>
  );
}
