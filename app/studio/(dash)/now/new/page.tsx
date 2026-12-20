import NowEntryForm from "@/components/studio/NowEntryForm";
import NowErrorNotice from "@/components/studio/NowErrorNotice";
import { getAllProjectsAdmin, getNowEntriesAdmin } from "@/lib/store";
import { MAX_NOW_PUBLISHED } from "@/lib/now-config";
import { saveNowEntry } from "../../../actions";

export default async function NewNowEntryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [entries, projects, params] = await Promise.all([
    getNowEntriesAdmin(),
    getAllProjectsAdmin(),
    searchParams,
  ]);
  const publishedCount = entries.filter((entry) => entry.published).length;
  const nextOrder = entries.reduce((max, entry) => Math.max(max, entry.order + 1), 0);
  const options = projects.map((project) => ({
    slug: project.slug,
    title: project.title,
    published: project.published,
    cover: project.cover,
    media: project.media ?? [],
    demoUrl: project.links?.demo,
  }));

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tighter">New rig</h1>
      <p className="mt-1 text-sm leading-relaxed text-white/50">
        Entri Currently Working untuk Live Rig di home. Judul jadi wordmark raksasa, dashboard jadi
        window depan, PCB jadi slab duotone biru dengan glow.
      </p>
      <NowErrorNotice code={params.error} />
      <div className="mt-8">
        <NowEntryForm
          action={saveNowEntry}
          projects={options}
          publishLocked={publishedCount >= MAX_NOW_PUBLISHED}
          submitLabel="Create entry"
          initial={{
            title: "",
            statusLabel: "",
            projectSlug: null,
            windowSrc: "",
            boardSrc: "",
            liveUrl: null,
            order: nextOrder,
            published: false,
          }}
        />
      </div>
    </div>
  );
}
