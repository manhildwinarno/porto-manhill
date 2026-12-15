"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Certification } from "@/lib/certifications";

const labelCls = "mb-1.5 block text-sm font-medium text-white/70";
const areaCls =
  "w-full min-w-0 rounded-lg border border-input/60 bg-white/[0.03] px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/30 focus-visible:border-[#FF5A1F]";

export default function CertificationForm({
  action,
  initial,
  dbId,
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: Certification;
  dbId?: string;
}) {
  const [src, setSrc] = useState(initial?.src ?? "");

  return (
    <form action={action} className="space-y-5">
      {dbId ? <input type="hidden" name="id" value={dbId} /> : null}
      <div>
        <label htmlFor="src" className={labelCls}>Certificate image URL (Cloudinary) *</label>
        <Input
          id="src"
          name="src"
          required
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          placeholder="https://res.cloudinary.com/…"
        />
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="Certificate preview" className="mt-3 h-44 w-full rounded-lg border border-white/10 bg-[#F3EFE3] object-contain" />
        ) : null}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="title" className={labelCls}>Title *</label>
          <Input id="title" name="title" required defaultValue={initial?.title} />
        </div>
        <div>
          <label htmlFor="issuer" className={labelCls}>Issuer *</label>
          <Input id="issuer" name="issuer" required defaultValue={initial?.issuer} />
        </div>
        <div>
          <label htmlFor="year" className={labelCls}>Year *</label>
          <Input id="year" name="year" required defaultValue={initial?.year} placeholder="2026" />
        </div>
        <div>
          <label htmlFor="ghost" className={labelCls}>Ghost word (backdrop)</label>
          <Input id="ghost" name="ghost" defaultValue={initial?.ghost} placeholder="CISCO" />
        </div>
      </div>
      <div>
        <label htmlFor="caption" className={labelCls}>Caption (tampil di dialog)</label>
        <textarea id="caption" name="caption" rows={3} defaultValue={initial?.caption} className={areaCls} />
      </div>
      <div className="max-w-[160px]">
        <label htmlFor="order" className={labelCls}>Order</label>
        <Input id="order" name="order" type="number" defaultValue={0} />
      </div>
      <Button type="submit" size="lg">
        Save certificate
      </Button>
    </form>
  );
}
