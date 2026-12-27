// The painted plates. Every browser waits for them once, before its first frame.
import type { Pen } from "../../sims/illustration";
import { H, W, cached, clamp, ease, lerp } from "../kit";
import { full, light, load, view } from "../painted";
import afterUrl from "../../plates/origami/after.webp";
import airwayUrl from "../../plates/origami/airway.webp";
import beforeUrl from "../../plates/origami/before.webp";
import bentUrl from "../../plates/origami/bent.webp";
import bentinUrl from "../../plates/origami/bentin.webp";
import bookUrl from "../../plates/origami/book.webp";
import brainUrl from "../../plates/origami/brain.webp";
import brainDarkUrl from "../../plates/origami/brain-dark.webp";
import breathUrl from "../../plates/origami/breath.webp";
import browUrl from "../../plates/origami/brow.webp";
import coughUrl from "../../plates/origami/cough.webp";
import cowUrl from "../../plates/origami/cow.webp";
import doorUrl from "../../plates/origami/door.webp";
import eyeUrl from "../../plates/origami/eye.webp";
import eyeShutUrl from "../../plates/origami/eye-shut.webp";
import hooksUrl from "../../plates/origami/hooks.webp";
import inhaleUrl from "../../plates/origami/inhale.webp";
import lakeUrl from "../../plates/origami/lake.webp";
import leavingUrl from "../../plates/origami/leaving.webp";
import moleculeUrl from "../../plates/origami/molecule.webp";
import morningUrl from "../../plates/origami/morning.webp";
import museumUrl from "../../plates/origami/museum.webp";
import ribbonsUrl from "../../plates/origami/ribbons.webp";
import risingUrl from "../../plates/origami/rising.webp";
import sheepUrl from "../../plates/origami/sheep.webp";
import stuckUrl from "../../plates/origami/stuck.webp";
import tabletUrl from "../../plates/origami/tablet.webp";
import wallUrl from "../../plates/origami/wall.webp";

export const [
  after, airway, before, bent, bentin, book, brain, extinct, breath, brow, cough, cow, door, eye, asleep, hooks, inhale, lake, leaving, molecule, morning, museum, ribbons, rising, sheep, stuck, tablet, wall,
] = await Promise.all([
  afterUrl, airwayUrl, beforeUrl, bentUrl, bentinUrl, bookUrl, brainUrl, brainDarkUrl, breathUrl, browUrl, coughUrl, cowUrl, doorUrl, eyeUrl, eyeShutUrl,
  hooksUrl, inhaleUrl, lakeUrl, leavingUrl, moleculeUrl, morningUrl, museumUrl, ribbonsUrl, risingUrl, sheepUrl, stuckUrl, tabletUrl, wallUrl,
].map(load));
export { full, light, pose, shade, view } from "../painted";

/** Lets `under` show through `over` in growing patches, each around one of `seeds` from its own time (0 to 1 of `k`). */
export function eaten(c: Pen, over: HTMLImageElement, under: HTMLImageElement, seeds: [x: number, y: number, from: number][], k: number) {
  full(c, over);
  if (k <= 0) return;
  if (k >= 1) return full(c, under);
  const sheet = cached("eaten", () => Object.assign(document.createElement("canvas"), { width: 1280, height: 720 }));
  const p = sheet.getContext("2d")!;
  p.setTransform(1280 / W, 0, 0, 720 / H, 0, 0);
  p.clearRect(0, 0, W, H);
  for (const [x, y, from] of seeds) {
    const r = 820 * ease(k, from, 1 - from) ** 1.6;
    if (r < 1) continue;
    const g = p.createRadialGradient(x, y, 0, x, y, r);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${1 - ease(i / 8, .5, .5)})`);
    p.fillStyle = g;
    p.fillRect(0, 0, W, H);
  }
  p.globalCompositeOperation = "source-in";
  p.drawImage(under, 0, 0, W, H);
  p.globalCompositeOperation = "source-over";
  c.drawImage(sheet, 0, 0, W, H);
}
/** The cow in the fog, `drift` from 0 to 1 along a slow walk towards it. Its breath hangs in the cold. */
export function pasture(c: Pen, t: number, drift: number) {
  view(c, lerp(480, 520, drift), lerp(270, 286, drift), 1.03 + .16 * drift, () => {
    full(c, cow);
    for (let i = 0; i < 3; i++) {
      const u = (t / 4.2 + i * .09) % 1, k = clamp(u / .55);
      if (k < 1) light(c, 476 - (20 + 9 * i) * k ** .6, 318 + 5 * k, 5 + (20 + 7 * i) * k, .4 * (1 - k) * clamp(k * 9), "#b9cdd4");
    }
  });
}
