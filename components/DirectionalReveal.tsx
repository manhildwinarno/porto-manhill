"use client";

import { useEffect, useRef } from "react";

type Direction = "up" | "down" | "left" | "right";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: Direction;
};

const directionTransforms: Record<Direction, string> = {
  up: "translateY(40px)",
  down: "translateY(-40px)",
  left: "translateX(40px)",
  right: "translateX(-40px)",
};

// Directional scroll reveal: content enters from off-viewport on axis-specific direction.
// Per design.md: project cards bottom-up, gallery images side-in.
// Degrades to instant visible under prefers-reduced-motion.
export default function DirectionalReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`directional-reveal ${className}`}
      style={
        {
          "--reveal-transform": directionTransforms[direction],
          transitionDelay: delay ? `${delay}ms` : "0ms",
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
