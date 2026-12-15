import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { certificationsTable } from "@/lib/db/schema";
import { getCertificationsList, mapCertificationRow } from "@/lib/store";
import CertificationForm from "@/components/studio/CertificationForm";
import { saveCertification } from "../../../../actions";

export default async function EditCertificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();

  if (!db) {
    const all = await getCertificationsList();
    const initial = all.find((c) => c.id === id);
    if (!initial) notFound();
    return (
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tighter">Edit certificate</h1>
        <div className="mt-8">
          <CertificationForm action={saveCertification} initial={initial} dbId={initial.id} />
        </div>
      </div>
    );
  }

  const numericId = parseInt(id, 10);
  if (!Number.isFinite(numericId)) notFound();
  const rows = await db
    .select()
    .from(certificationsTable)
    .where(eq(certificationsTable.id, numericId));
  const row = rows[0];
  if (!row) notFound();

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tighter">Edit certificate</h1>
      <div className="mt-8">
        <CertificationForm action={saveCertification} initial={mapCertificationRow(row)} dbId={String(row.id)} />
      </div>
    </div>
  );
}
