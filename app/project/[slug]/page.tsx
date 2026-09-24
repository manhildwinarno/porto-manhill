import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBySlug, getPublished } from "@/lib/projects";
import TagBadge from "@/components/TagBadge";
import Gallery from "@/components/Gallery";

export function generateStaticParams() {
  return getPublished().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getBySlug(slug);
  if (!project) return { title: "Not found" };
  return {
    title: `${project.title} by Manhill`,
    description: project.tldr,
    openGraph: {
      title: `${project.title} by Manhill`,
      description: project.tldr,
      images: [{ url: project.cover }],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getBySlug(slug);
  if (!project) notFound();

  const shots = [
    { src: project.cover, alt: `${project.title} main view` },
    { src: `${project.cover}?detail=2`, alt: `${project.title} detail view` },
  ];

  return (
    <article className="mx-auto max-w-7xl px-4 py-12">
      <Link href="/#work" className="text-sm text-zinc-400 hover:text-white">
        Back to work
      </Link>
      <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tighter leading-none text-white">
        {project.title}
      </h1>
      <p className="mt-3 font-mono text-xs text-zinc-500">
        {project.discipline} / {project.year} / {project.role}
      </p>
      <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-zinc-300">
        {project.tldr}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {project.craft.map((c) => (
          <TagBadge key={c} label={c} />
        ))}
        {project.context.map((c) => (
          <TagBadge key={c} label={c} />
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {project.stack.map((s) => (
          <span
            key={s}
            className="rounded-full bg-zinc-900 px-3 py-1 font-mono text-xs text-zinc-300"
          >
            {s}
          </span>
        ))}
      </div>
      <div className="mt-10">
        <Gallery shots={shots} />
      </div>
    </article>
  );
}
