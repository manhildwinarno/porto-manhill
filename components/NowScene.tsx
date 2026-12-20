"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import NowBoard from "@/components/NowBoard";

gsap.registerPlugin(ScrollTrigger);

export type NowRig = {
  id: string;
  title: string;
  statusLabel: string;
  projectHref: string | null;
  liveUrl: string | null;
  windowSrc: string;
  boardSrc: string;
};

// Apply pose/replay timelines before paint on the client so switches never
// flash the settled pose for a frame first. Server/hydration: useEffect.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// Wordmark auto-fit inside the card (a query container): the word targets
// ~94% of the card width at ~0.62em average advance + tracking, so short
// titles stay huge and long ones (max 10 chars) shrink to fit. cqw units
// are ignored by older browsers, where the vw-based fallback applies.
const wordSize = (chars: number) =>
  `clamp(2.5rem, ${(150 / Math.max(1, chars)).toFixed(1)}cqw, 10rem)`;

type Pose = { xPercent: number; rotation: number; scale: number; opacity: number };

const POSE = (rel: number): Pose =>
  rel === 0
    ? { xPercent: 0, rotation: -1.2, scale: 1, opacity: 1 }
    : rel === 1
      ? { xPercent: 54, rotation: 5, scale: 0.93, opacity: 1 }
      : rel === -1
        ? { xPercent: -54, rotation: -7, scale: 0.93, opacity: 1 }
        : { xPercent: rel > 0 ? 84 : -84, rotation: rel > 0 ? 8 : -10, scale: 0.9, opacity: 0 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

// Currently Working: Rig Deck. Each rig is a complete poster card in an
// eccentric stacked deck on the orange field: the active card (-1.2deg)
// sits front-center with prev/next peeking from behind, rotated the other
// way. Inside each card the Live Rig composition returns: orange wordmark,
// crisp dashboard window (left) with the duotone PCB slab overlapping its
// lower-right, CTA row at the card foot. Only a window of 3 cards renders
// (prev/active/next, circular); only the active card mounts the NowBoard
// WebGL glow and loads images at quality 90. Navigation is manual only:
// drag/swipe on the deck, click a peeking card, ArrowLeft/ArrowRight, or
// the segment bars under the stage. No auto-rotation, no pin/scrub.
// Reduced motion swaps instantly (poses set, no replay).
export default function NowScene({ rigs }: { rigs: NowRig[] }) {
  const n = rigs.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRig = rigs[clamp(activeIndex, 0, Math.max(0, n - 1))] ?? rigs[0];

  const rootRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mountedIdsRef = useRef<Set<string>>(new Set());
  const firstPoseRef = useRef(true);
  const prevIndexRef = useRef(0);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    lastX: number;
    lastT: number;
    velocity: number;
  } | null>(null);

  // Circular relative position of card i around the active one (-1/0/+1
  // for rendered peeks; +-2 for the opposite card of a 4-deck, not rendered).
  const relFor = (i: number) => {
    if (n <= 1) return 0;
    let d = (i - activeIndex + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };

  const windowCards = rigs
    .map((rig, i) => ({ rig, index: i, rel: relFor(i) }))
    .filter((c) => Math.abs(c.rel) <= 1)
    .sort((a, b) => a.rel - b.rel);

  const goTo = (rawIndex: number) => {
    if (n <= 1) return;
    const next = ((rawIndex % n) + n) % n;
    if (next === activeIndex) return;
    setActiveIndex(next);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });
  };

  // Pose management: initial mount sets poses instantly; every later switch
  // tweens cards between poses (from current drag positions when dragged).
  // Entering cards (never mounted) start from the far pose on the side they
  // enter from. The active card also replays its inner intro (scoped).
  useIsomorphicLayoutEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = Array.from(deck.querySelectorAll<HTMLElement>("[data-rig-card]"));
    const first = firstPoseRef.current;
    const prev = prevIndexRef.current;
    let delta = activeIndex - prev;
    if (n > 1) {
      if (delta > n / 2) delta -= n;
      if (delta < -n / 2) delta += n;
    }

    for (const el of cards) {
      const rel = parseInt(el.getAttribute("data-rel") ?? "0", 10);
      const target = POSE(rel);
      const id = el.getAttribute("data-rig-card") ?? "";
      if (first || reduced) {
        gsap.set(el, target);
      } else if (!mountedIdsRef.current.has(id)) {
        gsap.fromTo(el, POSE(delta >= 0 ? 2 : -2), { ...target, duration: 0.55, ease: "expo.out" });
      } else {
        gsap.to(el, { ...target, duration: 0.55, ease: "expo.out" });
      }
    }
    mountedIdsRef.current = new Set(cards.map((el) => el.getAttribute("data-rig-card") ?? ""));
    prevIndexRef.current = activeIndex;

    if (!first && !reduced) {
      const activeEl = deck.querySelector('[data-rel="0"]');
      if (activeEl) {
        const q = gsap.utils.selector(activeEl);
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo(
          q(".now-letter"),
          { yPercent: 112 },
          { yPercent: 0, duration: 0.55, stagger: 0.03 },
          0.1,
        )
          .fromTo(
            q(".now-slab"),
            { clipPath: "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "expo.inOut" },
            0.12,
          )
          .fromTo(
            q(".now-sweep"),
            { top: "0%", opacity: 1 },
            { top: "100%", opacity: 0, duration: 0.6, ease: "expo.inOut" },
            0.12,
          )
          .fromTo(
            q(".now-window"),
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
            0.16,
          );
      }
    }
    firstPoseRef.current = false;
  }, [activeIndex, n]);

  // Initial viewport entrance (poses are already applied by the layout
  // effect above; this animates y/opacity components only).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });

      tl.fromTo(
          ".now-card",
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.09 },
          0.08,
        )
        .fromTo(
          '[data-rel="0"] .now-letter',
          { yPercent: 112 },
          { yPercent: 0, duration: 0.95, stagger: 0.055 },
          0.18,
        )
        .fromTo(
          '[data-rel="0"] .now-slab',
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "expo.inOut" },
          0.34,
        )
        .fromTo(
          '[data-rel="0"] .now-sweep',
          { top: "0%", opacity: 1 },
          { top: "100%", opacity: 0, duration: 1, ease: "expo.inOut" },
          0.34,
        )
        .fromTo(
          '[data-rel="0"] .now-window',
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: "power3.out" },
          0.46,
        )
        .fromTo(
          '[data-rel="0"] .now-cta',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.08 },
          0.66,
        );
    }, root);

    return () => {
      ctx.revert();
    };
  }, []);

  // --- Drag / swipe on the deck (manual navigation) ---
  const applyDragPose = (dx: number) => {
    const deck = deckRef.current;
    if (!deck) return;
    const stageW = deck.clientWidth || 1;
    const p = clamp(dx / stageW, -1, 1);
    deck.querySelectorAll<HTMLElement>("[data-rig-card]").forEach((el) => {
      const rel = parseInt(el.getAttribute("data-rel") ?? "0", 10);
      const base = POSE(rel);
      let pose: Pose = base;
      if (rel === 0) {
        pose = {
          xPercent: p * 100,
          rotation: -1.2 + p * 8,
          scale: 1 - 0.02 * Math.abs(p),
          opacity: 1,
        };
      } else if (rel === 1) {
        const t = clamp(-p, 0, 1);
        pose = {
          xPercent: lerp(base.xPercent, 0, t),
          rotation: lerp(base.rotation, -1.2, t),
          scale: lerp(base.scale, 1, t),
          opacity: 1,
        };
      } else if (rel === -1) {
        const t = clamp(p, 0, 1);
        pose = {
          xPercent: lerp(base.xPercent, 0, t),
          rotation: lerp(base.rotation, -1.2, t),
          scale: lerp(base.scale, 1, t),
          opacity: 1,
        };
      }
      gsap.set(el, pose);
    });
  };

  const snapBack = () => {
    const deck = deckRef.current;
    if (!deck) return;
    deck.querySelectorAll<HTMLElement>("[data-rig-card]").forEach((el) => {
      const rel = parseInt(el.getAttribute("data-rel") ?? "0", 10);
      gsap.to(el, { ...POSE(rel), duration: 0.35, ease: "expo.out" });
    });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (n <= 1) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    suppressClickRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastT: performance.now(),
      velocity: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const now = performance.now();
    const dt = now - drag.lastT;
    if (dt > 0) {
      drag.velocity = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;
    }
    applyDragPose(e.clientX - drag.startX);
  };

  const endDrag = (commitAllowed: boolean) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    const deck = deckRef.current;
    const stageW = deck?.clientWidth || 1;
    const dx = drag.lastX - drag.startX;
    if (Math.abs(dx) > 6) suppressClickRef.current = true;
    const commit =
      commitAllowed &&
      (Math.abs(dx) > stageW * 0.18 || Math.abs(drag.velocity) > 0.5);
    if (commit) {
      goTo(activeIndex + (dx < 0 ? 1 : -1));
    } else {
      snapBack();
    }
  };

  const onPointerUp = () => endDrag(true);
  const onPointerCancel = () => endDrag(false);

  const onDeckKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    goTo(activeIndex + (e.key === "ArrowRight" ? 1 : -1));
  };

  if (!activeRig) return null;

  const renderCard = (rig: NowRig, index: number, rel: number) => {
    const isActive = rel === 0;
    const letters = Array.from(rig.title);
    const wordStyle = { fontSize: wordSize(letters.length) } as CSSProperties;
    const zIndex = isActive ? 30 : rel === 1 ? 20 : 10;

    return (
      <article
        key={rig.id}
        data-rig-card={rig.id}
        data-rel={rel}
        role="group"
        aria-roledescription="slide"
        aria-label={isActive ? undefined : `${rig.title}, ${index + 1} dari ${n}`}
        aria-hidden={!isActive}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          if (!isActive) goTo(index);
        }}
        style={{ zIndex }}
        className={`now-card absolute inset-0 will-change-transform ${
          isActive ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
        }`}
      >
        <div className="now-card-inner @container relative flex h-full flex-col gap-3 border-[3px] border-black bg-[#FFF6EC] p-4 text-black shadow-[12px_12px_0_#000000] md:gap-4 md:p-6">
          <p data-now-status className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-black/70 uppercase md:text-[11px]">
            <span
              className="now-live-dot h-2 w-2 shrink-0 rounded-full bg-[#1E47FB]"
              aria-hidden="true"
            />
            {rig.statusLabel}
          </p>

          {isActive ? (
            <h2
              ref={headingRef}
              id="now-heading"
              tabIndex={-1}
              aria-label={rig.title}
              style={wordStyle}
              className="now-word relative flex text-[clamp(2.75rem,13vw,10rem)] whitespace-nowrap leading-[0.82] font-bold tracking-[-0.065em] text-black outline-none lg:text-[9vw]"
            >
              {letters.map((char, i) => (
                <span
                  key={`${char}-${i}`}
                  aria-hidden="true"
                  className="now-letter-mask relative z-[1] inline-block overflow-hidden pb-[0.05em] -mb-[0.05em]"
                >
                  <span className="now-letter inline-block will-change-transform">
                    {char === " " ? "\u00A0" : char}
                  </span>
                </span>
              ))}
            </h2>
          ) : (
            <p
              data-now-card-title
              aria-hidden="true"
              style={wordStyle}
              className="now-word relative flex text-[clamp(2.75rem,13vw,10rem)] whitespace-nowrap leading-[0.82] font-bold tracking-[-0.065em] text-black lg:text-[9vw]"
            >
              <span className="relative z-[1]">{rig.title}</span>
            </p>
          )}

          <div className="relative min-h-0 flex-1">
            <div
              data-no-topo
              data-now-window
              className={`now-window absolute top-0 left-0 aspect-[1918/882] w-[86%] overflow-hidden border-2 border-black bg-[#151515] sm:aspect-auto sm:h-full sm:w-[78%] sm:bottom-0 ${
                isActive ? "" : "pointer-events-none"
              }`}
            >
              <Image
                src={rig.windowSrc}
                alt={isActive ? `${rig.title} monitoring dashboard` : ""}
                fill
                sizes="(max-width: 1023px) 76vw, 720px"
                quality={isActive ? 90 : 75}
                draggable={false}
                className="object-contain"
              />
            </div>
            <div
              data-no-topo
              data-now-board
              className={`absolute right-0 bottom-0 aspect-[1207/756] w-[52%] overflow-hidden border-2 border-black bg-black sm:h-[62%] sm:w-auto ${
                isActive ? "now-slab" : "pointer-events-none"
              }`}
            >
              <Image
                src={rig.boardSrc}
                alt={isActive ? `${rig.title} PCB schematic` : ""}
                fill
                sizes="(max-width: 1023px) 46vw, 520px"
                quality={isActive ? 90 : 75}
                draggable={false}
                className="now-pcb object-contain"
              />
              <span
                aria-hidden="true"
                className="now-pcb-tint pointer-events-none absolute inset-0"
              />
              {isActive ? <NowBoard src={rig.boardSrc} /> : null}
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="now-sweep pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-[#1E47FB] opacity-0"
                />
              ) : null}
            </div>
          </div>

          <div className="flex min-h-11 flex-wrap items-center gap-3">
            {isActive ? (
              <>
                {rig.projectHref ? (
                  <Link
                    href={rig.projectHref}
                    className="now-cta inline-flex min-h-11 items-center rounded-full bg-black px-6 text-sm font-semibold text-white transition-colors hover:bg-[#FF5A1F] hover:text-black focus-visible:outline-none"
                  >
                    View case study
                  </Link>
                ) : null}
                {rig.liveUrl ? (
                  <a
                    href={rig.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="now-cta inline-flex min-h-11 items-center rounded-full border-2 border-black px-6 text-sm font-semibold text-black transition-colors hover:bg-black hover:text-white focus-visible:outline-none"
                  >
                    Live site
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </>
            ) : (
              <>
                {rig.projectHref ? (
                  <span className="inline-flex min-h-11 items-center rounded-full bg-black px-6 text-sm font-semibold text-white">
                    View case study
                  </span>
                ) : null}
                {rig.liveUrl ? (
                  <span className="inline-flex min-h-11 items-center rounded-full border-2 border-black px-6 text-sm font-semibold text-black">
                    Live site
                  </span>
                ) : null}
              </>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      ref={rootRef}
      id="now"
      aria-label="Currently Working"
      className="relative -mt-px flex min-h-[100dvh] flex-col overflow-hidden bg-[#FF5A1F] text-black"
    >
      <p className="sr-only" role="status">
        Rig aktif: {activeRig.title} · {activeRig.statusLabel}
      </p>

      <div className="relative mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-5 pt-24 pb-7 md:px-10 md:pb-9">
        <div className="flex flex-1 flex-col justify-center" onKeyDown={onDeckKeyDown}>
          <div
            ref={deckRef}
            id="now-stage"
            role="region"
            aria-roledescription="carousel"
            aria-label="Rig yang sedang dikerjakan"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onDragStart={(e) => e.preventDefault()}
            className="relative z-[41] mx-auto aspect-[35/46] w-[min(94vw,1020px)] touch-pan-y select-none sm:aspect-[4/3] lg:aspect-[16/10]"
          >
            {windowCards.map(({ rig, index, rel }) => renderCard(rig, index, rel))}
          </div>

          {n > 1 ? (
            <div
              id="now-segments"
              role="group"
              aria-label="Rig lain"
              className="relative z-[41] mt-5 flex items-center justify-center gap-1"
            >
              {rigs.map((rig, i) => (
                <button
                  key={rig.id}
                  type="button"
                  data-no-topo
                  data-now-monitor={rig.id}
                  onClick={() => goTo(i)}
                  aria-label={`Tampilkan rig ${rig.title} (${rig.statusLabel})`}
                  aria-current={i === activeIndex}
                  className="flex min-h-11 min-w-11 items-center justify-center px-1.5"
                >
                  <span
                    aria-hidden="true"
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      i === activeIndex ? "w-14 bg-black" : "w-8 bg-black/30"
                    }`}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
