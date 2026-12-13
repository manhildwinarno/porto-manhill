"use client";

import { useEffect, useRef } from "react";

// ---------------------------------------------------------------------------
// deterministic 2-octave value noise — no deps, stable across frames
// (ported from components/ui/terrain-erosion-carve.tsx, interaction layers
// stripped out: no carve drag, no readout — pure ambient contour field)
// ---------------------------------------------------------------------------
function hash2(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function noise2(x: number, y: number) {
  return 0.65 * vnoise(x, y) + 0.35 * vnoise(x * 2.1 + 19.7, y * 2.1 + 7.3);
}

// Single-instance global topographic contour background. Mounted ONCE in the
// root layout as a fixed full-viewport canvas with multiply blending (z-40,
// below the navbar) — it never scrolls. Black strokes darken only light
// surfaces, so lime sections gain faint "samar" contours while black
// sections, black text, and dark imagery are visually untouched.
//
// Interaction: contour lines shift with an ambient ripple near the cursor
// (single window pointermove listener, fine pointers only). Mobile
// (coarse pointers) and prefers-reduced-motion get one static frame.
export default function TopoBackground({
  gridSize = 96,
  contourStep = 0.08,
  className = "",
}: {
  /** heightfield resolution per axis */
  gridSize?: number;
  /** elevation gap between isolines */
  contourStep?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    // Static single frame for reduced-motion and touch-first devices.
    const staticMode = reduced || !finePointer;

    const N = Math.max(8, Math.floor(gridSize));
    const NN = N * N;
    const base = new Float32Array(NN);
    const field = new Float32Array(NN);
    const freq = 3.4 / (N - 1);
    for (let gy = 0; gy < N; gy++) {
      for (let gx = 0; gx < N; gx++) {
        base[gy * N + gx] = noise2(gx * freq + 11.8, gy * freq + 5.2);
      }
    }

    const driftFreq = 0.9 / (N - 1);
    const driftPhase = new Float32Array(NN);
    for (let gy = 0; gy < N; gy++) {
      for (let gx = 0; gx < N; gx++) {
        driftPhase[gy * N + gx] =
          noise2(gx * driftFreq + 41.3, gy * driftFreq + 27.6) * Math.PI * 2;
      }
    }
    const ambientAmp = contourStep * 0.42;
    const driftSpeed = (Math.PI * 2) / 10; // one full drift cycle ≈ 10s

    // Cursor ripple: radial traveling wave around the pointer that displaces
    // isolines (line-shift near cursor). Tracked once on window; the canvas
    // is fixed full-viewport so client coords map 1:1 to canvas coords.
    const RIPPLE_RADIUS = 220;
    const RIPPLE_SIGMA = 95;
    const rippleAmp = contourStep * 0.55;
    let mx = -9999;
    let my = -9999;
    let lastMove = -Infinity;
    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      lastMove = performance.now() / 1000;
    };

    let w = 0;
    let h = 0;
    let dpr = 1;
    let cellW = 1;
    let cellH = 1;
    // Perf: backing store renders at 0.62x (upscaled by CSS), DPR capped at
    // 1.75, and the loop runs two-tier: ~30fps while the cursor ripple is
    // active, ~15fps when idle (the ambient drift cycle is 10s, so the lower
    // tier is imperceptible but halves idle cost). The navbar dispatches
    // "topo:pause" while its menu is open — the last drawn frame stays on
    // the canvas behind the opaque overlay and the fold animation gets the
    // full main thread.
    const RENDER_SCALE = 0.62;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(1.75, window.devicePixelRatio || 1) * RENDER_SCALE;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      cellW = w / (N - 1);
      cellH = h / (N - 1);
    };
    resize();

    let raf = 0;
    let last = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let pendingDt = 0;
    // Navbar menu pauses the loop while open (see "topo:pause" listener).
    let paused = false;
    const onPause = () => {
      paused = true;
    };
    const onResume = () => {
      paused = false;
      last = 0;
      pendingDt = 0;
    };

    // ambient sediment specks trickling downhill — the idle "alive" layer
    // (desktop only; static modes skip particles entirely)
    const P = staticMode ? 0 : 42;
    const partX = new Float32Array(P);
    const partY = new Float32Array(P);
    const partAge = new Float32Array(P);
    const partLife = new Float32Array(P);
    const spawnParticle = (i: number) => {
      partX[i] = Math.random() * w;
      partY[i] = Math.random() * h;
      partAge[i] = 0;
      partLife[i] = 3 + Math.random() * 4;
    };
    for (let i = 0; i < P; i++) spawnParticle(i);

    const updateParticles = (dt: number) => {
      for (let i = 0; i < P; i++) {
        const gx = Math.min(N - 2, Math.max(1, Math.round(partX[i]! / cellW)));
        const gy = Math.min(N - 2, Math.max(1, Math.round(partY[i]! / cellH)));
        const row = gy * N;
        const dHdx = (base[row + gx + 1]! - base[row + gx - 1]!) / (2 * cellW);
        const dHdy = (base[row + N + gx]! - base[row - N + gx]!) / (2 * cellH);
        let vx = -dHdx * 2600;
        let vy = -dHdy * 2600;
        const sp = Math.hypot(vx, vy);
        if (sp > 26) {
          vx = (vx / sp) * 26;
          vy = (vy / sp) * 26;
        } else if (sp < 4) {
          const a =
            noise2(partX[i]! * 0.01, partY[i]! * 0.01 + elapsed * 0.15) *
            Math.PI *
            2;
          vx = Math.cos(a) * 6;
          vy = Math.sin(a) * 6;
        }
        partX[i]! += vx * dt;
        partY[i]! += vy * dt;
        partAge[i]! += dt;
        if (
          partAge[i]! > partLife[i]! ||
          partX[i]! < 0 ||
          partX[i]! > w ||
          partY[i]! < 0 ||
          partY[i]! > h
        ) {
          spawnParticle(i);
        }
      }
    };

    const draw = (nowSeconds: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // ripple strength fades out ~1.2s after the cursor stops moving
      const idleFor = nowSeconds - lastMove;
      const rippleStrength =
        staticMode || idleFor > 1.2 ? 0 : Math.max(0, 1 - idleFor / 1.2);

      let minH = Infinity;
      let maxH = -Infinity;
      for (let gy = 0; gy < N; gy++) {
        const py = gy * cellH;
        for (let gx = 0; gx < N; gx++) {
          const i = gy * N + gx;
          let v =
            base[i]! + ambientAmp * Math.sin(driftPhase[i]! - elapsed * driftSpeed);
          if (rippleStrength > 0) {
            const dx = gx * cellW - mx;
            // cheap vertical reject before the sqrt
            if (dx < RIPPLE_RADIUS && dx > -RIPPLE_RADIUS) {
              const dy = py - my;
              const d2 = dx * dx + dy * dy;
              if (d2 < RIPPLE_RADIUS * RIPPLE_RADIUS) {
                const d = Math.sqrt(d2);
                const falloff = Math.exp(
                  -d2 / (2 * RIPPLE_SIGMA * RIPPLE_SIGMA),
                );
                v +=
                  rippleStrength *
                  rippleAmp *
                  falloff *
                  Math.sin(elapsed * 5 - d * 0.05);
              }
            }
          }
          field[i] = v;
          if (v < minH) minH = v;
          if (v > maxH) maxH = v;
        }
      }

      // marching squares, batched into two paths — hairline minors,
      // every 5th index major
      const minor = new Path2D();
      const major = new Path2D();
      const kMin = Math.ceil(minH / contourStep);
      const kMax = Math.floor(maxH / contourStep);
      for (let k = kMin; k <= kMax; k++) {
        const t = k * contourStep;
        const path = k % 5 === 0 ? major : minor;
        for (let gy = 0; gy < N - 1; gy++) {
          const rowA = gy * N;
          const rowB = rowA + N;
          const y0 = gy * cellH;
          const y1 = y0 + cellH;
          for (let gx = 0; gx < N - 1; gx++) {
            const a = field[rowA + gx]!;
            const b = field[rowA + gx + 1]!;
            const c = field[rowB + gx + 1]!;
            const d = field[rowB + gx]!;
            const code =
              (a > t ? 8 : 0) |
              (b > t ? 4 : 0) |
              (c > t ? 2 : 0) |
              (d > t ? 1 : 0);
            if (code === 0 || code === 15) continue;
            const x0 = gx * cellW;
            const x1 = x0 + cellW;
            const topX = () => x0 + (cellW * (t - a)) / (b - a);
            const rightY = () => y0 + (cellH * (t - b)) / (c - b);
            const botX = () => x0 + (cellW * (t - d)) / (c - d);
            const leftY = () => y0 + (cellH * (t - a)) / (d - a);
            switch (code) {
              case 1:
              case 14:
                path.moveTo(x0, leftY());
                path.lineTo(botX(), y1);
                break;
              case 2:
              case 13:
                path.moveTo(botX(), y1);
                path.lineTo(x1, rightY());
                break;
              case 3:
              case 12:
                path.moveTo(x0, leftY());
                path.lineTo(x1, rightY());
                break;
              case 4:
              case 11:
                path.moveTo(topX(), y0);
                path.lineTo(x1, rightY());
                break;
              case 5:
                path.moveTo(topX(), y0);
                path.lineTo(x1, rightY());
                path.moveTo(x0, leftY());
                path.lineTo(botX(), y1);
                break;
              case 6:
              case 9:
                path.moveTo(topX(), y0);
                path.lineTo(botX(), y1);
                break;
              case 7:
              case 8:
                path.moveTo(topX(), y0);
                path.lineTo(x0, leftY());
                break;
              case 10:
                path.moveTo(topX(), y0);
                path.lineTo(x0, leftY());
                path.moveTo(botX(), y1);
                path.lineTo(x1, rightY());
                break;
            }
          }
        }
      }
      ctx.lineJoin = "round";
      // Multiply-blend overlay: strokes darken everything beneath in
      // proportion to their alpha (0.12 → ≈12% minor, 0.22 → ≈22% major).
      // Invisible over black sections/cards; faint "samar" lines on lime.
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 0.75;
      ctx.stroke(minor);
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 1;
      ctx.stroke(major);

      if (P > 0) {
        ctx.fillStyle = "#000000";
        for (let i = 0; i < P; i++) {
          const life = partLife[i]!;
          const age = partAge[i]!;
          const fadeIn = Math.min(1, age / 0.6);
          const fadeOut = Math.min(1, (life - age) / 0.6);
          const alpha = Math.max(0, Math.min(fadeIn, fadeOut)) * 0.2;
          if (alpha <= 0.01) continue;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(partX[i]!, partY[i]!, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };

    const onResize = () => {
      resize();
      if (!paused) draw(staticMode ? 0 : elapsed);
    };

    if (staticMode) {
      draw(0);
      window.addEventListener("resize", onResize);
      return () => {
        window.removeEventListener("resize", onResize);
      };
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("topo:pause", onPause);
    window.addEventListener("topo:resume", onResume);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (paused) {
        last = now;
        return;
      }
      const dt = last === 0 ? 1 / 60 : Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      pendingDt += dt;
      const idle = now / 1000 - lastMove > 1.2;
      const budget = idle ? 1000 / 15 : 1000 / 30;
      if (now - lastFrame < budget) return;
      lastFrame = now;

      updateParticles(pendingDt);
      pendingDt = 0;
      draw(now / 1000);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("topo:pause", onPause);
      window.removeEventListener("topo:resume", onResume);
    };
  }, [gridSize, contourStep]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 mix-blend-multiply ${className}`}
    >
      <canvas ref={canvasRef} aria-hidden className="h-full w-full" />
    </div>
  );
}
