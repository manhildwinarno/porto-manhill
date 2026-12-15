import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getCertificationsList } from "@/lib/store";
import { deleteCertification } from "../../actions";
import DeleteButton from "@/components/studio/DeleteButton";

export default async function StudioCertificationsPage() {
  const certs = await getCertificationsList();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter">Certifications</h1>
          <p className="mt-1 text-sm text-white/50">{certs.length} items · urutan mengikuti field Order</p>
        </div>
        <Button nativeButton={false} render={<Link href="/studio/certifications/new">New certificate</Link>} />
      </div>

      <ul className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10">
        {certs.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <p className="font-medium text-white">{c.title}</p>
              <p className="mt-0.5 text-sm text-white/55">
                {c.issuer} · <span className="text-[#FF5A1F] tabular-nums">{c.year}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button nativeButton={false} size="sm" variant="outline" render={<Link href={`/studio/certifications/${c.id}/edit`}>Edit</Link>} />
              <form action={deleteCertification}>
                <input type="hidden" name="id" value={c.id} />
                <DeleteButton />
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
