// What film shots are painted with, on top of the course's own ink and
// watercolour (sims/illustration.ts). A frame is 960 × 540 units.
import { C, FONT, easeInOut, mix, wash } from "../sims/lib";
import { bloom, brushRandom, grain, line, plate, type Pen } from "../sims/illustration";

export const W = 960, H = 540;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before second `at`, 1 once `over` seconds have passed, eased between. */
export const ease = (t: number, at: number, over = .6) => easeInOut((t - at) / over);
/** Rises at `from`, falls so that it is gone at `to`. */
export const during = (t: number, from: number, to: number, over = .4) => ease(t, from, over) * (1 - ease(t, to - over, over));
/** A value that visits `stops` ([second, value]) in turn, eased between neighbours. */
export function through(t: number, ...stops: [number, number][]): number {
  const i = stops.findIndex(([at]) => at > t);
  if (i === 0) return stops[0][1];
  if (i < 0) return stops[stops.length - 1][1];
  const [a, x] = stops[i - 1], [b, y] = stops[i];
  return lerp(x, y, easeInOut((t - a) / (b - a)));
}

/** Paint through a camera: the world point (x, y) sits at the centre of the frame, `zoom` times larger. */
export function camera(c: Pen, x: number, y: number, zoom: number, paint: () => void) {
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(zoom, zoom);
  c.translate(-x, -y);
  paint();
  c.restore();
}

/** Fade whatever `paint` draws. Overlapping marks inside keep their own opacity. */
export function faded(c: Pen, alpha: number, paint: () => void) {
  if (alpha <= .002) return;
  c.save();
  c.globalAlpha *= Math.min(1, alpha);
  paint();
  c.restore();
}

export interface Words {
  size?: number;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
  /** The course's book face instead of its plain one. */
  serif?: boolean;
  alpha?: number;
  /** A paper-coloured edge that keeps words legible over a busy picture. */
  halo?: boolean;
}

const root = () => getComputedStyle(document.documentElement);
let serif = "";
/** Words on the picture. Nothing smaller than 17 units is readable on a phone. */
export function say(c: Pen, text: string, x: number, y: number, o: Words = {}) {
  serif ||= root().getPropertyValue("--serif").trim();
  c.save();
  c.globalAlpha *= clamp(o.alpha ?? 1);
  // A label that would come out a little too small for a phone is set at the smallest readable size.
  const zoom = Math.abs(c.getTransform().a) / devicePixelRatio || 1, seen = (o.size ?? 17) * zoom;
  const size = seen > 10.5 && seen < 17 ? 17 / zoom : o.size ?? 17;
  c.font = `${o.weight ?? 500} ${size}px ${o.serif ? serif : FONT}`;
  c.textAlign = o.align ?? "center";
  c.textBaseline = "middle";
  if (o.halo !== false) {
    c.lineJoin = "round";
    c.lineWidth = Math.max(4, size * .28);
    c.strokeStyle = wash(C.paper, .88);
    c.strokeText(text, x, y);
  }
  c.fillStyle = o.color ?? C.ink;
  c.fillText(text, x, y);
  const w = c.measureText(text).width;
  c.restore();
  return w;
}

/** The pointer that says “look here”: a hand-drawn ring that closes around a spot. */
export function ring(c: Pen, x: number, y: number, rx: number, ry: number, k: number, color: string = C.selfish) {
  if (k <= 0) return;
  c.save();
  c.lineCap = "round";
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(x, y, rx, ry, -.12, -2.2, -2.2 + 2 * Math.PI * 1.04 * clamp(k));
  c.stroke();
  c.restore();
}

/** Paint the first `k` of a path, as if a pen were drawing it. `length` is the path's length or more. */
export function drawn(c: Pen, path: Path2D | string, length: number, k: number, ink: string, width = 2.4) {
  if (k <= 0) return;
  c.save();
  c.lineCap = c.lineJoin = "round";
  if (k < 1) c.setLineDash([length * k, length * 2]);
  line(c, path, ink, width);
  c.restore();
}

/** A sheet of paper, or of paper washed with a colour, filling the frame. Cached by name. */
export function ground(name: "paper" | "water" | "deep" | "night" | "earth" = "paper") {
  return cached(`ground-${name}`, () => plate(W, H, c => {
    const inks = { paper: C.paper, water: "#dfeef2", deep: "#b9d5de", night: "#22343b", earth: "#efe4cd" };
    const stain = { paper: "#ead9b8", water: C.membrane, deep: C.membrane, night: "#0f1c22", earth: C.energy }[name];
    c.fillStyle = inks[name];
    c.fillRect(0, 0, W, H);
    const rand = brushRandom(7 + name.length);
    const strength = name === "night" ? .3 : .035;
    for (let i = 0; i < 9; i++) bloom(c, W * rand(), H * rand(), 170 + 190 * rand(), 90 + 120 * rand(), stain, strength, 11 + i);
    const all = new Path2D();
    all.rect(0, 0, W, H);
    grain(c, all, name === "paper" ? .05 : .2);
  }));
}

const shelves = new Map<string, Map<string, HTMLCanvasElement>>();
let shelf = "";
/** Give each shot its own shelf of plates, so that two shots can use one name for different things. */
export function shelve(shot: string) {
  shelf = shot;
}
/** A shot that has left the screen takes its plates with it. */
export const discard = (shot: string) => shelves.delete(shot);

/** Paint once and keep it. Rich washes and grain are far too slow to paint again every frame. */
export function cached(key: string, paint: () => HTMLCanvasElement) {
  const on = key.startsWith("ground-") ? "" : shelf;
  let plates = shelves.get(on);
  if (!plates) shelves.set(on, plates = new Map());
  let p = plates.get(key);
  if (!p) plates.set(key, p = paint());
  return p;
}

/**
 * A simulation that any browser can join at any second. `state` starts the run and
 * `advance` moves it one step; it must draw its luck only from the `random` it is
 * given. Ask for a second and get the state after `rate` steps for each second
 * since `begin`, with `part`, how far it is towards the next step.
 */
export function simulation<S>(begin: number, rate: number, seed: number, state: (random: () => number) => S, advance: (s: S, step: number, random: () => number) => void) {
  let s: S, random: () => number, done = Infinity;
  return (t: number) => {
    const exact = Math.max(0, (t - begin) * rate), want = Math.floor(exact);
    if (want < done) {
      random = brushRandom(seed);
      for (let i = 0; i < 9; i++) random();
      s = state(random);
      done = 0;
    }
    while (done < want) advance(s!, done++, random);
    return { s: s!, step: want, part: exact - want };
  };
}

/** Counts up through large numbers at an even pace in tenfold steps. */
export const tenfold = (from: number, to: number, k: number) => from * (to / from) ** clamp(k);

export { C, mix, wash };
