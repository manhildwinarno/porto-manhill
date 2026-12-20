"use client";

import { useEffect, useRef } from "react";

// ---------------------------------------------------------------------------
// Deterministic 2-octave value noise (matches the original Canvas2D field).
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
  return a + (b - a) * u + (a - b - c) * u * v;
}
function noise2(x: number, y: number) {
  return 0.65 * vnoise(x, y) + 0.35 * vnoise(x * 2.1 + 19.7, y * 2.1 + 7.3);
}

// Single-instance global topographic contour background. Mounted ONCE in the
// root layout as a fixed full-viewport layer with multiply blending (z-40,
// below the navbar) — it never scrolls. Black strokes darken only light
// surfaces, so lime sections gain faint "samar" contours while black
// sections, black text, and dark imagery are visually untouched.
//
// Rendering: WebGL fragment shader computes the same noise field + isolines
// per pixel on the GPU. Interaction: traveling ripple near the cursor +
// slow ambient drift. Fine pointers run at display refresh; coarse
// pointers run a throttled low-power tier (~30fps, smaller backing store,
// low-power GPU hint) so phones stay smooth. prefers-reduced-motion gets
// one static frame. Exclusion rects are re-collected on every drawn frame
// so [data-no-topo] surfaces are honored at any scroll position.
// Events: "topo:pause"/"topo:resume" freeze the last frame (navbar menu);
// "topo:suppress"/"topo:unsuppress" fade the layer out (certificates).
const VERT_300 = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;
const VERT_100 = `attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

// Shared fragment body in ES 1.00 dialect; converted for ES 3.00 below.
const FRAG_BODY = `
precision highp float;
uniform vec2 uRes;
uniform vec2 uCssRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uRipple;
uniform float uStep;
uniform float uFreq;
uniform vec4 uExcl[8];

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y);
}
float noise2(vec2 p){ return 0.65 * vnoise(p) + 0.35 * vnoise(p * 2.1 + 19.7); }

void main(){
  vec2 scale = uRes / uCssRes;
  vec2 px = gl_FragCoord.xy / scale;
  // CSS-pixel space with top-left origin (matches client coordinates).
  vec2 c = vec2(px.x, uCssRes.y - px.y);
  vec2 uv = c / uCssRes;
  float aspect = uCssRes.x / uCssRes.y;
  vec2 p = uv * vec2(uFreq * aspect, uFreq);

  float h = noise2(p + vec2(11.8, 5.2));
  float drift = noise2(p * 0.265 + vec2(41.3, 27.6));
  h += uStep * 0.42 * sin(drift * 6.28318 - uTime * 0.6283);

  if (uRipple > 0.001) {
    vec2 dxy = c - uMouse;
    float d2 = dot(dxy, dxy);
    if (d2 < 220.0 * 220.0) {
      float d = sqrt(d2);
      float fall = exp(-d2 / (2.0 * 95.0 * 95.0));
      h += uRipple * uStep * fall * sin(uTime * 5.0 - d * 0.05);
    }
  }

  // Isolines with derivative anti-aliasing; every 5th line is major.
  float g = h / uStep;
  float w = fwidth(g) + 1e-5;
  float dist = abs(fract(g + 0.5) - 0.5);
  float aa = 1.0 - smoothstep(0.0, w * 1.4, dist);
  float idx = floor(g + 0.5);
  float major = 1.0 - step(0.5, abs(mod(idx, 5.0)));
  float alpha = aa * mix(0.12, 0.22, major);

  // Sediment specks drifting near hash cells (ambient life layer).
  vec2 cell = floor(c / 70.0);
  float ha = hash(cell);
  if (ha > 0.986) {
    vec2 center = (cell + 0.5 + 0.3 * sin(uTime * 0.3 + ha * 40.0)) * 70.0;
    float dd = distance(c, center);
    float speck = smoothstep(1.7, 0.4, dd) * 0.18 * (0.5 + 0.5 * sin(uTime * 0.7 + ha * 80.0));
    alpha = max(alpha, speck);
  }

  // Photo exclusion zones (CSS px, top-left origin): alpha fades to 0
  // inside marked surfaces so contour lines never cross photographs,
  // while staying visible over page backgrounds and hover wipes.
  float excl = 1.0;
  for (int i = 0; i < 8; i++) {
    vec4 r = uExcl[i];
    float dx = max(r.x - c.x, c.x - r.z);
    float dy = max(r.y - c.y, c.y - r.w);
    float d = max(dx, dy);
    excl *= smoothstep(-6.0, 6.0, d);
  }
  alpha *= excl;

  gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
}`;

const FRAG_300 =
  "#version 300 es\nprecision highp float;\nout vec4 outColor;\n" +
  FRAG_BODY.replace("gl_FragColor", "outColor");
const FRAG_100 = "#extension GL_OES_standard_derivatives : enable\n" + FRAG_BODY;

export default function TopoBackground({
  gridSize = 96,
  contourStep = 0.08,
  className = "",
}: {
  /** heightfield resolution reference (maps to shader noise frequency) */
  gridSize?: number;
  /** elevation gap between isolines */
  contourStep?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    // Reduced motion keeps one static frame. Everything else animates:
    // fine pointers at display refresh, coarse pointers (phones/tablets)
    // on a throttled low-power tier so the field stays alive without
    // burning frame budget or battery. A one-shot static frame on mobile
    // was the root cause of topo lines crossing photos: exclusion rects
    // were baked once at mount and never updated while scrolling.
    const staticMode = reduced;
    const coarse = !finePointer;

    // Perf tiers. Backing store is upscaled by CSS.
    // Fine: 0.62x, DPR cap 1.75, every refresh (GPU cost is one
    // fullscreen fragment pass). Coarse: 0.5x, DPR cap 1.5, ~30fps cap
    // enforced in the loop, low-power GPU hint.
    const RENDER_SCALE = coarse ? 0.5 : 0.62;
    const MAX_DPR = coarse ? 1.5 : 1.75;
    const MIN_FRAME_MS = coarse ? 33 : 0;

    let paused = false;
    const onPause = () => {
      paused = true;
    };
    const onResume = () => {
      paused = false;
    };
    const onSuppress = (e: Event) => {
      const detail = (e as CustomEvent<{ opacity?: number }>).detail;
      wrap.style.opacity = String(detail?.opacity ?? 0);
    };
    const onUnsuppress = () => {
      wrap.style.opacity = "1";
    };
    window.addEventListener("topo:pause", onPause);
    window.addEventListener("topo:resume", onResume);
    window.addEventListener("topo:suppress", onSuppress);
    window.addEventListener("topo:unsuppress", onUnsuppress);

    const cleanupEvents = () => {
      window.removeEventListener("topo:pause", onPause);
      window.removeEventListener("topo:resume", onResume);
      window.removeEventListener("topo:suppress", onSuppress);
      window.removeEventListener("topo:unsuppress", onUnsuppress);
    };

    // Cursor ripple state (smoothed in the render loop).
    let mx = -9999;
    let my = -9999;
    let smx = -9999;
    let smy = -9999;
    let lastMove = -Infinity;
    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      lastMove = performance.now() / 1000;
    };
    if (!staticMode && finePointer)
      window.addEventListener("pointermove", onPointerMove, { passive: true });

    // CSS size of the fixed wrapper. Mobile browsers resize the visual
    // viewport as the URL bar collapses/expands (often without a reliable
    // window resize event), so size from the wrapper rect and refresh it
    // on visualViewport resizes. Stale sizes stretch the pattern.
    let cssW = window.innerWidth;
    let cssH = window.innerHeight;
    const syncSize = () => {
      const r = wrap.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        cssW = r.width;
        cssH = r.height;
      }
    };

    const sizeCanvas = () => {
      syncSize();
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1) * RENDER_SCALE;
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      return dpr;
    };

    // ---- WebGL path (returns cleanup, or null to fall back to Canvas2D) ----
    const setupGL = (): (() => void) | null => {
      let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
      try {
        gl =
          (canvas.getContext("webgl2", {
            alpha: true,
            antialias: false,
            ...(coarse ? { powerPreference: "low-power" as const } : {}),
          }) as WebGL2RenderingContext | null) ??
          (canvas.getContext("webgl", {
            alpha: true,
            antialias: false,
            ...(coarse ? { powerPreference: "low-power" as const } : {}),
          }) as WebGLRenderingContext | null);
      } catch {
        gl = null;
      }
      if (!gl) return null;

      const isWebGL2 = "uniformMatrix2x3fv" in gl;
      const compile = (type: number, src: string) => {
        const sh = gl!.createShader(type)!;
        gl!.shaderSource(sh, src);
        gl!.compileShader(sh);
        if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
          console.error("TopoBackground shader compile failed:", gl!.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      };

      if (!isWebGL2) gl.getExtension("OES_standard_derivatives");
      const vs = compile(gl.VERTEX_SHADER, isWebGL2 ? VERT_300 : VERT_100);
      const fs = compile(gl.FRAGMENT_SHADER, isWebGL2 ? FRAG_300 : FRAG_100);
      if (!vs || !fs) return null;

      const prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error("TopoBackground program link failed:", gl.getProgramInfoLog(prog));
        return null;
      }
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(prog, "uRes");
      const uCssRes = gl.getUniformLocation(prog, "uCssRes");
      const uTime = gl.getUniformLocation(prog, "uTime");
      const uMouse = gl.getUniformLocation(prog, "uMouse");
      const uRipple = gl.getUniformLocation(prog, "uRipple");
      const uStep = gl.getUniformLocation(prog, "uStep");
      const uFreq = gl.getUniformLocation(prog, "uFreq");
      const uExcl = gl.getUniformLocation(prog, "uExcl[0]");
      const freq = 3.4 * (Math.max(8, Math.floor(gridSize)) / 96);

      gl.clearColor(0, 0, 0, 0);
      gl.disable(gl.BLEND);

      // Rectangles (CSS px) of [data-no-topo] surfaces, packed for uExcl[8].
      // Offscreen defaults (-100,-100,-99,-99) keep unused slots inert.
      const collectExclusions = () => {
        const out = new Float32Array(32);
        for (let i = 0; i < 8; i++) {
          out[i * 4] = -100;
          out[i * 4 + 1] = -100;
          out[i * 4 + 2] = -99;
          out[i * 4 + 3] = -99;
        }
        let n = 0;
        document.querySelectorAll("[data-no-topo]").forEach((el) => {
          if (n >= 8) return;
          const r = el.getBoundingClientRect();
          if (
            r.width === 0 ||
            r.height === 0 ||
            r.bottom < 0 ||
            r.top > cssH ||
            r.right < 0 ||
            r.left > cssW
          )
            return;
          out[n * 4] = r.left;
          out[n * 4 + 1] = r.top;
          out[n * 4 + 2] = r.right;
          out[n * 4 + 3] = r.bottom;
          n++;
        });
        return out;
      };

      let elapsed = 0;
      let last = 0;
      let raf = 0;

      const draw = () => {
        sizeCanvas();
        gl!.viewport(0, 0, canvas.width, canvas.height);
        gl!.uniform2f(uRes, canvas.width, canvas.height);
        gl!.uniform2f(uCssRes, cssW, cssH);
        gl!.uniform1f(uTime, elapsed);
        gl!.uniform2f(uMouse, smx, smy);
        const idleFor = performance.now() / 1000 - lastMove;
        const ripple = staticMode || idleFor > 1.2 ? 0 : Math.max(0, 1 - idleFor / 1.2);
        gl!.uniform1f(uRipple, ripple);
        gl!.uniform1f(uStep, contourStep);
        gl!.uniform1f(uFreq, freq);
        gl!.uniform4fv(uExcl, collectExclusions());
        gl!.clear(gl!.COLOR_BUFFER_BIT);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      };

      const onResize = () => draw();
      const visualViewportRef = window.visualViewport;
      window.addEventListener("resize", onResize);
      visualViewportRef?.addEventListener("resize", onResize);

      const cleanupAll = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
        visualViewportRef?.removeEventListener("resize", onResize);
        // NOTE: never loseContext() here — StrictMode remounts reuse this
        // exact canvas element, and a lost context can never be revived.
        gl?.deleteBuffer(buf);
        gl?.deleteProgram(prog);
      };

      if (staticMode) {
        draw();
        return cleanupAll;
      }

      let lastDraw = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (paused || document.hidden) {
          last = now;
          lastDraw = now;
          return;
        }
        // Coarse tier frame cap (~30fps): skip draws inside the budget
        // window; the last presented frame stays composited meanwhile.
        if (MIN_FRAME_MS > 0 && lastDraw > 0 && now - lastDraw < MIN_FRAME_MS) {
          return;
        }
        const dt = last === 0 ? 1 / 60 : Math.min(0.05, (now - last) / 1000);
        last = now;
        lastDraw = now;
        elapsed += dt;
        smx = smx < -9000 ? mx : smx + (mx - smx) * 0.15;
        smy = smy < -9000 ? my : smy + (my - smy) * 0.15;
        draw();
      };
      raf = requestAnimationFrame(loop);
      return cleanupAll;
    };

    const glCleanup = setupGL();
    if (glCleanup) {
      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        cleanupEvents();
        glCleanup();
      };
    }

    // ---- Fallback: one static Canvas2D contour frame (no WebGL) ----
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      cleanupEvents();
      return;
    }
    const drawStatic = () => {
      const dpr = sizeCanvas();
      const w = cssW;
      const h = cssH;
      const N = Math.max(8, Math.floor(gridSize));
      const freq = 3.4 / (N - 1);
      const cellW = w / (N - 1);
      const cellH = h / (N - 1);
      const field = new Float32Array(N * N);
      for (let gy = 0; gy < N; gy++)
        for (let gx = 0; gx < N; gx++)
          field[gy * N + gx] = noise2(gx * freq + 11.8, gy * freq + 5.2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const minor = new Path2D();
      const major = new Path2D();
      ctx.lineJoin = "round";
      const kMin = Math.ceil(0 / contourStep);
      const kMax = Math.floor(1 / contourStep);
      for (let k = kMin; k <= kMax; k++) {
        const t = k * contourStep;
        const path = k % 5 === 0 ? major : minor;
        for (let gy = 0; gy < N - 1; gy++) {
          const rowA = gy * N;
          const y0 = gy * cellH;
          const y1 = y0 + cellH;
          for (let gx = 0; gx < N - 1; gx++) {
            const a = field[rowA + gx]!;
            const b = field[rowA + gx + 1]!;
            const c = field[rowA + N + gx + 1]!;
            const d = field[rowA + N + gx]!;
            const code = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
            if (code === 0 || code === 15) continue;
            const x0 = gx * cellW;
            const x1 = x0 + cellW;
            const topX = x0 + (cellW * (t - a)) / (b - a);
            const rightY = y0 + (cellH * (t - b)) / (c - b);
            const botX = x0 + (cellW * (t - d)) / (c - d);
            const leftY = y0 + (cellH * (t - a)) / (d - a);
            switch (code) {
              case 1: case 14: path.moveTo(x0, leftY); path.lineTo(botX, y1); break;
              case 2: case 13: path.moveTo(botX, y1); path.lineTo(x1, rightY); break;
              case 3: case 12: path.moveTo(x0, leftY); path.lineTo(x1, rightY); break;
              case 4: case 11: path.moveTo(topX, y0); path.lineTo(x1, rightY); break;
              case 5: path.moveTo(topX, y0); path.lineTo(x1, rightY); path.moveTo(x0, leftY); path.lineTo(botX, y1); break;
              case 6: case 9: path.moveTo(topX, y0); path.lineTo(botX, y1); break;
              case 7: case 8: path.moveTo(topX, y0); path.lineTo(x0, leftY); break;
              case 10: path.moveTo(topX, y0); path.lineTo(x1, rightY); path.moveTo(x0, leftY); path.lineTo(botX, y1); break;
            }
          }
        }
      }
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 0.75;
      ctx.stroke(minor);
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 1;
      ctx.stroke(major);
      // Honor photo exclusion zones on the static frame too.
      ctx.globalCompositeOperation = "destination-out";
      document.querySelectorAll("[data-no-topo]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width && r.height) ctx.fillRect(r.left, r.top, r.width, r.height);
      });
      ctx.globalCompositeOperation = "source-over";
    };
    drawStatic();
    const onResize2d = () => drawStatic();
    const visualViewport2d = window.visualViewport;
    window.addEventListener("resize", onResize2d);
    visualViewport2d?.addEventListener("resize", onResize2d);
    return () => {
      window.removeEventListener("resize", onResize2d);
      visualViewport2d?.removeEventListener("resize", onResize2d);
      window.removeEventListener("pointermove", onPointerMove);
      cleanupEvents();
    };
  }, [gridSize, contourStep]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 mix-blend-multiply transition-opacity duration-700 ${className}`}
    >
      <canvas ref={canvasRef} aria-hidden className="h-full w-full" />
    </div>
  );
}
