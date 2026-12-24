// What every thumbnail shares: the huge words, the dark that things come out of, and the paper's tooth.
import { bloom, grain, type Pen } from "../sims/illustration";
import { C, H, W, ground, mix, wash } from "./kit";

export type Tongue = "zh" | "en";

export const night = mix(mix(C.ink, C.membrane, .16), "#000000", .42);
export const flame = mix(mix(C.selfish, "#ff4a1c", .72), C.paper, .06);
export const sun = mix(mix(C.energy, "#ffc21f", .6), C.paper, .1);

/** What the canvas shows of the drawing. YouTube's covers are 960 × 540; Bilibili's `tall` ones, 960 × 720, see 90 more above and below. */
export const view = { tall: false, top: 0, height: H };
export function tallView() {
  view.tall = true;
  view.top = -90;
  view.height = 720;
}

// ---------- words ----------

/** A line of the question: its words, their size, and which letters (from, and how many) stand out in what ink. An aside follows in small type. */
export type Row = [text: string, size: number, from?: number, ink?: string, count?: number, aside?: string];

/** Paper-white words stacked down the left side, each with a dark edge that holds it off the picture. */
export function words(c: Pen, x: number, rows: Row[]) {
  const face = getComputedStyle(document.documentElement).getPropertyValue("--serif");
  const tall = (size: number) => size + 7;
  let y = (H - rows.reduce((s, r) => s + tall(r[1]), 0)) / 2;
  c.save();
  c.lineJoin = "round";
  c.textBaseline = "alphabetic";
  const placed = rows.map(([text, size, from = 99, ink = C.paper, count = 99, aside = ""]) => {
    y += tall(size);
    return { text, size, from, ink, count, aside, base: y - size * .14 };
  });
  for (const pass of ["edge", "ink"] as const) for (const r of placed) {
    c.font = `900 ${r.size}px ${face}`;
    if (pass === "edge") {
      c.strokeStyle = night;
      c.lineWidth = r.size * .28;
      c.strokeText(r.text, x, r.base);
      const end = x + c.measureText(r.text).width + 18;
      c.font = `900 42px ${face}`;
      c.strokeText(r.aside, end, r.base);
      continue;
    }
    let at = x;
    [...r.text].forEach((letter, i) => {
      const ink = i >= r.from && i < r.from + r.count ? r.ink : C.paper;
      c.fillStyle = c.strokeStyle = ink;
      c.lineWidth = r.size * .018;
      c.fillText(letter, at, r.base);
      c.strokeText(letter, at, r.base);
      at += c.measureText(letter).width;
    });
    c.font = `900 42px ${face}`;
    c.fillStyle = C.paper;
    c.fillText(r.aside, at + 18, r.base);
  }
  c.restore();
}

/** Quiet words, set like a film poster's: no dark outline, only a soft shadow of `shade` where the picture behind them needs it. (x, y) is the first baseline. */
export function title(c: Pen, x: number, y: number, rows: Row[], { weight = 700, align = "left" as CanvasTextAlign, shade = "#050a12", lead = 1.22 } = {}) {
  const face = getComputedStyle(document.documentElement).getPropertyValue("--serif"), density = c.getTransform().a;
  c.save();
  for (const pass of ["shade", "ink"] as const) {
    let base = y;
    rows.forEach(([text, size, from = 99, ink = C.paper, count = 99], n) => {
      if (n) base += size * lead;
      c.font = `${weight} ${size}px ${face}`;
      let at = x - (align === "center" ? .5 : align === "right" ? 1 : 0) * c.measureText(text).width;
      c.filter = pass === "shade" ? `blur(${.12 * size * density}px)` : "none";
      [...text].forEach((letter, i) => {
        c.fillStyle = pass === "shade" ? wash(shade, .75) : i >= from && i < from + count ? ink : C.paper;
        c.fillText(letter, at, base);
        at += c.measureText(letter).width;
      });
    });
  }
  c.restore();
}

// ---------- the dark they come out of ----------

const whole = () => { const p = new Path2D(); p.rect(0, view.top, W, view.height); return p; };

/** Night water, or a dark room: `glow` is the colour that gathers round (x, y). */
export function dark(c: Pen, glow: string, x: number, y: number) {
  const wide = view.height * W / H;
  c.drawImage(ground("night"), (W - wide) / 2, view.top, wide, view.height);
  c.fillStyle = wash(night, .72);
  c.fillRect(0, view.top, W, view.height);
  for (let i = 0; i < 6; i++) bloom(c, x, y, 420 - 40 * i, 330 - 30 * i, glow, .09, 11 + i);
  grain(c, whole(), .1);
}

/** The tooth of the paper, only where this plate has been painted. */
export function tooth(c: Pen, strength: number) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  grain(c, whole(), strength);
  c.restore();
}

/** Paint out of focus. Only for things no edge of which has to be followed. */
export function soft(c: Pen, by: number, paint: () => void) {
  c.save();
  c.filter = `blur(${by * c.getTransform().a}px)`;
  paint();
  c.restore();
}

/** Darkness coming in from the left, under the words. */
export function shadow(c: Pen, from: number, to: number, strength: number) {
  const g = c.createLinearGradient(from, 0, to, 0);
  g.addColorStop(0, wash(night, strength));
  g.addColorStop(1, wash(night, 0));
  c.fillStyle = g;
  c.fillRect(0, view.top, W, view.height);
}
