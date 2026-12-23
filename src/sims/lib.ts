// Shared building blocks for the interactive figures: a crisp canvas that
// follows its container's width, an animation loop that sleeps while the
// figure is off screen, small controls, a line chart, and random numbers.

import { seeded } from "./random";
import { lang, tr } from "../i18n";

/** Below this width (CSS pixels, roughly a phone held upright) figures switch to a taller shape. */
export const NARROW = 520;

/** Canvas pixels per CSS pixel, at most. A film page asks for more than a reader's screen can use. */
export const density = () => Number(document.documentElement.dataset.density) || 2;

export interface Stage {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  /** Drawing width in CSS pixels. */
  w: number;
  /** Drawing height in CSS pixels. */
  h: number;
}

/**
 * A canvas whose height is `aspect` times its width (capped at `maxH`),
 * redrawn sharp on high-density screens. `onResize` runs after every later size
 * change (not the first), so callers draw once themselves after setting up.
 * `narrowAspect`, when given, replaces `aspect` on narrow screens.
 */
export function stage(parent: HTMLElement, aspect: number, maxH = 520, onResize?: () => void, narrowAspect?: number): Stage {
  const canvas = document.createElement("canvas");
  canvas.className = "sim-canvas";
  // Screen readers get the figure's caption as the picture's description.
  canvas.setAttribute("role", "img");
  const caption = parent.closest("figure")?.querySelector("figcaption")?.textContent?.trim();
  if (caption) canvas.setAttribute("aria-label", caption);
  parent.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const s: Stage = { canvas, ctx, w: 0, h: 0 };
  let first = true;
  const fit = () => {
    const w = Math.max(240, parent.clientWidth);
    const narrow = narrowAspect !== undefined && w < NARROW;
    const h = narrow ? Math.round(w * narrowAspect) : Math.min(maxH, Math.round(w * aspect));
    if (w === s.w && h === s.h) return;
    // Sharp on high-density screens, but capped: a 3× phone canvas costs more than it shows.
    const dpr = Math.min(density(), window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.w = w;
    s.h = h;
    if (!first) onResize?.();
    first = false;
  };
  fit();
  new ResizeObserver(fit).observe(parent);
  return s;
}

/** Convert a tap or drag on a fitted picture back to its drawing coordinates. */
export function stagePoint(s: Stage, event: MouseEvent): [number, number] {
  const r = s.canvas.getBoundingClientRect();
  return [(event.clientX - r.left) * s.w / r.width, (event.clientY - r.top) * s.h / r.height];
}

/**
 * Calls `frame(dt)` every animation frame while `el` is on screen and the tab is
 * showing; dt is in seconds, capped at 0.05.
 */
export function animate(el: HTMLElement, frame: (dt: number) => void): void {
  let inView = false;
  let visible = false;
  let raf = 0;
  let last = 0;
  const tick = (t: number) => {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
    last = t;
    if (!import.meta.env.LECTURES || !el.closest("[data-lecture-step]")) frame(dt);
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  const update = () => {
    visible = inView && !document.hidden;
    if (visible && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  new IntersectionObserver((entries) => {
    inView = entries.some((e) => e.isIntersecting);
    update();
  }).observe(el);
  document.addEventListener("visibilitychange", update);
}

/**
 * Font stack for canvas text (CSS variables do not reach canvas by themselves): the
 * page's `--figure-font` when it defines one, read once at start-up.
 */
export const FONT =
  getComputedStyle(document.documentElement).getPropertyValue("--figure-font").trim() ||
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif';

/** A CSS variable from `:root`; colours come back as "#rrggbb" whatever form the stylesheet uses. */
export function css(name: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return hex6(v) ?? v;
}

/**
 * Colours with one meaning across the whole course (docs/VISUAL-STYLE.md). Each one
 * follows a CSS variable on `:root`, read once on first use and then kept, so drawing
 * code can use them every frame, and a change of page palette in styles.css reaches
 * every figure. The second value is used when the variable isn't defined.
 */
const MEANING = {
  /** Protons (H⁺) in every membrane and energy figure. */
  proton: ["--proton", "#d16026"],
  /** The selfish or rogue type in selection figures; best not beside protons. */
  selfish: ["--selfish", "#ad392c"],
  /** Cooperators, healthy or normal cells. */
  ok: ["--green", "#3d8b5a"],
  /** Membranes, electrons, water-loving heads. */
  membrane: ["--membrane", "#2f6db5"],
  electron: ["--blue", "#2f6db5"],
  /** ATP, sugar and other energy. */
  energy: ["--gold", "#d9a520"],
  /** Oil and water-shy tails share the gold of the oil-and-water model. */
  oil: ["--gold", "#d9a520"],
  /** Proteins and molecular machines. */
  machine: ["--machine", "#6b7f95"],
  /** Two fluorescent reporters read side by side (cyan and yellow, like CFP and YFP). */
  reporterA: ["--reporter-a", "#2496ad"],
  reporterB: ["--reporter-b", "#c9b51e"],
  water: ["--water", "#eef5f8"],
  dead: ["--dead", "#b9b4ad"],
  ink: ["--ink", "#1f2328"],
  inkSoft: ["--ink-soft", "#3b4048"],
  muted: ["--muted", "#7a7f87"],
  line: ["--line", "#e4ded1"],
  paper: ["--paper", "#faf7f0"],
  card: ["--card", "#ffffff"],
} as const;

export const C = {} as { readonly [K in keyof typeof MEANING]: string };
for (const [key, [name, fallback]] of Object.entries(MEANING)) {
  let value = "";
  Object.defineProperty(C, key, { enumerable: true, get: () => (value ||= hex6(css(name)) ?? fallback) });
}

let probe: CanvasRenderingContext2D | null = null;
/**
 * Any CSS colour as "#rrggbb", or null when it isn't an opaque colour. Builds and
 * minifiers shorten colours (#ffffff to #fff) and pages may use rgb() or names, but
 * code that mixes colours or appends an alpha byte needs the six-digit form.
 */
function hex6(colour: string): string | null {
  if (!colour) return null;
  probe ??= document.createElement("canvas").getContext("2d");
  if (!probe) return null;
  probe.fillStyle = "#000001";
  probe.fillStyle = colour;
  const v = String(probe.fillStyle);
  return /^#[0-9a-f]{6}$/i.test(v) && !(v === "#000001" && colour !== "#000001") ? v : null;
}

/** Eases a 0..1 progress in and out (cubic), for anything that changes state. */
export function easeInOut(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

/** True when the reader asked the system for less motion: no autoplay, no tweening. */
export function reducedMotion(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// ---------- controls ----------

export function row(parent: HTMLElement, cls = "controls"): HTMLDivElement {
  const d = document.createElement("div");
  d.className = cls;
  parent.appendChild(d);
  return d;
}

export function button(parent: HTMLElement, label: string, onClick: () => void, cls = ""): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `btn ${cls}`.trim();
  b.innerHTML = label;
  b.addEventListener("click", onClick);
  parent.appendChild(b);
  return b;
}

/**
 * Marks a step-through's forward button as "start over" (or back to "next").
 * Start over drops the primary look for a quiet dashed one, so a reader pressing
 * quickly through the steps doesn't restart by mistake. Call it wherever the
 * label changes.
 */
export function markRestart(b: HTMLButtonElement, restart: boolean): void {
  b.classList.toggle("btn-restart", restart);
}

/**
 * A play/pause button; returns a function that reads whether it is playing.
 * A figure that starts playing by itself (`startPlaying`, or `set(true)` from its own
 * code) waits until the reader is looking at it (`whenSeen`), showing its first frame
 * and "▶ 播放" until then, so a one-time animation isn't over before the reader
 * arrives. A figure whose motion has no beginning or end, which should already be
 * moving when it first peeks onto the screen, starts playing `"at once"` instead.
 * A press plays at once, and so do the figure's own steps once the reader has
 * touched it.
 */
export function playButton(parent: HTMLElement, startPlaying: boolean | "at once" = false, onChange?: (playing: boolean) => void) {
  // Readers who asked for less motion start every figure paused.
  const still = reducedMotion();
  const figure = parent.closest<HTMLElement>(".sim") ?? parent;
  let seen = startPlaying === "at once";
  let waiting = !!startPlaying && !still;
  let playing = false;
  const b = button(parent, "", () => show(!playing), "btn-play");
  const show = (p: boolean) => {
    waiting = false;
    playing = p;
    b.innerHTML = p ? tr("❚❚ 暂停", "❚❚ Pause") : tr("▶ 播放", "▶ Play");
    b.classList.toggle("on", p);
    onChange?.(p);
  };
  const set = (p: boolean) => {
    if (p && !seen) {
      waiting = true;
      if (playing) show(false);
      return;
    }
    show(p);
  };
  show(seen && waiting);
  waiting = !seen && !!startPlaying && !still;
  whenSeen(figure, () => {
    seen = true;
    if (waiting) show(true);
  });
  // A reader using the figure is looking at it: their own steps play at once. Capture,
  // so this runs before the control's own click handler.
  const touched = () => (seen = true);
  for (const type of ["pointerdown", "keydown", "click"]) figure.addEventListener(type, touched, { capture: true });
  return { isPlaying: () => playing, set };
}

/**
 * Runs `fn` once, the first time the reader is looking at `el`: most of it is on
 * screen, or it fills most of the window when it is taller than that. For anything
 * that should happen once rather than loop, such as a one-time animation; `playButton`
 * already uses it.
 */
export function whenSeen(el: HTMLElement, fn: () => void): void {
  const obs = new IntersectionObserver(
    (entries) => {
      const e = entries[entries.length - 1];
      if (!e.isIntersecting) return;
      const view = e.rootBounds?.height ?? innerHeight;
      if (e.intersectionRect.height < Math.min(0.75 * e.boundingClientRect.height, 0.6 * view)) return;
      obs.disconnect();
      fn();
    },
    { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
  );
  obs.observe(el);
}

export interface SliderOpts {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  fmt: (v: number) => string;
  onInput: (v: number) => void;
}

export function slider(parent: HTMLElement, o: SliderOpts) {
  const wrap = document.createElement("label");
  wrap.className = "slider";
  const name = document.createElement("span");
  name.className = "slider-label";
  name.innerHTML = o.label;
  const input = document.createElement("input");
  input.type = "range";
  input.min = String(o.min);
  input.max = String(o.max);
  input.step = String(o.step);
  input.value = String(o.value);
  const val = document.createElement("span");
  val.className = "slider-value";
  val.textContent = o.fmt(o.value);
  input.addEventListener("input", () => {
    const v = Number(input.value);
    val.textContent = o.fmt(v);
    o.onInput(v);
  });
  wrap.append(name, input, val);
  parent.appendChild(wrap);
  return {
    input,
    set(v: number) {
      input.value = String(v);
      val.textContent = o.fmt(v);
      o.onInput(v);
    },
  };
}

/** A row of mutually exclusive choices. */
export function segmented<T>(parent: HTMLElement, label: string, options: { label: string; value: T }[], value: T, onChange: (v: T) => void) {
  const wrap = row(parent, label ? "choice-field" : "segmented");
  // A long group label can move above the choices without breaking their shared border.
  let choices = wrap;
  if (label) {
    const l = document.createElement("span");
    l.className = "slider-label";
    l.innerHTML = label;
    wrap.appendChild(l);
    choices = row(wrap, "segmented");
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", l.textContent!);
  }
  const btns = options.map((o) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<span>${o.label}</span>`;
    b.addEventListener("click", () => set(o.value));
    choices.appendChild(b);
    return b;
  });
  const select = (v: T) => {
    options.forEach((o, i) => {
      const selected = o.value === v;
      btns[i].classList.toggle("on", selected);
      btns[i].setAttribute("aria-pressed", String(selected));
    });
  };
  const set = (v: T) => {
    select(v);
    onChange(v);
  };
  select(value);
  return { set, buttons: btns, element: wrap };
}

/**
 * Whether the reader has answered or skipped the bet with this id. A figure
 * placed before a bet uses it to hold back the part that would give the answer
 * away. Kept current by an observer, so it is cheap to call every frame; a bet
 * not on the page counts as answered. `onAnswer` runs when the bet is answered
 * while the figure is up, so a paused figure can redraw the part it held back.
 */
export function betAnswered(id: string, onAnswer?: () => void): () => boolean {
  const bet = document.querySelector<HTMLElement>(`.bet[data-bet="${id}"]`);
  let answered = !bet || bet.classList.contains("revealed");
  if (!answered) {
    new MutationObserver((_, watch) => {
      if (!bet!.classList.contains("revealed")) return;
      answered = true;
      watch.disconnect();
      onAnswer?.();
    }).observe(bet!, { attributes: true, attributeFilter: ["class"] });
  }
  return () => answered;
}

/**
 * A line of text under the figure (above it on phones) saying what to notice now.
 * On phones it only grows, never shrinks, so a shorter sentence doesn't make the
 * picture and buttons below it jump.
 */
export function readout(parent: HTMLElement, cls = "readout"): HTMLDivElement {
  const d = document.createElement("div");
  d.className = cls;
  parent.appendChild(d);
  let width = 0;
  let tallest = 0;
  new ResizeObserver(() => {
    if (innerWidth >= NARROW) return void (d.style.minHeight = "");
    if (d.clientWidth !== width) {
      width = d.clientWidth;
      tallest = 0;
      d.style.minHeight = "";
    }
    tallest = Math.max(tallest, d.offsetHeight);
    d.style.minHeight = `${tallest}px`;
  }).observe(d);
  return d;
}

// ---------- drawing ----------

/** At final display size, in CSS pixels. Hairlines are decoration only. */
export const PEN = {
  hairline: 0.65, hatchGap: 3.2, contour: 1.5, emphasis: 2.5, membrane: 4,
  /** Opacity for a pale ground and for the denser wash inside a silhouette. */
  ground: 0.1, tint: 0.27,
} as const;

/** Transparent pigment. Accepts both a palette token and an opaque mix(). */
export function wash(ink: string, opacity: number): string {
  const hex = ink.startsWith("#") && ink.length === 7 ? ink : hex6(ink)!;
  return hex + Math.round(opacity * 255).toString(16).padStart(2, "0");
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Series {
  data: ArrayLike<number>;
  color: string;
  width?: number;
  alpha?: number;
}

/**
 * A minimal line chart: series over x = 0..xmax (index scaled), y = ymin..ymax,
 * with optional horizontal grid values and axis captions.
 */
export function lineChart(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  series: Series[],
  o: { xmax: number; ymin: number; ymax: number; yTicks?: number[]; yFmt?: (v: number) => string; xLabel?: string; yLabel?: string },
): void {
  const ink = C.inkSoft;
  ctx.save();
  ctx.font = `11px ${FONT}`;
  ctx.fillStyle = ink;
  ctx.strokeStyle = C.line;
  ctx.lineWidth = PEN.hairline;
  for (const t of o.yTicks ?? []) {
    const y = r.y + r.h - ((t - o.ymin) / (o.ymax - o.ymin)) * r.h;
    ctx.beginPath();
    ctx.moveTo(r.x, y);
    ctx.lineTo(r.x + r.w, y);
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(o.yFmt ? o.yFmt(t) : String(t), r.x - 4, y);
  }
  ctx.strokeStyle = C.inkSoft;
  ctx.lineWidth = 1.1;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(r.x, r.y);
  ctx.lineTo(r.x, r.y + r.h);
  ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.stroke();
  if (o.xLabel) {
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(o.xLabel, r.x + r.w, r.y + r.h + 4);
  }
  if (o.yLabel) {
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(o.yLabel, r.x + 4, r.y - 2);
  }
  for (const s of series) {
    const n = s.data.length;
    if (n < 2) continue;
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = s.alpha ?? 1;
    ctx.lineWidth = s.width ?? 2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = r.x + (i / o.xmax) * r.w;
      const v = Math.max(o.ymin, Math.min(o.ymax, s.data[i]));
      const y = r.y + r.h - ((v - o.ymin) / (o.ymax - o.ymin)) * r.h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

// ---------- shared drawing pieces (docs/VISUAL-STYLE.md) ----------

export interface LabelOpts {
  size?: number;
  weight?: 400 | 600 | 700;
  color?: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  /** Draw a paper-coloured halo behind the text so it stays readable over lines and dots. */
  halo?: string | false;
}

/** A text label in the course's type: 12 px ink by default, with a halo over busy drawings. */
export function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, o: LabelOpts = {}): number {
  ctx.save();
  ctx.font = `${o.weight ?? 400} ${o.size ?? 12}px ${FONT}`;
  // CJK fonts can give a curly apostrophe an entire character cell. Keep
  // the surrounding label metrics and use the narrow glyph for English.
  if (lang() === "en" && text.includes("’")) text = text.replace(/’/g, "'");
  ctx.textAlign = o.align ?? "left";
  ctx.textBaseline = o.baseline ?? "middle";
  if (o.halo !== false) {
    ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = o.halo ?? C.paper;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = o.color ?? C.ink;
  ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}

/** A 1.5 px arrow from (x1, y1) to (x2, y2) with a small open head. */
export function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string = C.inkSoft, width: number = PEN.contour): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = 4 + width * 2;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.moveTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
  ctx.stroke();
  ctx.restore();
}

export interface LegendItem {
  color: string;
  label: string;
  /** How the swatch is drawn: a dot (default), a short line, or a small square. */
  shape?: "dot" | "line" | "square";
  /** The same printed mark as the specimen, when its centre carries meaning. */
  stamp?: HTMLCanvasElement;
}

/**
 * A one-line legend that wraps to more lines when it runs out of width. Draws from
 * (x, y) (the middle of the first line) and returns the total height used, so the
 * figure can place its drawing below it.
 */
export function legend(ctx: CanvasRenderingContext2D, items: LegendItem[], x: number, y: number, maxW: number, size = 12): number {
  ctx.save();
  ctx.font = `${size}px ${FONT}`;
  const lineH = size + 8;
  let cx = x;
  let cy = y;
  for (const it of items) {
    const w = 14 + ctx.measureText(it.label).width + 16;
    if (cx > x && cx + w - 16 > x + maxW) {
      cx = x;
      cy += lineH;
    }
    ctx.fillStyle = it.color;
    ctx.strokeStyle = it.color;
    if (it.stamp) ctx.drawImage(it.stamp, cx - 1, cy - 6, 12, 12);
    else if (it.shape === "line") {
      ctx.lineWidth = PEN.emphasis;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 10, cy);
      ctx.stroke();
    } else if (it.shape === "square") ctx.fillRect(cx + 1, cy - 4, 8, 8);
    else {
      ctx.beginPath();
      ctx.arc(cx + 5, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = C.inkSoft;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(it.label, cx + 14, cy);
    cx += w;
  }
  ctx.restore();
  return cy - y + lineH;
}

/** "Step 3 of 5" in the reader's language, for a step-through's readout. */
export function stepText(i: number, n: number): string {
  return tr(`第 ${i} 步，共 ${n} 步`, `Step ${i} of ${n}`);
}

/** A row of n small dots with the current step filled, centred on (x, y). */
export function stepDots(ctx: CanvasRenderingContext2D, i: number, n: number, x: number, y: number, color: string = C.inkSoft): void {
  const gap = 12;
  const x0 = x - ((n - 1) * gap) / 2;
  ctx.save();
  for (let k = 0; k < n; k++) {
    ctx.beginPath();
    ctx.arc(x0 + k * gap, y, k === i - 1 ? 4 : 3, 0, Math.PI * 2);
    if (k < i) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Mixes two colours (any CSS form, read as #rrggbb); t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt((hex6(a) ?? a).slice(1), 16);
  const pb = parseInt((hex6(b) ?? b).slice(1), 16);
  const ch = (s: number) => Math.round((((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// ---------- random numbers ----------

export function randn(random = Math.random): number {
  let u = 0;
  while (u === 0) u = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

/** Binomial(n, p): exact for small n·p·(1-p), normal approximation otherwise. */
export function binomial(n: number, p: number, random = Math.random): number {
  if (p <= 0) return 0;
  if (p >= 1) return n;
  const v = n * p * (1 - p);
  if (v > 25) return Math.max(0, Math.min(n, Math.round(n * p + Math.sqrt(v) * randn(random))));
  let k = 0;
  for (let i = 0; i < n; i++) if (random() < p) k++;
  return k;
}

// ---------- formatting ----------

/** A duration in seconds in plain words, e.g. 「3 分钟」 or "3 minutes". */
export function fmtDuration(s: number): string {
  if (lang() === "en") return fmtDurationEn(s);
  const units: [number, string][] = [
    [3.156e7 * 1e4, "万年"],
    [3.156e7, "年"],
    [86400, "天"],
    [3600, "小时"],
    [60, "分钟"],
    [1, "秒"],
    [1e-3, "毫秒"],
    [1e-6, "微秒"],
    [1e-9, "纳秒"],
  ];
  for (const [u, name] of units) {
    if (s >= u) return `${round2(s / u)} ${name}`;
  }
  return `${round2(s / 1e-12)} 皮秒`;
}

function fmtDurationEn(s: number): string {
  const units: [number, string][] = [
    [3.156e7, "year"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
    [1, "second"],
  ];
  for (const [u, name] of units) {
    if (s < u) continue;
    const v = s / u;
    const n = v >= 1000 ? Number(v.toPrecision(2)).toLocaleString("en") : round2(v);
    return `${n} ${name}${n === "1" ? "" : "s"}`;
  }
  const small: [number, string][] = [
    [1e-3, "ms"],
    [1e-6, "µs"],
    [1e-9, "ns"],
  ];
  for (const [u, name] of small) if (s >= u) return `${round2(s / u)} ${name}`;
  return `${round2(s / 1e-12)} ps`;
}

/** A length in metres, in the unit that reads best (nm up to m). */
export function fmtLength(m: number): string {
  const [metre, cm, mm, um, nm] = lang() === "zh" ? ["米", "厘米", "毫米", "微米", "纳米"] : ["m", "cm", "mm", "µm", "nm"];
  if (m >= 1) return `${round2(m)} ${metre}`;
  if (m >= 0.01) return `${round2(m * 100)} ${cm}`;
  if (m >= 1e-3) return `${round2(m * 1e3)} ${mm}`;
  if (m >= 1e-6) return `${round2(m * 1e6)} ${um}`;
  return `${round2(m * 1e9)} ${nm}`;
}

function round2(x: number): string {
  if (x >= 100) return String(Math.round(x));
  if (x >= 10) return x.toFixed(0);
  return x.toFixed(1).replace(/\.0$/, "");
}

/** The recording owns the model clock during a demonstration. A delayed
 * mount or a backward seek replays the same draws from the start. A reader
 * exploring on their own uses the ordinary controls and simulation clock. */
export function guide(el: HTMLElement, show: (step: number, tick: number, previous: number, random: () => number) => void, seeds: number[] = []) {
  if (!import.meta.env.LECTURES) return;
  let step = -1, tick = -1;
  let random: () => number;
  const sync = () => {
    if (el.dataset.lectureStep === undefined) {
      step = -1;
      return;
    }
    const next = Number(el.dataset.lectureStep);
    const at = Number(el.dataset.lectureTick);
    if (next !== step || at < tick) {
      random = seeded(seeds[next] ?? 1709 + next);
      tick = -1;
    }
    step = next;
    if (at !== tick) show(step, at, tick, random);
    tick = at;
  };
  el.addEventListener("lecture-step", sync);
  sync();
}
