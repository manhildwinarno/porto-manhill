import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getAllProjectsAdmin,
  getCertificationsList,
  getEducationsList,
  getExperiencesList,
  getNowEntriesAdmin,
} from "@/lib/store";
import { MAX_NOW_PUBLISHED } from "@/lib/now-config";

export default async function StudioDashboard() {
  const [projects, certs, exps, edus, nowEntries] = await Promise.all([
    getAllProjectsAdmin(),
    getCertificationsList(),
    getExperiencesList(),
    getEducationsList(),
    getNowEntriesAdmin(),
  ]);
  const publishedCount = projects.filter((p) => p.published).length;
  const publishedNow = nowEntries.filter((entry) => entry.published).length;

  const cards = [
    { label: "Projects", value: projects.length, sub: `${publishedCount} published`, href: "/studio/projects" },
    { label: "Certifications", value: certs.length, sub: "certificate sheets", href: "/studio/certifications" },
    { label: "Experience", value: exps.length, sub: "timeline entries", href: "/studio/experience" },
    { label: "Education", value: edus.length, sub: "timeline entries", href: "/studio/education" },
    {
      label: "Currently Working",
      value: nowEntries.length,
      sub: `${publishedNow} / ${MAX_NOW_PUBLISHED} published`,
      href: "/studio/now",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter">Dashboard</h1>
          <p className="mt-1 text-sm text-white/50">
            Kelola konten situs. Perubahan langsung live setelah disimpan (revalidasi otomatis).
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/studio/projects/new">New project</Link>} />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-[#FF5A1F]/60"
          >
            <p className="text-sm text-white/50">{c.label}</p>
            <p className="mt-2 text-4xl font-bold tracking-tighter tabular-nums">{c.value}</p>
            <p className="mt-1 text-xs text-[#FF5A1F]">{c.sub}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-12 text-lg font-semibold tracking-tight">Projects</h2>
      <ul className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10">
        {projects.map((p) => (
          <li key={p.slug} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <p className="font-medium text-white">{p.title}</p>
              <p className="mt-0.5 text-sm text-white/55">
                /{p.slug} · {p.year} · {p.discipline}
              </p>
            </div>
            <Badge variant={p.published ? "default" : "secondary"}>
              {p.published ? "Published" : "Draft"}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
