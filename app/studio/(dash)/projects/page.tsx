import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAllProjectsAdmin } from "@/lib/store";
import { deleteProject } from "../../actions";
import DeleteButton from "@/components/studio/DeleteButton";

export default async function StudioProjectsPage() {
  const projects = await getAllProjectsAdmin();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter">Projects</h1>
          <p className="mt-1 text-sm text-white/50">{projects.length} items · urutan tampil mengikuti field Order</p>
        </div>
        <Button nativeButton={false} render={<Link href="/studio/projects/new">New project</Link>} />
      </div>

      <ul className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10">
        {projects.map((p) => (
          <li key={p.slug} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <p className="font-medium text-white">{p.title}</p>
              <p className="mt-0.5 text-sm text-white/40">
                /{p.slug} · {p.year} · {p.discipline}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={p.published ? "default" : "secondary"}>{p.published ? "Published" : "Draft"}</Badge>
              {p.featured ? <Badge variant="outline">Featured</Badge> : null}
              <Button nativeButton={false} size="sm" variant="outline" render={<Link href={`/studio/projects/${p.slug}/edit`}>Edit</Link>} />
              <form action={deleteProject}>
                <input type="hidden" name="slug" value={p.slug} />
                <DeleteButton />
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
