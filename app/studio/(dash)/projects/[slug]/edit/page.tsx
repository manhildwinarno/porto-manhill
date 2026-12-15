import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectsTable } from "@/lib/db/schema";
import { getAllProjectsAdmin, mapProjectRow } from "@/lib/store";
import ProjectForm from "@/components/studio/ProjectForm";
import { saveProject } from "../../../../actions";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();

  if (!db) {
    const all = await getAllProjectsAdmin();
    const initial = all.find((p) => p.slug === slug);
    if (!initial) notFound();
    return (
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tighter">Edit project</h1>
        <div className="mt-8">
          <ProjectForm action={saveProject} initial={initial} />
        </div>
      </div>
    );
  }

  const rows = await db.select().from(projectsTable).where(eq(projectsTable.slug, slug));
  const row = rows[0];
  if (!row) notFound();

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tighter">Edit project</h1>
      <p className="mt-1 text-sm text-white/50">/{row.slug}</p>
      <div className="mt-8">
        <ProjectForm action={saveProject} initial={mapProjectRow(row)} dbId={row.id} />
      </div>
    </div>
  );
}
