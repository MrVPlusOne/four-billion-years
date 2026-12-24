// A membrane in cross section, then the whole leaf and the whole crop.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { leakGap, leakGate, leakSize, membrane, proton } from "../membrane";
import { honey, umber } from "../replicators/corn-art";
import { field, grass, loop, pine } from "./corn-art";

const { sin, cos, PI } = Math;
const brown = mix(C.selfish, umber, .61), tan = mix(C.energy, C.paper, .57);
const plum = mix(C.selfish, C.membrane, .53);
const label = { size: 23, weight: 620 };

export function blight(c: Pen, t: number, m: Moments) {
  const protein = m("blight", "那个线粒体造的蛋白质", "the same protein");
  const poison = m("blight", "一种霉菌的毒", "to the poison");
  const summer = m("blight", "那年夏天", "That summer");
  const spots = m("blight", "叶子上长出", "brown spots");
  const leaf = ease(t, lerp(summer, spots, .66), .62);
  const open = ease(t, poison + .54, .37);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, 1 - leaf, () => {
    const x = 476, y = 291, thick = 144;
    const scale = leakSize(thick);
    c.fillStyle = wash(C.energy, .12);
    c.fillRect(0, y, 960, 540 - y);
    membrane(c, { x0: -20, x1: 980, y, t, thick, gaps: [leakGap(x, thick)] });
    leakGate(c, x, y, scale, open);
    line(c, "M186 138L90 219M224 131L364 219", wash(umber, .69), 1.5);
    mitochondrion(c, 181, 90, 217, { t });
    loop(c, 109, 85, 13, 1);
    leakGate(c, 207, 130, 22, open);
    const focus = new Path2D();
    focus.ellipse(206, 131, 23, 15, .02, 0, 2 * PI);
    line(c, focus, C.paper, 5); line(c, focus, umber, 2);
    const named = ease(t, protein, .56);
    faded(c, named, () => {
      const pointer = `M${445 - open * 18} 340L332 399H275`;
      line(c, pointer, C.paper, 5.8);
      line(c, pointer, C.inkSoft, 2.1);
      say(c, tr("线粒体造的蛋白质", "Mitochondrial protein"), 259, 434, label);
    });
    ions(c, t, poison + .68);
    const show = ease(t, poison, .43);
    faded(c, show, () => {
      const dock = ease(t, poison, .65);
      const px = lerp(742, x + scale * (.14 + .092 * open), dock);
      const py = lerp(99, y - scale * .49, dock) - 41 * sin(dock * PI);
      c.save(); c.translate(px, py);
      const toxin = new Path2D("M-16-10Q-11-25 0-17L12-21Q22-13 15-4C25 7 9 17 2 6Q-10 16-17 7Q-11 0-16-10");
      fill(c, toxin, plum); line(c, toxin, C.ink, 2);
      line(c, "M-9-10Q-4-4 7-10", mix(C.paper, plum, .42), 2);
      c.restore();
      conidium(c, 791, 106);
      say(c, tr("霉菌", "Fungus"), 798, 50, label);
      faded(c, ease(t, poison + .4, .4), () => {
        say(c, tr("毒素", "Toxin"), 629, 115, { ...label, color: plum });
        line(c, `M597 125L${px + 15} ${py - 10}`, plum, 2);
      });
    });
  });
  faded(c, leaf, () => {
    field(c);
    c.save(); c.translate(474, 253); c.rotate(-.31 - .008 * sin(t * 2));
    c.drawImage(blade(), -628, -190, 1256, 380);
    lesions(c, t - spots);
    c.restore();
  });
}

// A dark septate conidium, tapered at the two ends.
function conidium(c: Pen, x: number, y: number) {
  c.save(); c.translate(x, y); c.rotate(.33);
  const spore = new Path2D("M-51 0Q-27-29 27-19Q53-16 55-5Q50 8 30 9Q-10 11-43 8Z");
  fill(c, spore, mix(umber, plum, .39)); line(c, spore, C.ink, 2);
  bloom(c, -5, -6, 37, 9, tan, .22, 62);
  c.clip(spore);
  for (let i = -4; i < 5; i++) {
    line(c, `M${i * 10}-25q8 26 3 38`, wash(C.paper, .38), 4.5);
    line(c, `M${i * 10}-25q8 26 3 38`, C.ink, 1.7);
  }
  c.restore();
}

function ions(c: Pen, t: number, start: number) {
  const waiting = [[474, 156], [398, 130], [529, 88], [353, 72], [467, 50], [336, 165]];
  waiting.forEach(([x, y], i) => {
    const dt = t - start - .173 * i;
    const enter = ease(dt, -.36, .36), run = clamp(dt / .89);
    const exit = [56, -34, 102, -74, 2, 133][i];
    const u = lerp(x + 8 * sin(t + i), 476, enter) + exit * clamp((run - .69) / .31) ** 2;
    const v = lerp(y + 6 * cos(t * 1.56 + i), 177, enter) + run * (283 + 15 * cos(3 * i));
    proton(c, u, v, 12.2);
  });
  for (const [i, [x, y]] of [[58, 158], [108, 171], [294, 141], [620, 48], [864, 166], [731, 175], [907, 65]].entries()) {
    proton(c, x + 9 * sin(t + i), y + 7 * cos(t * 1.37 + i), 11);
  }
}

// Southern corn leaf blight, USDA Extension Service, Corn Blight Factors
// in 1971, p. 2. Pale broken centres run with the blade's parallel veins.
const rib = (x: number) => 23 * sin(x * .0048) + .00016 * x * x - 25;
const width = (x: number) => 147 - .00019 * x * x - .052 * x;
function blade() {
  return cached("leaf", () => plate(1256, 380, c => {
    c.translate(628, 190);
    const side = (d: Path2D, k: number) => {
      const s = k < 0 ? 1 : -1;
      for (let i = -620; i <= 620; i += 4) {
        const x = i * s;
        d.lineTo(x, rib(x) + k * (width(x) + 3.8 * sin(x * .036 + k)));
      }
    };
    const outline = new Path2D();
    side(outline, -1); side(outline, 1); outline.closePath();
    fill(c, outline, grass);
    c.save(); c.clip(outline);
    bloom(c, 215, 108, 493, 179, pine, .79, 18);
    bloom(c, -124, -145, 445, 106, C.energy, .33, 33);
    bloom(c, -381, 59, 210, 139, C.ok, .38, 91);
    for (let i = -47; i <= 47; i++) {
      const d = new Path2D(); side(d, i / 47);
      line(c, d, wash(i % 3 ? pine : tan, i % 4 ? .27 : .46), i % 3 ? .79 : 1.36);
    }
    const mid = new Path2D(); side(mid, 0);
    line(c, mid, pine, 15); line(c, mid, mix(grass, tan, .62), 11);
    line(c, mid, wash(C.paper, .74), 4);
    grain(c, outline, .85);
    c.restore();
    line(c, outline, pine, 2.5);
  }));
}

function lesions(c: Pen, age: number) {
  const rng = brushRandom(145);
  for (let i = 0; i < 115; i++) {
    const x = i ? rng() * 911 - 452 : -18;
    const h = (i % 2 ? 1 : -1) * (i ? .15 + .66 * rng() : .4);
    const y = rib(x) + width(x) * h;
    const length = i ? 9 + 64 * rng() ** 2 : 99, thick = length * (.19 + rng() * .16);
    const k = ease(age, i ? .34 + .57 * rng() : 0, i ? .43 : .49);
    const edge = new Path2D();
    for (let j = 0; j < 42; j++) {
      const a = j * PI / 21, rough = .8 + rng() * .34;
      edge.lineTo(.5 * length * cos(a) * rough, .5 * thick * sin(a) * rough);
    }
    if (!k) continue;
    edge.closePath();
    c.save(); c.translate(x, y);
    c.rotate(Math.atan((rib(x + 1) - rib(x - 1) + (width(x + 1) - width(x - 1)) * h) / 2));
    c.scale(k, k);
    line(c, edge, wash(C.energy, .31), 8);
    fill(c, edge, brown);
    c.scale(.86, .77);
    fill(c, edge, mix(honey, umber, .46));
    c.scale(.87, .66); fill(c, edge, wash(tan, .62 + .21 * sin(i)));
    c.clip(edge);
    for (let j = -1; j <= 1; j++)
      line(c, `M-56 ${j * 4}l111 -1`, wash(umber, .58), .73);
    c.restore();
  }
}
