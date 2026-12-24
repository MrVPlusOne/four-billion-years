// The two clefts are cut into one roof. Their mouths face the flexible
// end of the porter. Its three letters stay in the lower arm throughout.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";
import { carve, flesh, keyline, slate } from "../membrane-art";
import { aminoAcid } from "../molecules";
import { lobe } from "../molecules-art";

export const first = 350, second = 604, seat = 127;
const edge = mix(C.oil, C.ink, .68);
const blue = mix(C.membrane, C.ink, .32);

// At this magnification resolve the two branches of the oily side chain.
// The tips of valine end at the same height. Isoleucine has one more
// carbon on one branch. The rest of the silhouette is exactly the same.
type Cargo = "I" | "V" | "E";
export function bead(c: Pen, x: number, y: number, kind: Cargo) {
  if (kind === "E") return aminoAcid(c, x, y, 61, { kind });
  const long = kind === "I";
  c.drawImage(cached("branch-" + kind, () => plate(152, 148, p => {
    p.translate(62, 90);
    const body = new Path2D("M-52 -19C-51 -52 -18 -60 0 -34" + (long
      ? "C12 -53 30 -82 53 -80C79 -79 92 -52 71 -29L47 -3"
      : "C14 -57 48 -52 50 -24Q53 -14 47 -3") +
      "L22 34Q1 60 -22 35L-46 0Q-53 -10 -52 -19Z");
    const gold = long ? C.oil : mix(C.oil, C.proton, .38);
    fill(p, body, mix(gold, C.paper, .22));
    p.save();
    p.clip(body);
    bloom(p, -19, -25, 46, 38, C.paper, .29, 35);
    bloom(p, 28, 28, 68, 42, edge, .42, 52);
    grain(p, body, .7);
    for (let i = -108; i < 112; i += 10)
      line(p, `M-62 ${i + 43}q66-34 158-110`, wash(edge, .55), 1.2);
    line(p, body, wash(gold, .85), 15);
    p.restore();
    line(p, body, edge, 2.3);
    const fork = "M-28 -24L0 7L26 -23" + (long ? "L55 -55" : "");
    line(p, fork, mix(gold, C.paper, .64), 9);
    line(p, fork, edge, 3.3);
    for (const [a, b] of [[-28, -24], [0, 7], [26, -23], [55, -55]]) {
      if (!long && a === 55) continue;
      dot(p, a, b, 8, edge);
      dot(p, a, b, 5.4, mix(gold, C.paper, .68));
    }
  })), x - 62, y - 90, 152, 148);
}

const mouths = {
  E: "M-75 76Q-62 36 -62 -8Q-62 -55 0 -55Q62 -55 62 -4Q62 41 76 76",
  I: "M-76 76Q-59 36 -59 -20C-58 -54 -24 -68 0 -44C14 -62 30 -89 56 -87C82 -86 92 -66 87 -40Q84 38 103 76",
  V: "M-75 76Q-59 36 -59 -20C-58 -54 -24 -68 0 -44C20 -65 57 -57 57 -24Q58 38 75 76",
};

function socket(kind: Cargo, x = kind === "V" ? second : first) {
  const d = new Path2D();
  d.addPath(new Path2D(mouths[kind]), new DOMMatrix().translate(x, seat));
  return d;
}

export function trace(c: Pen, kind: Cargo, alpha: number, x?: number) {
  faded(c, alpha, () => {
    c.beginPath();
    c.rect(180, 0, 530, 152);
    c.clip();
    const d = socket(kind, x);
    line(c, d, C.paper, 8);
    line(c, d, blue, 4.4);
  });
}

function roof(c: Pen, kind: Cargo) {
  c.drawImage(cached("arch-" + kind, () => plate(700, 260, p => {
    p.translate(-147, 48);
    const cap = new Path2D(`M188 141Q150 83 221 54Q217 1 309 4Q367 -47 451 -13
      Q517 -43 570 7C652 -22 673 18 706 34Q814 28 807 117L713 170
      Q596 149 521 167Q478 183 441 155Q316 136 269 168Q211 182 188 141Z`);
    const shape = flesh(p, w => w, cap, [170, -33, 818, 184], { grit: 13, seed: 14 });
    line(p, "M202 119Q201 68 248 71Q243 31 288 28M476 4Q528 13 518 63T542 96M676 34Q650 45 662 79", wash(keyline, .66), 2);
    line(p, "M453 103Q470 102 479 131Q508 125 525 143M235 135Q212 125 221 105", wash(C.paper, .58), 2.2);
    carve(p, w => w, shape, socket(kind, first), 9);
    carve(p, w => w, shape, socket("V"), 9);
  })), 147, -48, 700, 260);
}

export function enzyme(c: Pen, t: number, glutamate: boolean, reveal: number, feel: number, narrow: number) {
  // The rear lobe fits the elbow and then the letters. Keep a light,
  // irregular gap around the rest of the porter.
  c.save();
  c.translate(6 * Math.sin(.8 * t), 0);
  c.scale(4, 4);
  lobe(c, "loader-side", `M180 17Q209 11 216 34Q232 47 213 64Q221 87 203 94
    Q207 111 184 115L159 88Q153 71 180 62Q165 42 180 17Z`,
    [152, 13, 225, 120], 48, slate,
    "M199 25Q192 47 215 49M182 60Q200 56 204 71M174 77Q192 79 190 100");
  c.restore();
  c.save();
  c.translate(18 * (1 - feel), 11 * (1 - feel));
  c.scale(4, 4);
  lobe(c, "loader-grip", `M196 88Q181 69 165 85Q158 83 144 86Q125 79 128 94
    Q144 95 139 115Q120 124 101 114Q77 113 93 129Q116 143 134 133Q151 140 163 129
    Q187 134 193 116Q211 103 196 88Z`, [84, 74, 205, 140], 52, mix(slate, C.membrane, .22),
    "M169 91Q151 100 168 111T151 126M178 89Q195 106 176 116M105 124Q127 132 143 119");
  c.restore();
  if (narrow < 1) roof(c, glutamate ? "E" : "I");
  faded(c, narrow, () => roof(c, "V"));
  // The second cleft is hidden behind the front fold until the cutaway.
  faded(c, 1 - reveal, () => {
    c.translate(0, -36 * reveal + 2 * Math.sin(t));
    c.scale(4, 4);
    lobe(c, "loader-cover", "M120 18Q123 2 147 5Q169 -4 177 17Q195 37 173 48Q159 57 145 46Q122 53 120 33Z",
      [116, 0, 186, 55], 82, slate, "M132 13Q130 31 148 29T168 43M163 10Q183 21 169 33");
  });
}

// A smaller section through each of the twenty enzymes. Cut each bead's
// profile out of the front edge at the scale we see it here.
const types = "AGWNYLEKFHQMIPDTVRSC";
export function family(c: Pen, t: number, load: number) {
  for (let i = 0; i < types.length; i++) {
    const kind = types[i], k = ease(load, (i % 5) * .075 + .05 * Math.floor(i / 5), .52);
    c.save();
    c.translate(133 + i % 5 * 173 + 4 * Math.sin(t + i), 61 + Math.floor(i / 5) * 119 + 3 * Math.cos(t + 2.4 * i));
    c.rotate(Math.sin(i * 3.55 + .4 * t) * .14);
    const r = 25 + i * 5 % 7;
    const tile = cached("pocket-" + kind, () => plate(164, 106, p => {
      p.translate(82, 57);
      const d = new Path2D(`M-60 26Q-86 -18 -50 -28Q-29 -59 3 -36Q34 -56 41 -28Q82 -27 60 21Q48 34 30 24Q-15 14 -60 26Z`);
      flesh(p, w => .8 * w, d, [-73, -49, 73, 32], { seed: 81 + i, grit: 6 });
      line(p, "M-58 8Q-60 -13 -39 -13M33 -24Q36 0 54 0", wash(keyline, .7), 1.4);
      p.globalCompositeOperation = "destination-out";
      aminoAcid(p, 0, 18, r * 1.2, { kind });
    }));
    c.drawImage(tile, -82, -57, 164, 106);
    aminoAcid(c, 0, lerp(41, 18, k), r, { kind });
    c.restore();
  }
}
