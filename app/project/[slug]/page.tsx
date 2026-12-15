import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAdjacentProjects,
  getBySlug,
  getCaseStudyBlocks,
  getPublished,
} from "@/lib/projects";
import Gallery from "@/components/Gallery";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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

const linkLabels: { key: "demo" | "repo" | "repo2" | "video" | "video2"; label: string }[] = [
  { key: "demo", label: "Live site" },
  { key: "repo", label: "Repository" },
  { key: "repo2", label: "Firmware & OTA releases" },
  { key: "video", label: "Video" },
  { key: "video2", label: "Video — Greenhouse tank" },
];

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getBySlug(slug);
  if (!project) notFound();

  const adjacent = getAdjacentProjects(project.slug);
  const blocks = getCaseStudyBlocks(project);
  const media = project.media?.length ? project.media : [project.cover];
  const hero = media[0];
  const process = media.slice(1);

  return (
    <article className="relative z-10 bg-black text-white">
      <div className="mx-auto max-w-[1600px] px-4 md:px-8">
        {/* Top row: back to the Work dial + project stepping */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 py-5">
          <Link
            href="/#work"
            scroll={false}
            className="text-sm text-white/60 transition-colors hover:text-[#CDF22B]"
          >
            Back to work
          </Link>
          {adjacent ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/project/${adjacent.prev.slug}`}
                aria-label={`Previous project: ${adjacent.prev.title}`}
                className="flex h-9 items-center rounded-full border border-white/15 px-4 text-xs text-white/60 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                Prev
              </Link>
              <Link
                href={`/project/${adjacent.next.slug}`}
                aria-label={`Next project: ${adjacent.next.title}`}
                className="flex h-9 items-center rounded-full border border-white/15 px-4 text-xs text-white/60 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                Next
              </Link>
            </div>
          ) : null}
        </div>

        <header className="pt-10 md:pt-16">
          <p className="text-xs font-medium tabular-nums text-[#CDF22B] md:text-sm">
            {project.year} · {project.discipline} · {project.role}
          </p>
          <h1 className="mt-4 max-w-[20ch] text-[clamp(2.6rem,6vw,5.5rem)] font-medium leading-[0.94] tracking-[-0.05em]">
            {project.title}
          </h1>
          <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-white/65 md:text-lg">
            {project.tldr}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {[...project.craft, ...project.context].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/60"
              >
                {tag}
              </span>
            ))}
          </div>
        </header>

        {/* Documentation hero */}
        <figure data-no-topo className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] md:mt-14">
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={hero}
              alt={`${project.title} main view`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1200px"
              quality={90}
              className="object-contain"
            />
          </div>
        </figure>
      </div>

      {/* Case study: metadata aside + accordion blocks */}
      <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <dl className="space-y-5 text-sm">
            <div>
              <dt className="text-xs text-white/40">Year</dt>
              <dd className="mt-1 tabular-nums text-white/85">{project.year}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/40">Discipline</dt>
              <dd className="mt-1 text-white/85">{project.discipline}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/40">Role</dt>
              <dd className="mt-1 text-white/85">{project.role}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/40">Context</dt>
              <dd className="mt-1 text-white/85">
                {project.context.join(", ")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-white/40">Tools</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/70"
                  >
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          </dl>

          {project.links ? (
            <div className="mt-8 border-t border-white/10 pt-5">
              <p className="text-xs text-white/40">External</p>
              <ul className="mt-3 space-y-2">
                {linkLabels.map(({ key, label }) =>
                  project.links?.[key] ? (
                    <li key={key}>
                      <a
                        href={project.links[key]}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-white/70 underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#CDF22B] hover:decoration-[#CDF22B]/60"
                      >
                        {label}
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          ) : null}
        </aside>

        <Accordion
          defaultValue={blocks.length ? [blocks[0].id] : []}
          className="border-t border-white/10"
        >
          {blocks.map((block, i) => (
            <AccordionItem
              key={block.id}
              value={block.id}
              className="border-b border-white/10"
            >
              <AccordionTrigger className="items-center gap-4 py-6 hover:no-underline">
                <span className="flex items-baseline gap-4">
                  <span className="text-xs tabular-nums text-white/35">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lg font-medium tracking-[-0.02em] text-white md:text-xl">
                    {block.label}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-7">
                <p className="max-w-[68ch] pl-8 text-[15px] leading-relaxed text-white/60">
                  {block.content}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {process.length > 0 ? (
        <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8 md:pb-24">
          <h2 className="border-t border-white/10 pt-6 text-xs text-white/40">
            Process
          </h2>
          <div className="mt-8">
            <Gallery
              shots={process.map((src, i) => ({
                src,
                alt: `${project.title} process image ${i + 1}`,
              }))}
            />
          </div>
        </div>
      ) : null}

      {/* Bottom stepping between projects */}
      {adjacent ? (
        <div className="mx-auto max-w-[1600px] px-4 pb-20 md:px-8 md:pb-28">
          <div className="grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
            <Link
              href={`/project/${adjacent.prev.slug}`}
              className="group rounded-2xl border border-white/10 p-6 transition-colors hover:border-[#CDF22B]/60"
            >
              <span className="text-xs text-white/40">Previous</span>
              <p className="mt-2 text-xl font-medium tracking-[-0.03em] text-white/85 transition-colors group-hover:text-[#CDF22B] md:text-2xl">
                {adjacent.prev.title}
              </p>
            </Link>
            <Link
              href={`/project/${adjacent.next.slug}`}
              className="group rounded-2xl border border-white/10 p-6 text-right transition-colors hover:border-[#CDF22B]/60"
            >
              <span className="text-xs text-white/40">Next</span>
              <p className="mt-2 text-xl font-medium tracking-[-0.03em] text-white/85 transition-colors group-hover:text-[#CDF22B] md:text-2xl">
                {adjacent.next.title}
              </p>
            </Link>
          </div>
          <Link
            href="/#work"
            scroll={false}
            className="mt-8 inline-block text-sm text-white/50 transition-colors hover:text-[#CDF22B]"
          >
            Back to all work
          </Link>
        </div>
      ) : null}
    </article>
  );
}
