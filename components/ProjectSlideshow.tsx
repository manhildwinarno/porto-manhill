"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export type Slide = { src: string; alt: string };

const AUTOPLAY_MS = 4500;

// Project slideshow: crossfading stage (contain-fit on matte, never
// cropped) with clickable progress segments, filmstrip thumbnails, and a
// lightbox. Autoplays every 4.5s unless hovered/focused, offscreen, tab
// hidden, lightbox open, or reduced motion (manual only then).
export default function ProjectSlideshow({
  slides,
  title,
}: {
  slides: Slide[];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const count = slides.length;
  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  // Pause autoplay while the stage is offscreen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const paused = hoverPaused || !inView || tabHidden || lightbox !== null;

  useEffect(() => {
    if (reducedMotion || count < 2 || paused) return;
    const t = window.setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, count, go, reducedMotion]);

  // Lightbox keys.
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setLightbox((v) => (v === null ? v : (v + 1) % count));
      if (e.key === "ArrowLeft") setLightbox((v) => (v === null ? v : (v - 1 + count) % count));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, count, go]);

  if (count === 0) return null;

  return (
    <div>
      {/* Stage */}
      <div className="-rotate-1 border border-[#CDF22B]/40 bg-black shadow-[12px_12px_0_#CDF22B]">
        <div
          ref={stageRef}
          data-no-topo
          className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0A]"
          onMouseEnter={() => setHoverPaused(true)}
          onMouseLeave={() => setHoverPaused(false)}
          onFocus={() => setHoverPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
          }}
        >
          {slides.map((s, i) => (
            <div
              key={s.src}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-opacity duration-700 ${
                i === index ? "z-10 opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <Image
                src={s.src}
                alt={i === index ? s.alt : ""}
                fill
                priority={i === 0}
                sizes="(max-width: 768px) 100vw, 1400px"
                quality={90}
                className="object-contain"
              />
            </div>
          ))}

          {count > 1 ? (
            <>
              {/* Progress segments */}
              <div className="absolute inset-x-0 top-0 z-20 flex gap-1.5 p-3 sm:p-4">
                {slides.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    aria-label={`Go to image ${i + 1}`}
                    aria-current={i === index}
                    onClick={() => go(i)}
                    className="flex h-6 flex-1 cursor-pointer items-start"
                  >
                    <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                      {i === index ? (
                        <span
                          key={index}
                          className="slideshow-seg block h-full w-full bg-[#CDF22B]"
                          style={{
                            animationDuration: `${AUTOPLAY_MS}ms`,
                            animationPlayState: paused || reducedMotion ? "paused" : "running",
                          }}
                        />
                      ) : i < index ? (
                        <span className="block h-full w-full bg-[#CDF22B]/60" />
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  go(index - 1);
                }}
                className="absolute top-1/2 left-3 z-20 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-sm transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  go(index + 1);
                }}
                className="absolute top-1/2 right-3 z-20 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-sm transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </>
          ) : null}

          <button
            type="button"
            aria-label="View fullscreen image"
            onClick={() => setLightbox(index)}
            className="absolute bottom-3 left-3 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-sm transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
          >
            <Maximize2 className="size-4" aria-hidden="true" />
          </button>
          <span className="absolute right-3 bottom-3 z-20 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white/80 tabular-nums backdrop-blur-sm">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Filmstrip */}
      {count > 1 ? (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-[#0A0A0A] transition-colors ${
                i === index ? "border-[#CDF22B]" : "border-white/15 hover:border-white/40"
              }`}
            >
              <Image
                src={s.src}
                alt=""
                fill
                sizes="96px"
                quality={80}
                className="object-contain"
              />
            </button>
          ))}
        </div>
      ) : null}

      {/* Lightbox */}
      <Dialog
        open={lightbox !== null}
        onOpenChange={(o) => {
          if (!o) {
            if (lightbox !== null) setIndex(lightbox);
            setLightbox(null);
          }
        }}
      >
        <DialogContent className="max-w-[min(1200px,94vw)] gap-0 border border-white/10 bg-black p-0 sm:max-w-[min(1200px,94vw)]">
          <DialogTitle className="sr-only">
            {slides[lightbox ?? 0]?.alt ?? `${title} image viewer`}
          </DialogTitle>
          {lightbox !== null && slides[lightbox] ? (
            <>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-xl bg-[#0A0A0A] pt-0">
                <Image
                  src={slides[lightbox].src}
                  alt={slides[lightbox].alt}
                  fill
                  quality={90}
                  sizes="94vw"
                  className="object-contain"
                />
              </div>
              <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => setLightbox(((lightbox - 1 + count) % count))}
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
                <span className="text-xs font-medium tracking-[0.18em] text-white/50 tabular-nums">
                  {String(lightbox + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => setLightbox(((lightbox + 1) % count))}
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-[#CDF22B] hover:text-[#CDF22B]"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
