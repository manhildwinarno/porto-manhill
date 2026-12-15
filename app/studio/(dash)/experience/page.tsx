import { getExperienceRowsAdmin } from "@/lib/store";
import TextItemForm from "@/components/studio/TextItemForm";
import DeleteButton from "@/components/studio/DeleteButton";
import { deleteExperience, saveExperience } from "../../actions";

export default async function StudioExperiencePage() {
  const items = await getExperienceRowsAdmin();

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tighter">Experience</h1>
      <p className="mt-1 text-sm text-white/50">
        Urutan tampil mengikuti field Order (terlama dulu untuk timeline).
      </p>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="mb-4 text-base font-semibold">Add entry</h2>
        <TextItemForm action={saveExperience} submitLabel="Add experience" />
      </div>

      <ul className="mt-8 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl border border-white/10">
            <details className="group">
              <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm">
                <span>
                  <span className="font-medium text-white">{item.title}</span>
                  <span className="ml-3 text-white/40">
                    {item.year} · {item.org}
                  </span>
                </span>
                <span className="text-white/40 transition-transform group-open:rotate-180">▾</span>
              </summary>
              <div className="border-t border-white/10 px-5 py-5">
                <TextItemForm action={saveExperience} initial={item} submitLabel="Save changes" />
                <form action={deleteExperience} className="mt-4">
                  <input type="hidden" name="id" value={item.id} />
                  <DeleteButton />
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
