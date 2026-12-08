import { reducedMotion } from "./motion";

// The map under the terminal app's lock screen (cli/internal/tui/contour): contour lines of a terrain that slowly
// breathes, every fourth line brighter. The canvas is the dot grid itself, one pixel a dot; CSS scales it up and
// masks it into dots, so the web never pays for more than a few thousand pixels a frame.
const DOT_PX = 5;
const LEVELS = 9;
// How far from a level, in steps of the slope, a dot still counts as on the line.
const THICK = 0.34;
const FRAME_MS = 50;
const DRIFT = 0.045;
// Eight frames in a row slower than this and the map stops moving.
const SLOW_MS = 120;
const SLOW_FRAMES = 8;
const LOW = [10, 78, 102];
const HIGH = [165, 242, 236];

const hash = (x: number, y: number, z: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43_758.5453;
  return n - Math.floor(n);
};
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = ease(x - xi);
  const v = ease(y - yi);
  const w = ease(z - zi);
  const face = (dz: number) =>
    lerp(
      lerp(hash(xi, yi, zi + dz), hash(xi + 1, yi, zi + dz), u),
      lerp(hash(xi, yi + 1, zi + dz), hash(xi + 1, yi + 1, zi + dz), u),
      v
    );
  return lerp(face(0), face(1), w);
}

function fbm(x: number, y: number, z: number) {
  let amp = 0.5;
  let sum = 0;
  let scale = 1;
  for (let octave = 0; octave < 4; octave++) {
    sum += amp * noise(x * scale, y * scale, z + octave * 7.3);
    scale *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

export class Contour {
  private readonly canvas: HTMLCanvasElement;
  private readonly host: HTMLElement;
  private readonly sizes: ResizeObserver;
  private ctx: CanvasRenderingContext2D | null = null;
  private image: ImageData | null = null;
  private field = new Float32Array(0);
  private cols = 0;
  private rows = 0;
  private frame = 0;
  private last = 0;
  private seen = 0;
  private slow = 0;
  private time = 0;
  private energy = 0;
  private readonly still = reducedMotion();

  constructor(canvas: HTMLCanvasElement, host: HTMLElement) {
    this.canvas = canvas;
    this.host = host;
    this.sizes = new ResizeObserver(() => this.resize());
  }

  start() {
    this.ctx = this.canvas.getContext("2d");
    this.sizes.observe(this.canvas);
    this.resize();
    if (!this.still) {
      this.frame = requestAnimationFrame(this.loop);
    }
  }

  // A keystroke nudges the map, an unlock sends a swell through it.
  pulse(amount: number) {
    this.energy = Math.min(1, this.energy + amount);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.sizes.disconnect();
    this.host.style.removeProperty("--swell");
  }

  private resize() {
    const cols = Math.ceil(this.canvas.clientWidth / DOT_PX);
    const rows = Math.ceil(this.canvas.clientHeight / DOT_PX);
    if (!(this.ctx && cols > 2 && rows > 2)) {
      return;
    }
    this.cols = cols;
    this.rows = rows;
    this.canvas.width = cols;
    this.canvas.height = rows;
    this.field = new Float32Array(cols * rows);
    this.image = this.ctx.createImageData(cols, rows);
    this.draw();
  }

  private readonly loop = (now: number) => {
    // A device that cannot keep up keeps the frame it has instead of stalling the page.
    this.slow = now - this.seen > SLOW_MS && this.seen ? this.slow + 1 : 0;
    this.seen = now;
    if (this.slow > SLOW_FRAMES) {
      return;
    }
    this.frame = requestAnimationFrame(this.loop);
    if (now - this.last < FRAME_MS) {
      return;
    }
    const elapsed = this.last ? Math.min(0.2, (now - this.last) / 1000) : 0;
    this.last = now;
    this.time += elapsed * (DRIFT + this.energy * 0.5);
    this.energy *= 0.93;
    this.host.style.setProperty("--swell", this.energy.toFixed(3));
    this.draw();
  };

  private draw() {
    const { cols, rows, field, image, ctx } = this;
    if (!(ctx && image)) {
      return;
    }
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        field[y * cols + x] =
          (fbm(x * 0.032, y * 0.05, this.time) * 1.1 + (y / rows) * 0.5) *
          LEVELS;
      }
    }
    const pixels = image.data;
    pixels.fill(0);
    const lift = 1 + this.energy * 0.6;
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        const value = field[i];
        const slope =
          Math.hypot(
            (field[i + 1] - field[i - 1]) * 0.5,
            (field[i + cols] - field[i - cols]) * 0.5
          ) + 1e-4;
        const level = Math.round(value);
        if (Math.abs(value - level) / slope > THICK) {
          continue;
        }
        const major = level % 4 === 0;
        const height = Math.max(0, Math.min(1, (level + 2) / (LEVELS + 2)));
        const tone = major ? 0.55 + height * 0.45 : height * 0.7;
        const at = i * 4;
        pixels[at] = lerp(LOW[0], HIGH[0], tone);
        pixels[at + 1] = lerp(LOW[1], HIGH[1], tone);
        pixels[at + 2] = lerp(LOW[2], HIGH[2], tone);
        pixels[at + 3] = Math.min(255, (major ? 255 : 200) * lift);
      }
    }
    ctx.putImageData(image, 0, 0);
  }
}
