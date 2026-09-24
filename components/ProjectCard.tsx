import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/projects";
import TagBadge from "./TagBadge";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/project/${project.slug}`}
      className="group block overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 transition-colors hover:border-[#CDF22B]"
    >
      <div className="relative aspect-[3/2] overflow-hidden">
        <Image
          src={project.cover}
          alt={`${project.title} cover`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-xl font-semibold tracking-tight text-white">
            {project.title}
          </h3>
          <span className="shrink-0 font-mono text-xs text-zinc-500">
            {project.year}
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-400">{project.role}</p>
        <p className="mt-3 text-sm leading-relaxed text-zinc-300">
          {project.tldr}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TagBadge label={project.discipline} />
          {project.craft.map((c) => (
            <TagBadge key={c} label={c} />
          ))}
        </div>
      </div>
    </Link>
  );
}
