"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

type Shot = {
  src: string;
  alt: string;
};

// Process gallery. 1 photo spans full width, 2 sit side by side, 3+ lead
// with a wide frame above the grid. Clicking any frame opens a Dialog
// lightbox (Base UI focus trap, Escape, arrow keys) using object-contain.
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

  if (shots.length === 0) return null;

  const current = open === null ? null : shots[open];
  const leadSpans = shots.length > 2;

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {shots.map((s, i) => (
          <button
            data-no-topo
            key={s.src}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Open image ${i + 1} of ${shots.length}`}
            className={`group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] transition-colors hover:border-[#CDF22B]/60 ${
              leadSpans && i === 0
                ? "aspect-[16/9] md:col-span-2"
                : "aspect-[4/3]"
            }`}
          >
            <Image
              src={s.src}
              alt={s.alt}
              fill
              quality={90}
              sizes={leadSpans && i === 0 ? "(max-width: 768px) 100vw, 1200px" : "(max-width: 768px) 100vw, 50vw"}
              className="object-contain"
            />
            <span className="absolute bottom-4 left-5 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium tabular-nums text-white/80 backdrop-blur-sm">
              {String(i + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-[min(1200px,94vw)] gap-0 border border-white/10 bg-black p-0 sm:max-w-[min(1200px,94vw)]">
          <DialogTitle className="sr-only">
            {current ? current.alt : "Image viewer"}
          </DialogTitle>
          {current ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-xl">
              <Image
                src={current.src}
                alt={current.alt}
                fill
                quality={90}
                sizes="94vw"
                className="object-contain"
              />
            </div>
          ) : null}

          {shots.length > 1 ? (
            <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-medium tabular-nums text-white/50">
                {open === null ? 1 : open + 1} / {shots.length}
              </span>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next image"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
