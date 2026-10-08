"use client";

import { FlippingWordSwap } from "./ui/flipping-word-swap";

// Work section headline (Redesign v2): oversized tight kinetic type around a
// FlippingWordSwap (WORK ↔ CRAFT, lime on reveal). Hover/focus flips;
// prefers-reduced-motion swaps instantly (handled inside the component).
export default function WorkHeading({ total }: { total: number }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#CDF22B]">
        Portfolio{" "}
        <span className="text-zinc-500">
          ({String(total).padStart(2, "0")})
        </span>
      </p>
      <h2 className="mt-4 text-[13vw] font-bold leading-[0.9] tracking-tighter text-white sm:text-6xl md:text-7xl lg:text-8xl">
        SELECTED{" "}
        <FlippingWordSwap
          word1="WORK"
          word2="CRAFT"
          toClassName="text-[#CDF22B]"
        />
      </h2>
      <p className="mt-4 max-w-[60ch] leading-relaxed text-zinc-400">
        Filter by discipline — Engineering, Visual, or Physical. Every card
        opens a case study.
      </p>
    </div>
  );
}
