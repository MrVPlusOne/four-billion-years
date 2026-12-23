// The upright frame of a Short: 540 × 960 units, photographed at two or more pixels to the unit.
import { bloom, brushRandom, grain, plate, type Pen } from "../../sims/illustration";
import { C, cached, wash } from "../kit";

export const TW = 540, TH = 960;
/** What YouTube's own buttons and title leave free: keep words and the subject's key part inside. */
export const SAFE = { left: 32, right: 460, top: 90, bottom: 730 };

/** A sheet of washed paper filling the upright frame. Cached by name. */
export function tallGround(name: "paper" | "water" | "deep" | "night" = "paper") {
  return cached(`tall-${name}`, () => plate(TW, TH, c => {
    const ink = { paper: C.paper, water: "#dfeef2", deep: "#b9d5de", night: "#16262d" }[name];
    const stain = { paper: "#ead9b8", water: C.membrane, deep: C.membrane, night: "#0a1418" }[name];
    c.fillStyle = ink;
    c.fillRect(0, 0, TW, TH);
    const rand = brushRandom(7 + name.length);
    for (let i = 0; i < 9; i++) bloom(c, TW * rand(), TH * rand(), 130 + 150 * rand(), 170 + 190 * rand(), stain, name === "night" ? .3 : .035, 11 + i);
    const all = new Path2D();
    all.rect(0, 0, TW, TH);
    grain(c, all, name === "paper" ? .05 : .2);
  }));
}

/** Large words in the course's book face (or its plain one), one string to a line, with an edge that holds them off the picture. */
export function tallWords(c: Pen, lines: string[], y: number, o: { size?: number; ink?: string; edge?: string; x?: number; align?: CanvasTextAlign; leading?: number; plain?: boolean } = {}) {
  const face = getComputedStyle(document.documentElement).getPropertyValue(o.plain ? "--sans" : "--serif");
  const size = o.size ?? 46;
  c.save();
  c.font = `700 ${size}px ${face}`;
  c.textAlign = o.align ?? "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  c.lineWidth = size * .26;
  c.strokeStyle = o.edge ?? wash(C.paper, .9);
  c.fillStyle = o.ink ?? C.ink;
  lines.forEach((s, i) => {
    const at = y + i * size * (o.leading ?? 1.16);
    c.strokeText(s, o.x ?? TW / 2, at);
    c.fillText(s, o.x ?? TW / 2, at);
  });
  c.restore();
}
