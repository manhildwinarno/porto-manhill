import type { Project } from "@/lib/projects";
import ProjectCard from "./ProjectCard";
import DirectionalReveal from "./DirectionalReveal";

type Props = {
  projects: Project[];
  layout?: "grid" | "bento" | "feature";
  stagger?: boolean;
  tone?: "dark" | "lime";
};

function Card({ project, index, stagger, tone }: { project: Project; index: number; stagger: boolean; tone: "dark" | "lime" }) {
  const card = <ProjectCard project={project} tone={tone} />;
  if (!stagger) return card;
  return (
    <DirectionalReveal direction="up" delay={index * 90}>
      {card}
    </DirectionalReveal>
  );
}

export default function ProjectGrid({ projects, layout = "grid", stagger = false, tone = "dark" }: Props) {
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
          <Card project={first} index={0} stagger={stagger} tone={tone} />
        </div>
        {rest.map((p, i) => (
          <Card key={p.slug} project={p} index={i + 1} stagger={stagger} tone={tone} />
        ))}
      </div>
    );
  }

  if (layout === "feature" && projects.length >= 2) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card project={projects[0]} index={0} stagger={stagger} tone={tone} />
        </div>
        <div className="grid gap-6 lg:col-span-2">
          {projects.slice(1).map((p, i) => (
            <Card key={p.slug} project={p} index={i + 1} stagger={stagger} tone={tone} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, i) => (
        <Card key={p.slug} project={p} index={i} stagger={stagger} tone={tone} />
      ))}
    </div>
  );
}
