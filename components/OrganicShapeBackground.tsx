"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

type Props = {
  interactive?: boolean; // Hero interactive, Manifesto static
};

// Organic outline shape(s) looping continuously on lime background.
// SVG stroke paths with GSAP loop + optional hover reactivity.
// Shared by Hero (interactive) and Manifesto (static).
export default function OrganicShapeBackground({ interactive = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shapeRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const shape = shapeRef.current;
    if (!root || !shape) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Continuous shape morph loop: scale + rotation
      gsap.to(shape, {
        scale: 1.15,
        rotation: 8,
        duration: 8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }, root);

    let hoverTween: gsap.core.Tween | null = null;

    if (interactive) {
      const onEnter = () => {
        hoverTween = gsap.to(shape, {
          scale: 1.25,
          rotation: 12,
          duration: 0.8,
          ease: "power2.out",
          overwrite: false,
        });
      };

      const onLeave = () => {
        hoverTween?.kill();
        gsap.to(shape, {
          scale: 1.15,
          rotation: 8,
          duration: 1.2,
          ease: "elastic.out(1, 0.5)",
          overwrite: false,
        });
      };

      root.addEventListener("mouseenter", onEnter);
      root.addEventListener("mouseleave", onLeave);
    }

    return () => {
      ctx.revert();
    };
  }, [interactive]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 800 800"
        className="absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2"
        fill="none"
        stroke="rgba(0,0,0,0.12)"
        strokeWidth="2"
      >
        <path
          ref={shapeRef}
          d="M 200 400 Q 300 200, 400 300 T 600 400 Q 500 600, 400 500 T 200 400 Z"
          className="origin-center"
          style={{ transformOrigin: "50% 50%" }}
        />
      </svg>
    </div>
  );
}
