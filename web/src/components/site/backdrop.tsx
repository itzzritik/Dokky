"use client";

import { useEffect, useRef } from "react";
import { reducedMotion } from "./motion";

// A sea-coloured sky: drifting cloud deck lit from below, a low sun and three headlands.
// Drawn in one fragment shader so there is no photo to ship and the sky can move.
const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uSeed;
uniform vec2 uPtr;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uLow;
uniform vec3 uSun;
uniform vec3 uRidge;

float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
	return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec2(13.7,7.1);a*=.5;}return s;}
float ridge(float x,float f,float s){return fbm(vec2(x*f+s,s*1.7))+.35*noise(vec2(x*f*.31+s*2.,3.))-.17;}

void main(){
	vec2 uv=gl_FragCoord.xy/uRes;
	float asp=uRes.x/uRes.y;
	vec2 p=vec2(uv.x*asp,uv.y);
	float px=1.5/uRes.y;
	float hz=.3;

	float t=smoothstep(hz-.06,1.,uv.y);
	vec3 sky=mix(uLow,uMid,smoothstep(0.,.42,t));
	sky=mix(sky,uTop,smoothstep(.34,1.,t));

	vec2 sunP=vec2(asp*.7,hz+.015);
	float sd=length((p-sunP)*vec2(1.,1.7));
	sky+=uSun*(.5*exp(-sd*3.4)+.22*exp(-sd*1.15));

	vec2 cp=vec2(p.x*1.05+uTime*.011+uSeed,(uv.y-hz)*3.4);
	float warp=fbm(cp*1.3+vec2(0.,uTime*.004));
	float c=fbm(cp*vec2(1.,2.)+warp*1.35);
	float cover=smoothstep(.46,.76,c)*smoothstep(hz+.01,hz+.2,uv.y);
	float lit=mix(.42,1.,smoothstep(1.,.25,uv.y));
	vec3 warm=mix(uSun,vec3(.84,.97,1.),.4);
	vec3 shade=uTop*.5+vec3(.07,.05,.09);
	vec3 cloud=mix(shade,warm,lit*(.5+.5*smoothstep(.56,.88,c)));
	sky=mix(sky,cloud,cover*.88);

	vec2 hp=vec2(p.x*1.5-uv.y*.55-uTime*.006+uSeed*3.,uv.y*6.5);
	float cirrus=fbm(hp+1.6*fbm(hp*.6+19.));
	float high=smoothstep(.5,.82,cirrus)*smoothstep(hz+.2,.8,uv.y);
	sky=mix(sky,mix(uSun,vec3(.88,1.,.96),.5),high*.7);

	vec3 col=sky;
	vec3 haze=mix(uLow,uMid,.45);
	float glow=exp(-abs(p.x-sunP.x)*1.3);

	float h1=hz+.05+.13*(ridge(p.x+uPtr.x*.004,1.3,uSeed+3.)-.5);
	float m1=smoothstep(h1+px,h1-px,uv.y);
	col=mix(col,mix(uRidge,haze,.62),m1);

	float h2=hz-.035+.17*(ridge(p.x+uPtr.x*.009,2.1,uSeed+11.)-.5);
	float m2=smoothstep(h2+px,h2-px,uv.y);
	vec3 r2=mix(uRidge,haze,.3)+uSun*.3*glow*smoothstep(h2-.03,h2,uv.y);
	col=mix(col,r2,m2);

	float h3=hz-.13+.2*(ridge(p.x+uPtr.x*.018,3.3,uSeed+23.)-.5)+.02*noise(vec2(p.x*38.,2.));
	float m3=smoothstep(h3+px,h3-px,uv.y);
	float scrub=fbm(vec2(p.x*24.,uv.y*60.));
	vec3 r3=uRidge*(.55+.6*scrub)+uSun*.22*glow*smoothstep(h3-.025,h3,uv.y);
	r3+=uSun*.1*smoothstep(.62,.8,scrub)*smoothstep(0.,h3,uv.y);
	col=mix(col,r3,m3);

	col*=1.-.32*pow(length((uv-.5)*vec2(1.,1.25)),2.2);
	col+=(hash(gl_FragCoord.xy+uTime)-.5)*.035;
	gl_FragColor=vec4(col,1.);
}`;

type Rgb = [number, number, number];
const hex = (value: string): Rgb =>
  [1, 3, 5].map((i) => Number.parseInt(value.slice(i, i + 2), 16) / 255) as Rgb;

const MOODS = {
  lagoon: {
    top: "#0d3b66",
    mid: "#1b8fa6",
    low: "#a8ecdf",
    sun: "#74e8e1",
    ridge: "#062635",
  },
  deep: {
    top: "#041c2c",
    mid: "#0a4e66",
    low: "#22b8cc",
    sun: "#74e8e1",
    ridge: "#021017",
  },
  dawn: {
    top: "#3a6ea5",
    mid: "#7fc8d6",
    low: "#e3f6ec",
    sun: "#ffe9b8",
    ridge: "#173847",
  },
  mist: {
    top: "#23404f",
    mid: "#5b93a0",
    low: "#cfe6e2",
    sun: "#dffcf5",
    ridge: "#10242d",
  },
  storm: {
    top: "#0c1f2e",
    mid: "#2c5a70",
    low: "#8fb9c2",
    sun: "#9fe0e6",
    ridge: "#08141c",
  },
};

export type Mood = keyof typeof MOODS;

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
  // Without a working program the CSS gradient behind the canvas stays visible.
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
  const uRes = uniform("uRes");
  const uTime = uniform("uTime");
  const uPtr = uniform("uPtr");

  let still = reducedMotion();
  let frame = 0;
  let last = 0;
  let seen = 0;
  let slow = 0;
  let visible = false;
  let pointer = 0;
  let eased = 0;

  const draw = (now: number) => {
    eased += (pointer - eased) * 0.06;
    gl.uniform1f(uTime, still ? 40 : now / 1000 + seed * 20);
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
  const host = canvas.parentElement;
  host?.addEventListener("pointermove", onMove);

  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    io.disconnect();
    host?.removeEventListener("pointermove", onMove);
    gl.deleteProgram(program);
  };
}

export function Backdrop({
  mood = "lagoon",
  seed = 0,
}: {
  mood?: Mood;
  seed?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) {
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

  return (
    <canvas aria-hidden="true" className="backdrop" ref={ref} tabIndex={-1} />
  );
}
