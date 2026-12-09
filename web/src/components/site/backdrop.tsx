"use client";

import { getImageProps, type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { reducedMotion } from "./motion";
import {
  FRAG,
  hex,
  MOODS,
  type Mood,
  SKIES,
  type Sky,
  START,
  VERT,
} from "./sky";
import drivesNarrow from "./sky/drives-narrow.webp";
import drivesWide from "./sky/drives-wide.webp";
import healthNarrow from "./sky/health-narrow.webp";
import healthWide from "./sky/health-wide.webp";
import heroNarrow from "./sky/hero-narrow.webp";
import heroWide from "./sky/hero-wide.webp";
import syncNarrow from "./sky/sync-narrow.webp";
import syncWide from "./sky/sync-wide.webp";
import transfersNarrow from "./sky/transfers-narrow.webp";
import transfersWide from "./sky/transfers-wide.webp";

// Each sky's first frame, shipped as a picture so it is there with the page; the live sky then takes over from it.
const STILL: Record<Sky, { narrow: StaticImageData; wide: StaticImageData }> = {
  drives: { narrow: drivesNarrow, wide: drivesWide },
  health: { narrow: healthNarrow, wide: healthWide },
  hero: { narrow: heroNarrow, wide: heroWide },
  sync: { narrow: syncNarrow, wide: syncWide },
  transfers: { narrow: transfersNarrow, wide: transfersWide },
};

const FRAME_MS = 33;
// Eight frames in a row slower than this and the sky stops moving.
const SLOW_MS = 80;
const SLOW_FRAMES = 8;
const MAX_PIXELS = 600_000;

// Compiles the shader and keeps the sky moving while it is on screen. Returns its cleanup.
function paint(canvas: HTMLCanvasElement, mood: Mood, seed: number) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) {
    return;
  }

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram() as WebGLProgram;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  // Without a working program the still stays as the sky.
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    canvas.style.display = "none";
    return;
  }
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook.
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const at = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const palette = MOODS[mood];
  gl.uniform3fv(uniform("uTop"), hex(palette.top));
  gl.uniform3fv(uniform("uMid"), hex(palette.mid));
  gl.uniform3fv(uniform("uLow"), hex(palette.low));
  gl.uniform3fv(uniform("uSun"), hex(palette.sun));
  gl.uniform3fv(uniform("uRidge"), hex(palette.ridge));
  gl.uniform1f(uniform("uSeed"), seed);
  gl.uniform1f(uniform("uGrain"), 1);
  const uRes = uniform("uRes");
  const uTime = uniform("uTime");
  const uPtr = uniform("uPtr");

  let still = false;
  const begin = performance.now();
  let frame = 0;
  let last = 0;
  let seen = 0;
  let slow = 0;
  let visible = false;
  let pointer = 0;
  let eased = 0;

  const draw = (now: number) => {
    eased += (pointer - eased) * 0.06;
    gl.uniform1f(uTime, still ? START : START + (now - begin) / 1000);
    gl.uniform2f(uPtr, eased, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!(width && height)) {
      return;
    }
    const scale = Math.min(
      window.devicePixelRatio || 1,
      1.5,
      Math.sqrt(MAX_PIXELS / (width * height))
    );
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    draw(performance.now());
    canvas.dataset.live = "";
  };
  const loop = (now: number) => {
    // Without a GPU every frame is drawn on the main thread, and clicks wait seconds behind it. Such a device keeps the frame it has.
    slow = now - seen > SLOW_MS ? slow + 1 : 0;
    seen = now;
    if (slow > SLOW_FRAMES) {
      still = true;
      return;
    }
    frame = requestAnimationFrame(loop);
    if (now - last < FRAME_MS) {
      return;
    }
    last = now;
    draw(now);
  };
  const onMove = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer = ((event.clientX - box.left) / box.width) * 2 - 1;
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible && !still) {
      frame = requestAnimationFrame(loop);
    }
  });
  io.observe(canvas);
  const host = canvas.closest<HTMLElement>(".desk");
  host?.addEventListener("pointermove", onMove);

  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    io.disconnect();
    host?.removeEventListener("pointermove", onMove);
    gl.deleteProgram(program);
  };
}

export function Backdrop({ sky }: { sky: Sky }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { mood, seed } = SKIES[sky];

  useEffect(() => {
    const canvas = ref.current;
    // With reduced motion the still is the sky: there is nothing to animate.
    if (!canvas || reducedMotion()) {
      return;
    }
    let dead = false;
    let stop: (() => void) | undefined;
    // Compiling the shader blocks the main thread, so each sky waits until it is about to be seen,
    // and until the first-fold entrance has finished, so the page load is never what it interrupts.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }
        near.disconnect();
        const intro = document
          .getAnimations()
          .filter(
            (item) =>
              item instanceof CSSAnimation && item.animationName === "rise-in"
          );
        void Promise.allSettled(intro.map((item) => item.finished)).then(() => {
          if (!dead) {
            stop = paint(canvas, mood, seed);
          }
        });
      },
      { rootMargin: "25% 0px" }
    );
    near.observe(canvas);
    return () => {
      dead = true;
      near.disconnect();
      stop?.();
    };
  }, [mood, seed]);

  const { narrow, wide } = STILL[sky];
  // Every still loads with the page, so a jump from the header lands on a sky that is already there; the hero's goes first.
  const { props: still } = getImageProps({
    alt: "",
    fetchPriority: sky === "hero" ? "high" : "low",
    loading: "eager",
    src: wide,
    unoptimized: true,
  });

  return (
    <div aria-hidden="true" className="backdrop">
      <picture>
        <source media="(max-width: 640px)" srcSet={narrow.src} />
        <img {...still} alt="" height={still.height} width={still.width} />
      </picture>
      <canvas ref={ref} tabIndex={-1} />
    </div>
  );
}
