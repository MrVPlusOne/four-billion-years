// The marks that recur at several scales in molecules.ts. Only the still parts
// go on sheets. A twist, a bend and the spacing of the letters belong to the shot.
import { plate } from "../sims/illustration";
import { C, cached, clamp, faded, mix, wash } from "./kit";
import {
  TURN, bloom, dot, fill, flesh, keyline, line, mirrored, nib, placed, sheet, slate, tooth, unit,
  word, type Box, type Pen,
} from "./membrane-art";

export type Point = readonly [number, number];
export interface Mark {
  missing?: number;
  covered?: number;
  highlight?: number;
}

// A single round tooth or a double angular one. Reflecting the *edge* gives
// the matching socket. The type and the light stay right side up on both rows.
const round = "H22C16 55 21 32 0 32S-16 55-22 55";
const edges: Record<string, string> = {
  A: "H22C16 55 21 78 0 78S-16 55-22 55", T: round, U: round,
  G: "H33L21 76Q18 80 16 76L5 55H-5L-16 76Q-18 80-21 76L-33 55",
  C: "H33L21 34Q18 30 16 34L5 55H-5L-16 34Q-18 30-21 34L-33 55",
};
// The four pigments of the first film's RNA links. T takes the place of U.
const tabs: Record<string, string> = {
  A: C.ok, T: C.energy, U: C.energy, G: C.membrane, C: mix(C.paper, C.energy, .12),
};
const ticks = Object.fromEntries(Object.entries(tabs).map(([base, ink]) => [base, mix(ink, C.paper, .19)]));
const tabRim = mix(C.ink, C.paper, .12);

function block(p: Pen, pen: (width: number) => number, base: string, side: number) {
  const edge = edges[base];
  const body = new Path2D();
  body.addPath(new Path2D(`M-43 45V-39Q-42-53-29-53H30Q43-53 43-38V46Q43 55 35 55${edge}H-35Q-43 55-43 45Z`),
    new DOMMatrix().scale(1, side));
  const ink = tabs[base], rim = mix(ink, C.ink, .68);
  fill(p, body, mix(ink, C.paper, .52));
  p.save();
  p.clip(body);
  bloom(p, 14, 35, 55, 46, ink, .38, 44);
  bloom(p, -15, -24, 34, 22, C.paper, .48, 16);
  tooth(p, body, .4, 1.1);
  line(p, body, wash(ink, .6), 11);
  line(p, `M-34 ${-43 * side}h68`, rim, pen(.65));
  p.restore();
  line(p, body, rim, Math.min(7, pen(1.25)));
}

/** Centre of a type block. Positive face points down. Negative reverses only the outline. */
export function tab(c: Pen, x: number, y: number, pitch: number, base: string, face: number, mark: Mark = {}, width = 1) {
  if (!tabs[base] || Math.abs(face) < .015 || mark.missing === 1) return;
  const seen = pitch / unit(c), side = Math.sign(face), lit = clamp(mark.highlight ?? 0);
  const cover = clamp(mark.covered ?? 0), depth = Math.abs(face);
  c.save();
  c.translate(x, y);
  c.scale(pitch * width / 100, pitch * depth / 100);
  c.globalAlpha *= 1 - clamp(mark.missing ?? 0);
  if (cover < 1) {
    if (seen < 6) {
      c.fillStyle = tabRim;
      c.fillRect(-36, -58, 72, 116);
      c.fillStyle = ticks[base];
      c.fillRect(-32, -56, 64, 112);
    } else {
      sheet(c, `base-${base}-${side}`, [-52, -87, 52, 87], (p, pen) => block(p, pen, base, side));
    }
    if (lit) faded(c, lit, () => {
      const panel = new Path2D();
      panel.roundRect(-40, -37 - side * 8, 80, 74, 10);
      fill(c, panel, C.membrane);
      line(c, panel, tabRim, 3);
    });
    const type = clamp((seen - 9) / 6) * clamp((depth - .43) * 3);
    if (type) faded(c, type, () => {
      c.translate(0, -side * 8);
      c.scale(1, Math.min(1, width * 1.06 / depth));
      word(c, base, 0, 3, 67, lit ? mix(C.ink, C.card, lit) : C.ink);
    });
  }
  if (cover) faded(c, cover, () => sheet(c, `covered-base-${side}`, [-54, -85, 54, 85], (p, pen) => {
    const mask = new Path2D();
    mask.roundRect(-47, -70 + 11 * side, 94, 140, 9);
    fill(p, mask, mix(slate, C.paper, .72));
    tooth(p, mask, .4, .9);
    p.save();
    p.clip(mask);
    for (let i = -120; i <= 120; i += 12) line(p, `M-50 ${i}l100-74`, wash(keyline, .5), pen(.8));
    p.restore();
    line(p, mask, keyline, Math.min(6, pen(1.6)));
  }));
  c.restore();
}

// One paper-gold stock for messenger, guide, folded carrier and ribosomal RNA.
// The little cuts across a paired stem survive even when the type has gone.
const umber = mix(C.energy, C.ink, .69);
const straw = mix(C.energy, C.paper, .64);
const gold = mix(C.energy, C.paper, .21);

/** Print paper texture along a moving line, in its own units. */
export function fibres(c: Pen, d: Path2D, width: number) {
  const tile = cached("molecule-fibres", () => plate(64, 64, p => {
    const square = new Path2D();
    square.rect(0, 0, 64, 64);
    tooth(p, square, .48, .58);
  }));
  const paper = c.createPattern(tile, "repeat")!;
  paper.setTransform(new DOMMatrix().scale(width * 3 / tile.width));
  c.strokeStyle = paper;
  c.lineWidth = width;
  c.stroke(d);
}

export function ribbon(c: Pen, path: string | Path2D, width: number, paired = false) {
  const d = typeof path === "string" ? new Path2D(path) : path;
  c.save();
  c.lineJoin = c.lineCap = "round";
  line(c, d, umber, width + 2 * Math.min(nib(c, 1.3), width * .22));
  line(c, d, gold, width);
  line(c, d, straw, width * .77);
  c.save();
  c.translate(-width * .06, -width * .09);
  line(c, d, wash(C.paper, .58), width * .51);
  c.restore();
  if (width > 6 * unit(c)) fibres(c, d, width);
  if (paired) {
    c.lineCap = "butt";
    c.setLineDash([width * .105, width * .27]);
    line(c, d, wash(umber, .8), width * .64);
  }
  c.restore();
}

// Standard one-letter amino acid codes. Related shapes in a family share a
// face at reading distance. The cuts and the open centre go back to folding-chain.
const faces: Record<string, string> = {
  A: "M0-43C57-45 59 44 1 44C-56 44-58-42 0-43Z",
  V: "M-43-8Q-47-41-20-44Q-6-46 0-29Q10-48 26-42Q52-33 40-3L18 34Q0 55-18 35Z",
  L: "M-41-19Q-40-47-12-44Q9-44 9-20Q48-25 45 8C42 53-31 57-41 15Z",
  I: "M-27-38Q4-53 28-35Q38-24 31-7Q46 19 26 37Q-5 54-30 33Q-42 23-32 6Q-43-26-27-38Z",
  M: "M-48 4C-48-23-24-20-16-35C-4-55 27-40 27-22C63-8 46 42 14 42Q-4 44-16 30Q-46 33-48 4Z",
  F: "M-42-17Q-43-24-36-28L-5-45Q1-48 8-44L38-25Q43-22 43-14L41 20Q41 25 34 29L5 46Q-1 49-9 44L-39 25Q-44 22-43 15Z",
  W: "M-49-14Q-50-30-30-34L-6-45Q12-48 19-29Q42-28 46-10L46 13Q44 30 27 34Q16 49-9 44Q-31 44-30 23Q-51 22-49-14Z",
  S: "M0-40C54-42 55 40 0 41C-50 42-55-39 0-40Z",
  T: "M-35-35Q-5-50 32-35Q53-18 31 6Q26 44 2 45Q-29 45-32 9Q-53-15-35-35Z",
  N: "M-42-13Q-42-41-12-41H12Q41-41 41-13L40 16Q40 42 11 42H-19Q-43 42-42 14Z",
  Q: "M-44-10Q-43-37-20-42Q-8-46 3-34Q37-45 43-13C54 49-24 64-39 21Z",
  Y: "M-45-8Q-45-27-30-34L-14-34Q-1-56 15-36Q46-34 43-4L28 34Q2 50-23 37Z",
  K: "M-40-4Q-41-29-21-36Q4-53 29-33Q40-27 40 3Q37 45 4 47Q-36 46-40-4Z",
  R: "M-30-34Q0-55 32-34Q55-18 40 5Q50 36 12 39Q-10 54-34 32Q-52 19-40 0Q-54-22-30-34Z",
  D: "M-38-13Q-36-36-16-37H17Q38-36 39-12V14Q38 37 17 38H-16Q-38 38-38 12Z",
  E: "M-47-7Q-46-38-16-39Q9-45 33-32Q54-11 43 17Q36 40 0 40Q-48 40-47-7Z",
  G: "M0-33C44-34 43 33 2 33C-42 34-45-32 0-33Z",
  P: "M-45-7Q-46-18-35-25L-7-44Q0-49 10-43L40-20Q47-14 43-2L31 33Q29 40 19 40H-23Q-32 40-35 31Z",
  C: "M-42 4Q-44-29-13-35Q-6-52 12-44Q20-40 21-32C55-15 42 43 5 43Q-40 44-42 4Z",
  H: "M-39-8Q-42-36-12-41Q22-51 37-22Q47 0 29 15Q20 46-12 43Q-45 34-39-8Z",
};
const colors = [C.oil, C.membrane, mix(C.membrane, slate, .24), mix(C.selfish, slate, .22), slate];
export function residue(c: Pen, x: number, y: number, r: number, kind: string) {
  const group = ["AVILMFW", "STNQY", "KR", "DE", "GPCH"].findIndex(s => s.includes(kind));
  const ink = colors[group] ?? slate;
  placed(c, x, y, 2 * r, () => sheet(c, `residue-${kind}`, [-56, -56, 56, 56], (p, pen) => {
    const body = new Path2D(faces[kind] ?? faces.A);
    const edge = mix(ink, C.ink, .65), light = mix(ink, C.paper, .65);
    fill(p, body, mix(ink, C.paper, .21));
    p.save();
    p.clip(body);
    bloom(p, -16, -19, 36, 25, C.paper, .28, 14);
    bloom(p, 18, 26, 39, 29, edge, .46, 21);
    tooth(p, body, .56, .9);
    if (group === 0) {
      for (let i = -78; i < 76; i += 13)
        line(p, `M-52 ${i + 39}q52-29 104-78`, wash(edge, .8), Math.min(3.2, pen(.95)));
    }
    line(p, body, wash(ink, .8), 13);
    if (group === 1) {
      dot(p, 0, 0, 20, edge);
      dot(p, 0, 0, 16, C.paper);
    }
    if (group === 2 || group === 3) {
      const sign = group === 2 ? "M-20 0H20M0-20V20" : "M-20 0H20";
      line(p, sign, edge, 15);
      line(p, sign, C.card, 10);
    }
    if (kind === "P" || kind === "H") {
      const inset = new Path2D();
      inset.addPath(body, new DOMMatrix().scale(.6));
      line(p, inset, light, 5);
    }
    if (kind === "C") dot(p, 2, -22, 10, C.energy);
    p.restore();
    line(p, body, edge, Math.min(8, pen(1.55)));
  }));
}

/** Mirror only the outline of a left-hand lobe, so both sides catch the same light. */
export function lobe(c: Pen, name: string, d: string, box: Box, seed: number, ink = slate, folds = "", side = 1) {
  if (side < 0) box = [-box[2], box[1], -box[0], box[3]];
  const [l, t, r, b] = box;
  sheet(c, `molecule-${name}-${ink}`, [l - 8, t - 8, r + 8, b + 8], (p, pen) => {
    const shape = flesh(p, pen, mirrored(d, side), box, { grit: Math.min(3.7, (r - l) * .065), seed, ink });
    if (!folds) return;
    const cuts = mirrored(folds, side);
    p.save();
    p.clip(shape);
    line(p, cuts, wash(mix(ink, C.ink, .62), .83), pen(1.5));
    p.translate(-.48, -.92);
    line(p, cuts, wash(C.paper, .67), pen(.85));
    p.restore();
  });
}

export function sugarRing(c: Pen, x: number, y: number, size: number, galactose: boolean) {
  placed(c, x, y, size, () => sheet(c, `sugar-ring-${galactose}`, [-56, -60, 56, 54], (p, pen) => {
    const body = new Path2D("M-46 1Q-47-3-44-7L-24-35Q-21-40-16-40H18Q22-40 26-35L46-4Q49 1 45 6L26 34Q23 39 18 39H-18Q-23 39-26 34Z");
    const ink = galactose ? mix(C.energy, C.proton, .26) : C.energy;
    fill(p, body, mix(ink, C.paper, .57));
    p.save();
    p.clip(body);
    bloom(p, 20, 25, 45, 34, ink, .72, 72);
    bloom(p, -19, -22, 26, 19, C.paper, .55, 29);
    tooth(p, body, .53, .6);
    p.restore();
    line(p, body, umber, Math.min(6, pen(1.4)));
    line(p, "M-40 2L-20 31H20L41 1", umber, 7);
    line(p, "M-40 2L-20 31H20L41 1", ink, 4.2);
    const oxygen = new Path2D();
    oxygen.arc(21, -38, 7.3, 0, TURN);
    fill(p, oxygen, C.paper);
    line(p, oxygen, umber, 3.4);
    line(p, "M-21-37L-28-51", umber, 4);
  }));
}
