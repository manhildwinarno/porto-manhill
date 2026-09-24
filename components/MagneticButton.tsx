"use client";

import { useRef } from "react";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "lime" | "ghost" | "black" | "ink";
};

// Magnetic pull toward the cursor on fine pointers only.
// Reduced motion and touch fall back to a plain link.
export default function MagneticButton({ href, children, variant = "lime" }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate(${x * 0.15}px, ${y * 0.2}px)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "translate(0, 0)";
  };

  const styles =
    variant === "lime"
      ? "bg-[#CDF22B] text-black"
      : variant === "black"
        ? "bg-black text-[#CDF22B]"
        : variant === "ink"
          ? "border border-black/40 text-black"
          : "border border-zinc-700 text-white";

  return (
    <a
      ref={ref}
      href={href}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-semibold transition-all active:translate-y-[1px] active:scale-[0.98] ${styles}`}
    >
      {children}
    </a>
  );
}
