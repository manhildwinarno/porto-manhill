import { notFound } from "next/navigation";
import NowEntryForm from "@/components/studio/NowEntryForm";
import NowErrorNotice from "@/components/studio/NowErrorNotice";
import DeleteButton from "@/components/studio/DeleteButton";
import { getAllProjectsAdmin, getNowEntriesAdmin } from "@/lib/store";
import { MAX_NOW_PUBLISHED } from "@/lib/now-config";
import { deleteNowEntry, saveNowEntry } from "../../../../actions";

export default async function EditNowEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }, entries, projects] = await Promise.all([
    params,
    searchParams,
    getNowEntriesAdmin(),
    getAllProjectsAdmin(),
  ]);
  const numericId = parseInt(id, 10);
  const entry = entries.find((item) => item.id === numericId);
  if (!entry) notFound();

  const publishedCount = entries.filter((item) => item.published).length;
  const publishLocked = !entry.published && publishedCount >= MAX_NOW_PUBLISHED;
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
      <h1 className="text-3xl font-bold tracking-tighter">Edit rig</h1>
      <p className="mt-1 text-sm text-white/50">
        {entry.title} · {entry.statusLabel}
      </p>
      <NowErrorNotice code={error} />
      <div className="mt-8">
        <NowEntryForm
          action={saveNowEntry}
          initial={entry}
          projects={options}
          publishLocked={publishLocked}
          submitLabel="Save changes"
        />
      </div>
      <form action={deleteNowEntry} className="mt-6 border-t border-white/10 pt-5">
        <input type="hidden" name="id" value={entry.id} />
        <DeleteButton label="Delete entry" />
      </form>
    </div>
  );
}
