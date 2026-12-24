// From the whole egg down to a turn of the sperm's mitochondrial sheath.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion } from "../cells";
import { blue, edge, oval, pale } from "../cells-art";
import { C, cached, faded, mix, wash } from "../kit";
import { dnaThread } from "../molecules";

const { cos, sin, PI } = Math;
const slate = edge(C.machine), sienna = edge(C.proton), sea = mix(C.membrane, C.ok, .4);

// A cut through the egg coat. The pale gap separates it from the cell membrane.
function cortex(c: Pen) {
  c.translate(390, 390);
  const r = brushRandom(5872);
  const coat = oval(0, 0, 382), cell = oval(0, 0, 333);
  fill(c, coat, mix(C.paper, sea, .26));
  c.save();
  c.clip(coat);
  for (let i = 0; i < 35; i++) {
    const a = 2 * PI * i / 35;
    bloom(c, 360 * cos(a), 360 * sin(a), 100, 59, i % 3 ? C.paper : sea, .28, 455 + i);
  }
  grain(c, coat, .65);
  c.restore();
  line(c, coat, wash(blue, .73), 1.7);
  for (let i = 0; i < 690; i++) {
    c.save(); c.rotate(i * PI / 345);
    const y = 348 + r() * 10;
    line(c, `M${r()*4} ${y}q${r()*9-4} 12 ${r()*7-4} ${14+r()*12}`, wash(i % 3 ? blue : C.paper, .18 + r() * .41), .5 + r());
    c.restore();
  }
  fill(c, oval(0, 0, 349), C.water);
  line(c, oval(0, 0, 349), blue, 1.2);
  fill(c, cell, mix(C.water, sea, .2));
  c.save();
  c.clip(cell);
  bloom(c, -86, -142, 247, 182, C.paper, .87, 84);
  bloom(c, 219, 170, 190, 207, sea, .58, 26);
  bloom(c, -104, 261, 266, 117, blue, .45, 51);
  for (let i = 0; i < 210; i++) {
    const a = r() * 2 * PI, d = 319 * Math.sqrt(r());
    bloom(c, d * cos(a), d * sin(a), 12 + r() * 66, 11 + r() * 48, [sea, C.paper, C.energy, blue][i % 4], .079, 320 + i);
  }
  for (let i = 0; i < 10300; i++) {
    const a = r() * 2 * PI, d = 331 * Math.sqrt(r());
    dot(c, d * cos(a), d * sin(a), .28 + r() ** 4 * 2.2, wash(i % 3 ? C.card : blue, .18 + .5 * r()));
  }
  grain(c, cell, .53);
  line(c, cell, wash(blue, .19), 31);
  c.restore();
  for (let i = 0; i < 780; i++) {
    const a = i * PI / 390, b = a + .01 * (r() - .7), d = 335 + 10 * r();
    line(c, `M${cos(a)*332} ${sin(a)*332}L${cos(b)*d} ${sin(b)*d}`, wash(blue, .73), 1.3);
    if (i % 3 === 1) dot(c, cos(a) * 326, sin(a) * 326, 1.1 + r() * 2.4, wash(C.paper, .7));
  }
  line(c, cell, blue, 5);
  line(c, cell, C.water, 2);
}

// The projection is crowded with unresolved copies. Bring a few into focus.
function dust(c: Pen) {
  c.translate(330, 330);
  const r = brushRandom(1774);
  for (let i = 0; i < 4300; i++) {
    const a = r() * 2 * PI, d = 319 * Math.sqrt(r()), size = 1 + 3.5 * r() ** 3;
    const path = oval(d * cos(a), d * sin(a), size, size * (.59 + .41 * r()), i);
    line(c, path, wash(i % 4 ? blue : C.paper, .22 + .34 * r()), .64 + size * .16);
  }
}

export function egg(c: Pen, t: number, x: number, y: number, copies: number) {
  c.save(); c.translate(x, y);
  c.drawImage(cached("egg", () => plate(780, 780, cortex)), -390, -390, 780, 780);
  faded(c, copies, () => c.drawImage(cached("copies", () => plate(660, 660, dust)), -330, -330, 660, 660));
  const r = brushRandom(580);
  for (let i = 0; i < 435; i++) {
    const a = i * 2.4, d = 304 * Math.sqrt(r());
    const u = d * cos(a) + 2 * sin(i + .71 * t), v = d * sin(a) + 2.2 * cos(i * 6 + t * .61);
    const size = 3 + r() ** 4 * 9;
    if (i % 6 === 0) {
      mitochondrion(c, u, v, 13 + size * 2.6, { t: t + i, angle: a + .19 * sin(i + t * .43), alpha: .8 * (1 - copies) });
    } else {
      const radius = size * (i % 13 ? 1 : 1.44);
      const path = oval(u, v, radius, radius * (.84 + .14 * sin(i + t * .57)), a);
      faded(c, copies * (.78 + .19 * sin(i + t * 1.4)), () => {
        line(c, path, C.paper, 2.4 + radius * .24);
        line(c, path, slate, 1.11 + radius * .16);
      });
    }
  }
  c.restore();
}

// Once through the membrane the camera follows the sperm inwards.
// Maternal mitochondria at the edges remain intact throughout.
export function inside(c: Pen, t: number, border: number) {
  c.save(); c.translate(border, 270);
  const arc = new Path2D("M-1600-320H-55Q48 0-55 320H-1600Z");
  c.clip(arc);
  c.drawImage(cached("plasma", () => plate(1180, 540, q => {
    const p = new Path2D("M0 0H1180V540H0Z");
    fill(q, p, mix(C.water, sea, .17));
    const r = brushRandom(160);
    for (let i = 0; i < 55; i++) {
      const y = i % 2 ? 510 : 25;
      bloom(q, r() * 1180, y, 60 + 172 * r(), 55 + 114 * r(), i % 3 ? sea : C.paper, .13, 45 + i);
    }
    bloom(q, 660, 219, 361, 175, C.water, .74, 32);
    for (let i = 0; i < 1740; i++) {
      const y = 540 * r();
      dot(q, 1180 * r(), y, .6 + 3.1 * r() ** 5, wash(i % 3 ? C.paper : blue, .037 + .29 * Math.abs(y / 270 - 1)));
    }
    grain(q, p, .23);
  })), -1180, -270, 1180, 540);
  for (let i = 0; i < 22; i++) {
    const x = -81 - (i * 157) % 1060, y = (i % 2 ? -1 : 1) * (193 + sin(i * 7.1) * 56);
    mitochondrion(c, x + 5 * cos(i + t * .47), y * 1.19 + 7 * sin(i + t * .63), 32 + 18 * cos(i) + i * 1.9,
      { t: i + t, angle: 4 * cos(i) + .14 * sin(t + i), alpha: .16 + .015 * i });
  }
  line(c, arc, wash(blue, .18), 47);
  line(c, arc, blue, 22);
  line(c, arc, pale(C.membrane), 13);
  c.restore();
}

function head(c: Pen) {
  c.translate(221, 75);
  const shell = new Path2D("M0 0C-6 32-69 62-135 61C-178 60-211 35-211-3C-212-46-177-64-136-64C-62-65-4-33 0 0Z");
  const cap = new Path2D("M-73-69C-60-44-61 27-101 72H-225V-72Z");
  fill(c, shell, mix(C.machine, blue, .24));
  c.save(); c.clip(shell);
  bloom(c, -106, -40, 91, 64, C.water, .67, 40);
  bloom(c, -39, 32, 107, 39, slate, .56, 45);
  const r = brushRandom(485);
  for (let i = 0; i < 1300; i++) dot(c, -210 * r(), 127 * r() - 64, .32 + r(), wash(i % 3 ? C.paper : slate, .19));
  fill(c, cap, wash(C.membrane, .5));
  bloom(c, -172, -42, 68, 41, C.water, .57, 38);
  line(c, cap, blue, 5);
  line(c, cap, C.water, 1.36);
  for (let i = 0; i < 18; i++) {
    line(c, `M${-245 + 5 * i} -12q48 93 194 ${57 + i * 1.9}`, wash(C.ink, .43), .76);
  }
  grain(c, shell, .79);
  line(c, shell, blue, 16);
  line(c, shell, C.water, 10);
  c.restore();
  line(c, shell, slate, 2.5);
}

// Integrating the tangent keeps the filament's length constant through a beat.
export function swimmer(c: Pen, t: number, beat: number, release: number) {
  faded(c, 1 - release, () => {
    let x = 324, y = 0;
    const path = new Path2D(`M${-22 - 195 * release} 0H324`);
    const ribbon = new Path2D(`M${-22 - 195 * release} -11H324`);
    const bottom: [number, number][] = [];
    for (let j = 0; j < 168; j++) {
      const angle = Math.min(1, j / 9) * (.59 + beat * .44) * sin(j * .088 - 4.4 * t);
      const w = 10.8 * (1 - j / 172);
      x += 10 * cos(angle); y += 10 * sin(angle);
      ribbon.lineTo(x + w * sin(angle), y - w * cos(angle));
      bottom.push([x - w * sin(angle), y + w * cos(angle)]);
      path.lineTo(x, y);
    }
    for (const [u, v] of bottom.reverse()) ribbon.lineTo(u, v);
    fill(c, ribbon, pale(C.membrane, .54));
    line(c, ribbon, slate, 2.1);
    line(c, path, blue, 3.5);
    for (const side of [-1, 1]) line(c, `M-7 ${side * 7}H333`, C.water, 2);
    c.translate(-195 * release, 0);
    fill(c, "M-7-19L17-14V14L-7 19Z", slate);
    for (let i = 0; i < 5; i++) line(c, `M${i * 3 - 3}-13v26`, C.water, 1);
  });
  c.drawImage(cached("sperm", () => plate(442, 300, q => {
    q.scale(2, 2); head(q);
  })), -221 - 195 * release, -75, 221, 150);
}

// Here each mitochondrion follows half a turn round the flagellum.
// Its matrix has to stay visible even when its own DNA has disappeared.
function winding(c: Pen, n: number) {
  c.scale(4, 4); c.translate(16, 32);
  const body = new Path2D("M-4-29C6-28 16-9 14 5C13 19 9 29 3 29C-5 29-6 18-6 8C-6-7-15-11-14-20Q-13-30-4-29Z");
  fill(c, body, pale(C.proton, .29));
  c.save(); c.clip(body);
  bloom(c, -5, -10, 12, 31, C.energy, .51, 37);
  bloom(c, 4, 16, 14, 22, sienna, .37, 97);
  grain(c, body, .48);
  c.restore();
  line(c, body, sienna, .85);
  // Draw the cristae as returns of the inner membrane. Follow one
  // side down to the lower pole, then come back up the other side.
  const folds = new Path2D(`M-5-26Q3-26 7-14Q8-11 9-7
    C7-6 -3-9 -3-6Q-3-4 9.6-5Q10.5-2 10.7 2
    C8 3 -1 .3 -1 3Q-1 5 11 4Q11 7 10.5 11
    C7 12 .2 9.5 .2 12Q0 14 10.2 13.3Q8 26 3 26Q-1 26-2.4 18.3
    C0 17.8 6 19 6 17Q6 15.2-2.7 16Q-3 13-3 9
    C0 8 7 10.7 7 8Q7 6.5-3 7Q-3 2-4 .2
    C-1-.4 6 1 6-1Q6-3-4.5-2Q-6-9-9-13Q-15-25-5-26Z`);
  fill(c, folds, pale(C.energy, .78));
  c.save(); c.clip(folds);
  bloom(c, 9, -2, 11, 22, C.energy, .37, 2 + n);
  bloom(c, -8, -19, 8, 14, C.card, .75, 5 + n);
  bloom(c, -3, 14, 8, 19, C.proton, .25, 84 + n);
  const r = brushRandom(36 + n);
  for (let i = 0; i < 330; i++) dot(c, 23 * r() - 11, 52 * r() - 26, .09 + r() * .21, wash(i % 3 ? sienna : C.paper, .27));
  grain(c, folds, .67);
  c.restore();
  line(c, folds, sienna, .7);
}

export function turn(c: Pen, dna: number, split: number, tag: number, i: number, t: number) {
  const tile = cached("winding" + i % 5, () => plate(128, 256, q => winding(q, i % 5)));
  if (split > 0) {
    // A ragged break in the envelope. Reuse the tear in reverse
    // along the next piece so the outline stays whole until it parts.
    for (let j = 0; j < 5; j++) {
      c.save();
      c.translate(split * 15 * sin(j * 14.6 + t), split * (j - 2) * 9);
      c.rotate(cos(11 * j) * split);
      const h = -33 + 13.2 * j;
      const piece = new Path2D(`M-18 ${h}q7 4 13 .5q4-2 9 .5q6 3.5 14-1v13.3q-8 4.5-14 1q-5-2.5-9-.5q-6 3.5-13-.5Z`);
      c.clip(piece);
      faded(c, 1 - split ** 2, () => c.drawImage(tile, -16, -32, 32, 64));
      c.restore();
    }
    faded(c, sin(split * PI), () => {
      for (let j = 0; j < 19; j++) {
        const a = 2.4 * j + i, r = 6 + 33 * split;
        dot(c, r * cos(a), 1.45 * r * sin(a), .6 + .33 * (j % 4), j % 2 ? sienna : C.proton);
      }
    });
  } else c.drawImage(tile, -16, -32, 32, 64);
  if (dna > 0 && split < .4) {
    const loop = oval(-3.44, -17, 5.9, 5.23, t * .52 + i * 2.1);
    faded(c, dna * (1 - 2.5 * split), () => {
      line(c, loop, C.water, 3.1);
      dnaThread(c, loop, 1.85, { ink: C.ink, t });
    });
  }
  faded(c, tag * (1 - 2.5 * split), () => {
    c.translate(-9 * split, -17 * split);
    line(c, "M-5-28L-9-40", slate, 2);
    const badge = "M-9-50L-2-46L-3-38L-9-35L-16-39L-16-46Z";
    fill(c, badge, blue); line(c, badge, C.paper, 1.24);
    dot(c, -9, -42.6, 2.37, C.water);
  });
}
