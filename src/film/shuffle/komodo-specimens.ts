import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, mix, wash } from "../kit";
import { fish } from "../replicators/eye-art";

const moss = mix(C.ok, C.energy, .49), dark = mix(C.ok, C.ink, .7);
const ochre = mix(C.energy, C.proton, .42), rust = mix(C.ink, C.proton, .55);

// Proportions of a wingless aphid, iNaturalist 774477990 (CC0).
const aphid = () => cached("aphid", () => plate(344, 220, c => {
  const r = brushRandom(424);
  const leaf = new Path2D("M-1 81C85 85 213 132 306 206C240 213 92 197 -5 164Z");
  fill(c, leaf, mix(C.ok, C.paper, .55));
  c.save(); c.clip(leaf);
  bloom(c, 71, 163, 210, 36, C.ok, .63, 71);
  for (let i = 0; i < 9; i++) line(c, `M${35 * i} ${104 + i * 12}l-88 9`, wash(C.paper, .51), 1.8);
  grain(c, leaf, .91);
  c.restore();
  line(c, "M-4 85Q133 94 305 206", dark, 2);
  for (const legs of ["M119 83L95 64L65 95L59 94M172 103L158 89L128 118L122 118M218 121L242 131L252 163L260 166",
    "M139 94L117 76L83 101L75 100M177 111L150 104L126 118L120 118M223 127L209 124L201 145L209 150"]) {
    line(c, legs, dark, 4.3); line(c, legs, mix(moss, C.paper, .53), 2.5);
  }
  const d = new Path2D("M74 65Q64 53 77 45C102 13 173 53 192 75Q211 83 213 95Q244 98 241 120Q224 131 201 114Q178 118 160 106C142 109 117 78 101 78Z");
  fill(c, d, mix(C.reporterB, C.paper, .43));
  c.save(); c.clip(d);
  bloom(c, 156, 76, 70, 41, moss, .82, 311);
  bloom(c, 81, 32, 48, 22, C.paper, .82, 44);
  for (let i = 0; i < 75; i++) dot(c, 83 + r() * 140, 36 + r() * 89, 1 + r() * 3, wash(i % 2 ? C.paper : C.ok, .54));
  for (let j = 0; j < 8; j++) line(c, `M${115 + j * 17} ${32 + j * 9}q-17 7 -21 43`, wash(dark, .32), 1.3);
  grain(c, d, .6); c.restore();
  line(c, d, dark, 1.9);
  line(c, "M89 44L83 20M112 36L110 13", dark, 5);
  line(c, "M89 44L83 20M112 36L110 13", moss, 2.6);
  dot(c, 228, 113, 5.5, C.ink); dot(c, 229, 111, 1.6, C.paper);
  line(c, "M217 122L218 151M238 110Q290 119 326 152M238 115Q289 138 318 181", dark, 1.8);
  for (let j = 0; j < 14; j++) line(c, `M${118 + j * 7} ${34 + j * 4}l4 -12`, wash(dark, .63), .97);
}));

// Daphnia under transmitted light. The eggs sit behind the gut (CC0, 670705305).
const flea = () => cached("daphnia", () => plate(265, 270, c => {
  const body = new Path2D("M159 48Q130 40 100 72C61 116 75 171 100 211L90 261L109 215C184 196 192 128 164 82Q194 60 159 48Z");
  fill(c, body, mix(ochre, C.paper, .8));
  c.save(); c.clip(body);
  bloom(c, 111, 103, 53, 67, C.energy, .3, 5);
  bloom(c, 174, 167, 33, 69, C.membrane, .25, 6);
  line(c, "M160 71Q128 71 125 123Q127 176 106 207", wash(rust, .7), 8);
  for (let j = 0; j < 5; j++) {
    const x = 106 - 14 * Math.sin(j * .86), y = 98 + j * 18;
    dot(c, x, y, 10.4, mix(dark, ochre, .42));
    dot(c, x - 3, y - 2, 6, wash(C.energy, .59));
    line(c, `M128 ${98 + j * 13}q29 -3 28 24q-17 -13 -28 -17`, wash(rust, .63), 2.2);
  }
  grain(c, body, .75); c.restore();
  line(c, body, dark, 1.85);
  line(c, "M163 80Q105 66 89 100M100 211Q183 159 162 86M158 82Q184 158 111 211", rust, 1.24);
  dot(c, 161, 63, 11.8, C.ink); dot(c, 165, 61, 3.1, C.paper);
  for (const branch of ["M133 74L138 38L165 16L199 9M138 38L169 27L200 24", "M149 88L184 76L211 57L234 29M184 76L219 71L249 58"]) {
    line(c, branch, rust, 4.4); line(c, branch, C.paper, 1.9);
  }
  for (let j = 0; j < 6; j++) {
    line(c, `M${198 + j * 6} ${67 - j * 7}l19 -16M${156 + j * 7} ${32 - j * 1.6}l16 -18`, dark, .91);
  }
}));

// The pointed spire of the New Zealand mud snail (CC0, 668537643).
const snail = () => cached("snail", () => plate(270, 204, c => {
  const foot = new Path2D("M9 171L84 155Q135 113 192 143L221 146Q233 159 216 168C199 183 60 181 9 171Z");
  fill(c, foot, mix(dark, C.dead, .44)); grain(c, foot, .84);
  line(c, foot, dark, 2);
  line(c, "M201 151Q232 123 255 138M197 148Q199 122 238 110", dark, 3.5);
  dot(c, 202, 148, 3.8, C.ink);
  c.translate(125, 107); c.rotate(-.89);
  for (let i = 0; i < 6; i++) {
    const w = 7 * 1.49 ** i, y = -115 + (w - 7) * 2.23;
    const d = new Path2D(`M${-w * .57} ${y}q${w * .48} ${-w * .56} ${w * 1.14} 0C${1.21 * w} ${y + w} ${w} ${y + w * 1.32} 0 ${y + 1.43 * w}Q${-w * 1.62} ${y + 1.61 * w} ${-w * .57} ${y}Z`);
    fill(c, d, mix(ochre, C.dead, .46));
    c.save(); c.clip(d);
    bloom(c, w * .66, y + w * .84, w * .75, w, rust, .87, i + 54);
    bloom(c, -w * .49, y + w * .35, w * .31, w, C.paper, .59, i + 83);
    for (let j = -5; j <= 5; j++) line(c, `M${j * w * .14} ${y - .06 * w}q7 32 -2 ${w * 1.6}`, wash(rust, .41), 1);
    grain(c, d, .84); c.restore(); line(c, d, rust, 1.65);
  }
  fill(c, "M-22 51Q28 68 33 36Q73 74 9 80Q-9 80 -22 51Z", dark);
}));

export function specimens(c: Pen, t: number, bug: number, water: number, swim: number, crawl: number) {
  faded(c, ease(t, bug, .42), () => c.drawImage(aphid(), 0, 41, 344, 220));
  faded(c, ease(t, water, .42), () => {
    c.translate(740, 135 + 7 * Math.sin(t * 5)); c.rotate(.26 + .06 * Math.cos(t * 5));
    c.drawImage(flea(), -125, -125, 265, 270);
  });
  faded(c, ease(t, swim, .42), () => fish(c, 183 + 8 * Math.sin(t), 376 + 4 * Math.sin(t * 3), 1.77, 1, t));
  faded(c, ease(t, crawl, .42), () => c.drawImage(snail(), 632 + (t - crawl) * 5, 276, 270, 204));
}
