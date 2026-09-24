"use client";

import Image from "next/image";
import { useState } from "react";

type Shot = {
  src: string;
  alt: string;
};

export default function Gallery({ shots }: { shots: Shot[] }) {
  const [open, setOpen] = useState<number | null>(null);

  if (shots.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-800 p-10 text-center">
        <p className="text-white">Gallery coming soon</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {shots.map((s, i) => (
          <button
            key={s.src}
            onClick={() => setOpen(i)}
            className="relative block aspect-[3/2] overflow-hidden rounded-2xl border border-zinc-800"
            aria-label={`Open image ${i + 1}`}
          >
            <Image
              src={s.src}
              alt={s.alt}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </button>
        ))}
      </div>
      {open !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          <div className="relative h-[80dvh] w-full max-w-5xl overflow-hidden rounded-2xl border border-zinc-700">
            <Image
              src={shots[open].src}
              alt={shots[open].alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
