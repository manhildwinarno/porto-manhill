import { getEducationRowsAdmin } from "@/lib/store";
import TextItemForm from "@/components/studio/TextItemForm";
import DeleteButton from "@/components/studio/DeleteButton";
import { deleteEducation, saveEducation } from "../../actions";

export default async function StudioEducationPage() {
  const items = await getEducationRowsAdmin();

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tighter">Education</h1>
      <p className="mt-1 text-sm text-white/50">
        Urutan tampil mengikuti field Order (terbaru dulu untuk timeline vertikal).
      </p>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="mb-4 text-base font-semibold">Add entry</h2>
        <TextItemForm action={saveEducation} submitLabel="Add education" />
      </div>

      <ul className="mt-8 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl border border-white/10">
            <details className="group">
              <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm">
                <span>
                  <span className="font-medium text-white">{item.title}</span>
                  <span className="ml-3 text-white/55">
                    {item.year} · {item.org}
                  </span>
                </span>
                <span className="text-white/55 transition-transform group-open:rotate-180">▾</span>
              </summary>
              <div className="border-t border-white/10 px-5 py-5">
                <TextItemForm action={saveEducation} initial={item} submitLabel="Save changes" />
                <form action={deleteEducation} className="mt-4">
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
