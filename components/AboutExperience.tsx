"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextMorph } from "./ui/text-morph";
import SectionBackgroundScrub from "./SectionBackgroundScrub";
import { experiences as defaultExperiences, type TextItem } from "@/lib/static-content";

gsap.registerPlugin(ScrollTrigger);

// Cards alternate above/below the rail in a fixed slot, so every card sits
// exactly 24px off the line and every node lands under its card\u2019s centre.


// About — Experience: pinned horizontal scrub (right → left) along a
// horizontal year line, oldest → newest. The track is already travelling
// during the pre-pin approach and starts the pin with its first card ~1/4
// into the viewport from the right (so the pin opens on the timeline, not
// an empty frame), then rides out to the left on one scrubbed x transform
// (no opacity fades). Cards alternate top/bottom; the
// header morphs to a card's title exactly when the card's center crosses
// the viewport center (the last card, whose rest position sits right of
// center, is force-activated at 97% pin progress). The entry backdrop
// scrubs lime → opaque black. Section locks until the last card, then releases.
// Mobile and prefers-reduced-motion get a static stacked list, no pin.
export default function AboutExperience({ items = defaultExperiences }: { items?: TextItem[] }) {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    const el = root.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const spacer = spacerRef.current;
        const sticky = stickyRef.current;
        if (!spacer || !sticky) return;

        const travel = () => track.scrollWidth - window.innerWidth;
        // Entry offset: at pin start the first card is already fully in
        // view with a consistent right-hand gap (~8% of the viewport, min
        // 72px) at ANY width or browser zoom. ENTRY is the track x at pin
        // start = targetCardLeft - trackPaddingLeft; the card width is the
        // fixed md:w-[420px]. (Previously ENTRY was a flat 72% of the
        // viewport, and the track's centering padding-left — which grows
        // on >1600px / zoomed-out viewports — double-counted on top of it,
        // squeezing the first card against (or off) the right edge:
        // at 2560px CSS width (75% zoom on a 1920 screen) only ~205px of
        // the 420px card was visible at pin start.)
        const ENTRY = () => {
          const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
          const gap = Math.max(72, window.innerWidth * 0.08);
          return window.innerWidth - 420 - gap - padLeft;
        };
        const pinDist = () => ENTRY() + travel();
        const items = gsap.utils.toArray<HTMLElement>(".exp-item");
        const lineFill = el.querySelector<HTMLElement>(".exp-line-fill");

        // Sticky pin geometry: spacer = 100dvh approach + pin distance;
        // the sticky child is exactly one viewport tall while inside it.
        // Guarded by the last applied distance: comparing style.height
        // strings never matches (browsers resolve calc() to px), which
        // would loop ScrollTrigger.refresh() forever.
        let lastPinDist = -1;
        const setHeights = () => {
          const d = pinDist();
          if (d === lastPinDist) return;
          lastPinDist = d;
          spacer.style.height = `calc(100dvh + ${d}px)`;
          // Sticky area starts below the 64px sticky header (md:top-16):
          // the headline can then never slide under the logo on short
          // viewports (100% zoom on a laptop), where justify-center
          // overflow used to push it up into the header.
          sticky.style.height = "calc(100dvh - 64px)";
        };
        setHeights();

        // ONE writer for the track's x across the whole journey (approach
        // + pin): a scrubbed proxy whose onUpdate maps progress piecewise
        // (approach segment, then pin segment). Two scrubbed tweens on the
        // same x fight at the boundary during fast scrolls — their
        // independent lag catch-ups render conflicting values and blink.
        const proxy = { p: 0 };
        const apply = () => {
          const vh = window.innerHeight;
          const approachEnd = vh / (vh + pinDist());
          const p = proxy.p;
          let x: number;
          let pinP = 0;
          if (p <= approachEnd) {
            x = gsap.utils.interpolate(
              window.innerWidth * 0.95,
              ENTRY(),
              approachEnd > 0 ? p / approachEnd : 0,
            );
          } else {
            pinP = (p - approachEnd) / (1 - approachEnd);
            x = gsap.utils.interpolate(ENTRY(), -travel(), pinP);
          }
          gsap.set(track, { x });
          if (lineFill) gsap.set(lineFill, { scaleX: pinP });

          // Headline reveal: only once the section fully covers the
          // viewport. It fades/slides in over the last 8% of the approach
          // so it is fully present exactly at pin start, and stays through
          // the pin; scrolling back out reverses it with the scrub.
          const headline = el.querySelector<HTMLElement>(".exp-headline");
          if (headline) {
            const reveal =
              pinP > 0
                ? 1
                : gsap.utils.clamp(
                    0,
                    1,
                    (p - approachEnd * 0.92) / Math.max(approachEnd * 0.08, 0.0001),
                  );
            gsap.set(headline, {
              autoAlpha: reveal,
              y: (1 - reveal) * 28,
            });
          }

          // Active = last card whose center crossed the viewport center;
          // the final card rests right of center, so force it at pin end.
          const vc = window.innerWidth / 2;
          let idx = 0;
          items.forEach((item, i) => {
            const r = item.getBoundingClientRect();
            if (r.left + r.width / 2 <= vc) idx = i;
          });
          if (pinP > 0.97) idx = items.length - 1;
          el.dataset.active = String(idx);
          if (idx !== activeRef.current) {
            activeRef.current = idx;
            setActive(idx);
          }
        };

        // Lime progress fill + track ride the same proxy (see apply()).

        const tween = gsap.to(proxy, {
          p: 1,
          ease: "none",
          onUpdate: apply,
          scrollTrigger: {
            trigger: spacer,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: () => {
              const before = lastPinDist;
              setHeights();
              if (lastPinDist !== before) ScrollTrigger.refresh();
            },
          },
        });
        apply();

        const onResize = () => {
          setHeights();
          ScrollTrigger.refresh();
        };
        window.addEventListener("resize", onResize);
        return () => {
          window.removeEventListener("resize", onResize);
          tween.scrollTrigger?.kill();
          spacer.style.height = "";
          sticky.style.height = "";
          const headline = el.querySelector<HTMLElement>(".exp-headline");
          if (headline)
            gsap.set(headline, { clearProps: "opacity,transform,visibility" });
          gsap.set(track, { clearProps: "transform" });
          if (lineFill) gsap.set(lineFill, { clearProps: "transform" });
        };
      },
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      id="about-experience"
      className="relative z-10 bg-black text-white"
    >
      {/* Entry backdrop: lime (93%) → opaque black, completing exactly as
          the pin starts so TopoBackground never leaks through black. */}
      <SectionBackgroundScrub
        from="rgba(255,90,31, 0.93)"
        to="rgba(0, 0, 0, 1)"
        start="top bottom"
        end="top top"
        className="absolute inset-0"
      >
        {null}
      </SectionBackgroundScrub>

      {/* Sticky pin (desktop, JS-gated): the spacer provides the scroll
          journey (approach + pin), the sticky child holds the viewport
          while the single proxy writer moves the track. Mobile and
          reduced-motion fall back to plain flow (no JS heights). */}
      <div ref={spacerRef} className="relative">
        <div
          ref={stickyRef}
          className="relative flex flex-col justify-center overflow-x-clip md:sticky md:top-16 md:overflow-hidden"
        >
      <div className="relative flex w-full flex-col pt-12 pb-10 md:pt-6 md:pb-4">
        <div className="exp-headline mx-auto w-full max-w-[1600px] px-4 pb-4 md:px-8">
          {/* Mobile: static eyebrow only. The morph headline is driven by
              the desktop pin (active index never changes in the stacked
              mobile list, so it would forever duplicate card #1). */}
          <p aria-hidden="true" className="exp-eyebrow text-xs font-semibold tracking-[0.22em] text-white/60 uppercase md:hidden">
            Experience
          </p>
          <h2>
            <span className="sr-only">Experience — </span>
            <TextMorph
              index={active}
              words={items.map((e) => e.title)}
              className="hidden text-[clamp(1rem,min(5.4vw,calc(100dvh/16)),3rem)] font-bold tracking-tighter text-white md:inline-block"
            />
          </h2>
        </div>

        {/* Horizontal track: staggered top/bottom cards around a centered year line.
            Static stacked list on mobile / reduced-motion. */}
        <div className="relative">
          <div
            ref={trackRef}
            className="exp-track relative flex w-full flex-col gap-6 px-4 pb-12 md:w-max md:flex-row md:items-stretch md:gap-12 md:px-0 md:pb-0 md:ps-[max(2rem,calc((100vw-1600px)/2+2rem))] md:pe-[30vw]"
          >
            {/* Continuous year line — centered vertically on the rail track */}
            <div
              aria-hidden="true"
              className="exp-year-line pointer-events-none absolute top-1/2 right-0 left-0 hidden h-[2px] -translate-y-1/2 md:block"
            >
              <div className="absolute inset-0 rounded-full bg-zinc-800" />
              <div className="exp-line-fill absolute inset-0 origin-left scale-x-0 rounded-full bg-[#FF5A1F]" />
            </div>

            {items.map((item, i) => {
              const pos = i % 2 === 0 ? "top" : "bottom";
              const card = (
                <article className="exp-card group relative flex max-h-full w-full flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-[clamp(1.75rem,1.6vw,2.75rem)] transition-colors hover:border-[#FF5A1F]/40 md:w-[420px] md:shrink-0 [@media(min-width:768px)_and_(max-height:720px)]:p-5">
                  {/* Abstract geometric anchor */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-gradient-to-br from-[#FF5A1F]/15 to-transparent opacity-60 transition-transform duration-700 group-hover:scale-125"
                  />
                  <h3 className="mb-1 text-2xl font-bold [@media(min-width:768px)_and_(max-height:720px)]:text-xl">{item.title}</h3>
                  <p className="mb-4 text-sm text-zinc-400 [@media(min-width:768px)_and_(max-height:720px)]:mb-2">{item.org}</p>
                  <p className="leading-relaxed text-zinc-300 [@media(min-width:768px)_and_(max-height:720px)]:text-[15px] [@media(min-width:768px)_and_(max-height:720px)]:leading-snug">{item.desc}</p>
                </article>
              );
              return (
                <div
                  key={`${item.year}-${item.title}`}
                  className="exp-item relative flex shrink-0 flex-col md:h-[clamp(440px,calc(100dvh-280px),600px)] md:w-[420px]"
                >
                  <div
                    className={`exp-slot-top flex md:h-1/2 md:items-end md:justify-center md:pb-6 ${
                      pos === "top" ? "order-2 pb-2 md:order-none" : "exp-slot-empty hidden md:flex"
                    }`}
                  >
                    {pos === "top" ? card : null}
                  </div>

                  {/* Year node: absolutely centered on the column so the rail,
                      dot, and year label line up no matter how tall a card is. */}
                  <div className="exp-node relative order-1 flex items-center gap-3 pb-2 md:absolute md:top-1/2 md:left-0 md:order-none md:h-10 md:w-full md:-translate-y-1/2 md:justify-center md:pb-0">
                    {/* Vertical connector from node to its card (desktop only) */}
                    <span
                      aria-hidden="true"
                      className={`exp-stem hidden w-px bg-zinc-800 md:absolute md:left-1/2 md:block md:h-4 md:-translate-x-1/2 ${
                        pos === "top" ? "md:-top-1" : "md:-bottom-1"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className="exp-dot h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#FF5A1F] bg-black md:absolute md:top-1/2 md:left-1/2 md:h-4 md:w-4 md:-translate-x-1/2 md:-translate-y-1/2"
                    />
                    <span
                      className={`exp-year rounded-full bg-black/70 px-2 py-0.5 text-sm font-semibold tabular-nums tracking-[0.12em] text-white backdrop-blur-sm md:absolute md:left-1/2 md:-translate-x-1/2 ${
                        pos === "top"
                          ? "md:top-[calc(50%+14px)]"
                          : "md:bottom-[calc(50%+14px)]"
                      }`}
                    >
                      {item.year}
                    </span>
                  </div>

                  <div
                    className={`exp-slot-bottom flex md:h-1/2 md:items-start md:justify-center md:pt-6 ${
                      pos === "bottom" ? "order-2 pb-2 md:order-none md:pb-0" : "exp-slot-empty hidden md:flex"
                    }`}
                  >
                    {pos === "bottom" ? card : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
        </div>
      </div>
    </section>
  );
}
