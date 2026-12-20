import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAllProjectsAdmin, getNowEntriesAdmin } from "@/lib/store";
import { MAX_NOW_PUBLISHED } from "@/lib/now-config";
import { deleteNowEntry } from "../../actions";
import DeleteButton from "@/components/studio/DeleteButton";

export default async function StudioNowPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [entries, projects, params] = await Promise.all([
    getNowEntriesAdmin(),
    getAllProjectsAdmin(),
    searchParams,
  ]);
  const publishedCount = entries.filter((entry) => entry.published).length;
  const projectBySlug = new Map(projects.map((project) => [project.slug, project]));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter">Currently Working</h1>
          <p className="mt-1 text-sm text-white/50">
            {entries.length} items · {publishedCount} / {MAX_NOW_PUBLISHED} Published · urutan
            tampil mengikuti field Order
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/studio/now/new">New entry</Link>} />
      </div>

      {params.saved ? (
        <p className="mt-6 rounded-lg border border-[#1E47FB]/40 bg-[#1E47FB]/10 px-4 py-3 text-sm text-white/80">
          {params.saved === "deleted" ? "Entri dihapus." : "Perubahan tersimpan."}
        </p>
      ) : null}

      {entries.length ? (
        <ul className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10">
          {entries.map((entry) => {
            const linked = entry.projectSlug ? projectBySlug.get(entry.projectSlug) : undefined;
            return (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="font-medium text-white">{entry.title}</p>
                  <p className="mt-0.5 text-sm text-white/55">
                    {entry.statusLabel} · Order {entry.order} ·{" "}
                    {entry.projectSlug ? (
                      <>
                        project {linked?.title ?? entry.projectSlug}
                        {linked && !linked.published ? " (draft)" : ""}
                      </>
                    ) : (
                      "tanpa project"
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={entry.published ? "default" : "secondary"}>
                    {entry.published ? "Published" : "Draft"}
                  </Badge>
                  <Button
                    nativeButton={false}
                    size="sm"
                    variant="outline"
                    render={<Link href={`/studio/now/${entry.id}/edit`}>Edit</Link>}
                  />
                  <form action={deleteNowEntry}>
                    <input type="hidden" name="id" value={entry.id} />
                    <DeleteButton />
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-white/15 px-5 py-10 text-center">
          <p className="text-sm text-white/60">
            Belum ada entri Currently Working. Tambahkan rig pertama untuk menampilkannya di home.
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              nativeButton={false}
              render={<Link href="/studio/now/new">New entry</Link>}
            />
          </div>
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-white/40">
        Maksimal {MAX_NOW_PUBLISHED} entri Published tampil di home sebagai Rig Bench: entri pertama
        (Order terkecil) naik panggung, sisanya menjadi mini monitor di rail. Draft tidak pernah
        tampil.
      </p>
    </div>
  );
}
