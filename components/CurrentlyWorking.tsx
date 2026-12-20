import NowScene, { type NowRig } from "@/components/NowScene";
import { getPublishedNowEntries } from "@/lib/store";
import type { Project } from "@/lib/projects";

function safeLiveUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? value : null;
  } catch {
    return null;
  }
}

// Currently Working: Rig Deck. Resolves DB-backed (or static fallback)
// entries against the published projects list: the first entry (lowest
// order) starts active in the Rig Deck; the rest peek from behind it. The
// project link only powers the "View case study" CTA when that project is
// still published; images, title, status and live URL belong to the entry.
export default async function CurrentlyWorking({ projects }: { projects: Project[] }) {
  const entries = await getPublishedNowEntries();
  const rigs: NowRig[] = entries.map((entry) => {
    const project = entry.projectSlug
      ? projects.find((item) => item.slug === entry.projectSlug)
      : undefined;
    return {
      id: entry.id,
      title: entry.title,
      statusLabel: entry.statusLabel,
      projectHref: project ? `/project/${project.slug}` : null,
      liveUrl: safeLiveUrl(entry.liveUrl),
      windowSrc: entry.windowSrc,
      boardSrc: entry.boardSrc,
    };
  });

  if (!rigs.length) return null;

  return <NowScene rigs={rigs} />;
}
