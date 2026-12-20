"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

// Treat src changes (rig switches) as a layout effect on the client so the old
// glow is hidden before the next paint; server/hydration falls back to an
// ordinary effect.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// Live Rig glow: a transparent WebGL overlay that rides on top of the sharp
// duotone PCB image. It samples the original schematic to build a trace mask
// (green dominance = copper/labels), then paints travelling electric pulses
// and a pointer-following halo with additive "screen" blending. The static
// image underneath stays crisp; this layer only adds light. Skipped for
// reduced motion, coarse pointers and failed WebGL so the duotone image alone
// carries the board.

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;

uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerOn;

varying vec2 vUv;

float traceAt(vec2 uv) {
  vec3 c = texture2D(uTex, uv).rgb;
  float dominance = c.g - max(c.r, c.b);
  float trace = smoothstep(0.04, 0.5, dominance);
  float bright = smoothstep(0.6, 1.0, max(c.r, max(c.g, c.b)));
  return clamp(trace + bright * 0.10, 0.0, 1.0);
}

void main() {
  vec2 uv = vUv;
  float trace = traceAt(uv);

  vec2 px = 2.4 / uRes;
  float bloom = (
    traceAt(uv + vec2(px.x, 0.0)) +
    traceAt(uv - vec2(px.x, 0.0)) +
    traceAt(uv + vec2(0.0, px.y)) +
    traceAt(uv - vec2(0.0, px.y))
  ) * 0.25;

  float phaseA = (uv.x * 1.8 + uv.y * 1.15) * 6.28318 * 1.6 - uTime * 1.7;
  float phaseB = (uv.x * -1.1 + uv.y * 2.2) * 6.28318 * 1.1 - uTime * 1.05;
  float wave = 0.5 + 0.5 * sin(phaseA + sin(phaseB) * 0.9);
  float pulse = smoothstep(0.58, 1.0, wave);

  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 q = vec2(uPointer.x * aspect, uPointer.y);
  float d = distance(p, q);
  float halo = exp(-d * d * 20.0) * uPointerOn;

  float energy = (trace + bloom * 0.55) * (0.07 + pulse * 0.62 + halo * 1.25);

  vec3 blue = vec3(0.118, 0.278, 0.984);
  vec3 ice = vec3(0.80, 0.88, 1.0);
  vec3 col = mix(blue, ice, clamp(energy, 0.0, 1.0));
  col *= clamp(energy, 0.0, 1.0) * 1.45;

  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function NowBoard({ src }: { src: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced || !fine) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        canvas.getContext("webgl", {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: "low-power",
        }) ??
        (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }
    if (!gl) return;
    const ctx = gl;

    const vs = compile(ctx, ctx.VERTEX_SHADER, VERT);
    const fs = compile(ctx, ctx.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const program = ctx.createProgram();
    if (!program) return;
    ctx.attachShader(program, vs);
    ctx.attachShader(program, fs);
    ctx.linkProgram(program);
    ctx.deleteShader(vs);
    ctx.deleteShader(fs);
    if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) {
      ctx.deleteProgram(program);
      return;
    }

    ctx.useProgram(program);
    const buffer = ctx.createBuffer();
    ctx.bindBuffer(ctx.ARRAY_BUFFER, buffer);
    ctx.bufferData(
      ctx.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      ctx.STATIC_DRAW,
    );
    const aPos = ctx.getAttribLocation(program, "aPos");
    ctx.enableVertexAttribArray(aPos);
    ctx.vertexAttribPointer(aPos, 2, ctx.FLOAT, false, 0, 0);

    const uTex = ctx.getUniformLocation(program, "uTex");
    const uRes = ctx.getUniformLocation(program, "uRes");
    const uTime = ctx.getUniformLocation(program, "uTime");
    const uPointer = ctx.getUniformLocation(program, "uPointer");
    const uPointerOn = ctx.getUniformLocation(program, "uPointerOn");

    let disposed = false;
    let contextLost = false;
    let raf = 0;
    let texture: WebGLTexture | null = null;
    let ready = false;
    let inView = true;
    let menuPaused = false;
    let active = false;
    let lastFrame = 0;
    let elapsed = 0;
    let pointerOn = 0;
    let pointerTarget = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.75;
      const w = Math.max(1, Math.round(rect.width * scale));
      const h = Math.max(1, Math.round(rect.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.viewport(0, 0, w, h);
      ctx.uniform2f(uRes, w, h);
    };

    const draw = (now: number) => {
      raf = 0;
      if (disposed || contextLost || !active || !ready) return;
      if (lastFrame) elapsed += Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      pointerOn += (pointerTarget - pointerOn) * 0.14;
      if (Math.abs(pointerTarget - pointerOn) < 0.002) pointerOn = pointerTarget;

      ctx.uniform1f(uTime, elapsed);
      ctx.uniform2f(uPointer, pointerX, pointerY);
      ctx.uniform1f(uPointerOn, pointerOn);
      ctx.clearColor(0, 0, 0, 1);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
      if (canvas.style.opacity !== "1") canvas.style.opacity = "1";
      raf = requestAnimationFrame(loop);
    };

    const loop = (now: number) => {
      if (disposed || contextLost || !active) {
        raf = 0;
        return;
      }
      if (now - lastFrame >= 32) {
        raf = requestAnimationFrame(draw);
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const syncActive = () => {
      const next = ready && inView && !menuPaused && !document.hidden;
      if (next === active) return;
      active = next;
      if (active) {
        lastFrame = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      pointerY = Math.min(
        1,
        Math.max(0, 1 - (event.clientY - rect.top) / rect.height),
      );
      pointerTarget = 1;
    };
    const onPointerLeave = () => {
      pointerTarget = 0;
    };

    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });
    host.addEventListener("pointercancel", onPointerLeave, { passive: true });

    const onVisibility = () => syncActive();
    const onPause = () => {
      menuPaused = true;
      syncActive();
    };
    const onResume = () => {
      menuPaused = false;
      syncActive();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      canvas.style.opacity = "0";
    };
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost);
    window.addEventListener("topo:pause", onPause);
    window.addEventListener("topo:resume", onResume);

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            inView = entry.isIntersecting;
            syncActive();
          }
        },
        { rootMargin: "80px" },
      );
      io.observe(host);
    }

    const ro = new ResizeObserver(() => {
      if (ready && !disposed) resize();
    });
    ro.observe(host);

    const upload = (img: HTMLImageElement) => {
      if (disposed || contextLost) return;
      texture = ctx.createTexture();
      if (!texture) return;
      ctx.activeTexture(ctx.TEXTURE0);
      ctx.bindTexture(ctx.TEXTURE_2D, texture);
      ctx.pixelStorei(ctx.UNPACK_FLIP_Y_WEBGL, 1);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
      ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGBA, ctx.RGBA, ctx.UNSIGNED_BYTE, img);
      ctx.uniform1i(uTex, 0);
      ready = true;
      resize();
      syncActive();
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => upload(img);
    img.src = src;

    return () => {
      disposed = true;
      canvas.style.opacity = "0";
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("topo:pause", onPause);
      window.removeEventListener("topo:resume", onResume);
      if (texture) ctx.deleteTexture(texture);
      ctx.deleteBuffer(buffer);
      ctx.deleteProgram(program);
      // Never call loseContext() here: StrictMode remounts reuse the same
      // canvas element and a lost context never comes back.
    };
  }, [src]);

  return (
    <div ref={hostRef} aria-hidden="true" className="absolute inset-0">
      <canvas
        ref={canvasRef}
        data-now-glow
        className="now-pcb-glow pointer-events-none block h-full w-full opacity-0 transition-opacity duration-500 motion-reduce:transition-none"
      />
    </div>
  );
}
