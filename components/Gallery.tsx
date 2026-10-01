"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

type Shot = {
  src: string;
  alt: string;
};

// Project gallery. Thumbnails open a shadcn Dialog lightbox (Base UI)
// with focus trap, Escape to close, and left/right arrow navigation
// between shots. Kept on the lime/black palette.
export default function Gallery({ shots }: { shots: Shot[] }) {
  const [open, setOpen] = useState<number | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => {
      setOpen((v) => {
        if (v === null) return v;
        return (v + dir + shots.length) % shots.length;
      });
    },
    [shots.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  if (shots.length === 0) {
    return (
      <div className="rounded-3xl border border-zinc-800 p-10 text-center">
        <p className="text-white">Gallery coming soon</p>
      </div>
    );
  }

  const current = open === null ? null : shots[open];

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {shots.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setOpen(i)}
            className="group relative block aspect-[3/2] overflow-hidden rounded-3xl border border-zinc-800 transition-colors hover:border-[#CDF22B]"
            aria-label={`Open image ${i + 1} of ${shots.length}`}
          >
            <Image
              src={s.src}
              alt={s.alt}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute bottom-4 left-4 font-mono text-xs text-[#CDF22B] gallery-index-badge">
              {String(i + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-[min(1100px,92vw)] gap-0 border border-zinc-800 bg-black p-0 sm:max-w-[min(1100px,92vw)]">
          <DialogTitle className="sr-only">
            {current ? current.alt : "Image viewer"}
          </DialogTitle>
          {current ? (
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl">
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="92vw"
                className="object-contain"
              />
            </div>
          ) : null}

          {shots.length > 1 ? (
            <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3">
              <button
                type="button"
                onClick={() => go(-1)}
                className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                Prev
              </button>
              <span className="font-mono text-xs text-zinc-500">
                {open === null ? 1 : open + 1} / {shots.length}
              </span>
              <button
                type="button"
                onClick={() => go(1)}
                className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                Next
              </button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
