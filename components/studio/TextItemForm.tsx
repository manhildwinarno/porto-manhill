"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const labelCls = "mb-1.5 block text-sm font-medium text-white/70";
const areaCls =
  "w-full min-w-0 rounded-lg border border-input/60 bg-white/[0.03] px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/30 focus-visible:border-[#FF5A1F]";

export type TextItemInitial = {
  id?: number;
  year: string;
  title: string;
  org: string;
  desc: string;
  order?: number;
};

export default function TextItemForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: TextItemInitial;
  submitLabel?: string;
}) {
  return (
    <form action={action} className="space-y-4">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="year" className={labelCls}>Year *</label>
          <Input id="year" name="year" required defaultValue={initial?.year} placeholder="2026" />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="title" className={labelCls}>Title *</label>
          <Input id="title" name="title" required defaultValue={initial?.title} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_160px]">
        <div>
          <label htmlFor="org" className={labelCls}>Organization *</label>
          <Input id="org" name="org" required defaultValue={initial?.org} />
        </div>
        <div>
          <label htmlFor="order" className={labelCls}>Order</label>
          <Input id="order" name="order" type="number" defaultValue={initial?.order ?? 0} />
        </div>
      </div>
      <div>
        <label htmlFor="desc" className={labelCls}>Description *</label>
        <textarea id="desc" name="desc" required rows={3} defaultValue={initial?.desc} className={areaCls} />
      </div>
      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
    </form>
  );
}
