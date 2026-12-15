import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCaseStudyBlocks } from "@/lib/projects";
import { getProjectBySlug, getPublishedProjects } from "@/lib/store";
import { siteUrl } from "@/lib/site";
import ProjectSlideshow from "@/components/ProjectSlideshow";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export async function generateStaticParams() {
  const published = await getPublishedProjects();
  return published.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Not found" };
  const publishedYear = /^\d{4}$/.test(project.year) ? `${project.year}-01-01` : undefined;
  return {
    title: project.title,
    description: project.tldr,
    ...(siteUrl() ? { alternates: { canonical: `/project/${project.slug}` } } : {}),
    openGraph: {
      type: "article",
      title: project.title,
      description: project.tldr,
      url: `/project/${project.slug}`,
      siteName: "Manhill Dwinarno",
      locale: "en_US",
      ...(publishedYear ? { publishedTime: publishedYear } : {}),
      images: [{ url: project.cover, alt: `${project.title} — ${project.tldr}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.tldr,
      images: [project.cover],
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
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const publishedList = await getPublishedProjects();
  const adjIndex = publishedList.findIndex((p) => p.slug === project.slug);
  const adjacent =
    adjIndex === -1 || publishedList.length === 0
      ? null
      : {
          prev: publishedList[(adjIndex - 1 + publishedList.length) % publishedList.length]!,
          next: publishedList[(adjIndex + 1) % publishedList.length]!,
        };
  const blocks = getCaseStudyBlocks(project);
  const media = project.media?.length ? project.media : [project.cover];
  const publishedYear = /^\d{4}$/.test(project.year) ? `${project.year}-01-01` : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        headline: project.title,
        description: project.tldr,
        image: project.cover,
        author: { "@type": "Person", name: "Hilman Rabbani Dwinarno", alternateName: "Manhill Dwinarno" },
        genre: project.discipline,
        ...(publishedYear ? { datePublished: publishedYear } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "/" },
          { "@type": "ListItem", position: 2, name: "Work", item: "/#work" },
          { "@type": "ListItem", position: 3, name: project.title, item: `/project/${project.slug}` },
        ],
      },
    ],
  };

  return (
    <article className="relative z-10 bg-black text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="mx-auto max-w-[1600px] px-4 md:px-8">
        {/* Top row: back to Work + project stepping */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 py-5">
          <Link
            href="/#work"
            scroll={false}
            className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-medium text-white/70 transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
          >
            Back to work
          </Link>
          {adjacent ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/project/${adjacent.prev.slug}`}
                aria-label={`Previous project: ${adjacent.prev.title}`}
                className="flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm text-white/70 transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
              >
                Prev
              </Link>
              <Link
                href={`/project/${adjacent.next.slug}`}
                aria-label={`Next project: ${adjacent.next.title}`}
                className="flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm text-white/70 transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
              >
                Next
              </Link>
            </div>
          ) : null}
        </div>

        <header className="pt-10 md:pt-16">
          <p className="text-xs font-medium tabular-nums text-[#FF5A1F] md:text-sm">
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

          {project.links ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {linkLabels.map(({ key, label }) =>
                project.links?.[key] ? (
                  <a
                    key={key}
                    href={project.links[key]}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex min-h-[48px] items-center rounded-full px-6 text-base font-semibold transition-all hover:-translate-y-0.5 ${
                      key === "demo"
                        ? "bg-[#FF5A1F] text-black hover:bg-white"
                        : "border border-white/25 text-white hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
                    }`}
                  >
                    {label}
                  </a>
                ) : null,
              )}
            </div>
          ) : null}
        </header>

        {/* Slideshow: every project photo auto-advances (paused on hover,
            focus, offscreen, or reduced motion); filmstrip + lightbox. */}
        <div className="mt-10 md:mt-14">
          <ProjectSlideshow
            slides={media.map((src, i) => ({
              src,
              alt: i === 0 ? `${project.title} main view` : `${project.title} documentation ${i}`,
            }))}
            title={project.title}
          />
        </div>
      </div>

      {/* Case study: metadata aside + accordion blocks */}
      <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <dl className="space-y-5 text-sm">
            <div>
              <dt className="text-xs text-white/55">Year</dt>
              <dd className="mt-1 tabular-nums text-white/85">{project.year}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/55">Discipline</dt>
              <dd className="mt-1 text-white/85">{project.discipline}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/55">Role</dt>
              <dd className="mt-1 text-white/85">{project.role}</dd>
            </div>
            <div>
              <dt className="text-xs text-white/55">Context</dt>
              <dd className="mt-1 text-white/85">
                {project.context.join(", ")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-white/55">Tools</dt>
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

          {/* External links live in the hero CTA row above. */}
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

{/* Process photos live in the hero slideshow + filmstrip above. */}

      {/* Bottom stepping between projects */}
      {adjacent ? (
        <div className="mx-auto max-w-[1600px] px-4 pb-20 md:px-8 md:pb-28">
          <div className="grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
            <Link
              href={`/project/${adjacent.prev.slug}`}
              className="group rounded-2xl border border-white/10 p-6 transition-colors hover:border-[#FF5A1F]/60"
            >
              <span className="text-xs text-white/55">Previous</span>
              <p className="mt-2 text-xl font-medium tracking-[-0.03em] text-white/85 transition-colors group-hover:text-[#FF5A1F] md:text-2xl">
                {adjacent.prev.title}
              </p>
            </Link>
            <Link
              href={`/project/${adjacent.next.slug}`}
              className="group rounded-2xl border border-white/10 p-6 text-right transition-colors hover:border-[#FF5A1F]/60"
            >
              <span className="text-xs text-white/55">Next</span>
              <p className="mt-2 text-xl font-medium tracking-[-0.03em] text-white/85 transition-colors group-hover:text-[#FF5A1F] md:text-2xl">
                {adjacent.next.title}
              </p>
            </Link>
          </div>
          <Link
            href="/#work"
            scroll={false}
            className="mt-8 inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-medium text-white/70 transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
          >
            Back to all work
          </Link>
        </div>
      ) : null}
    </article>
  );
}
