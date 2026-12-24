// Down through the same leaf pore and the same stack of green sacs that
// appeared earlier. The last view revisits the starred oxygen in its pocket.
import { tr } from "../../i18n";
import { components } from "../../sims/electronenergy-art";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { electron, membrane, proton } from "../membrane";
import { bead, flesh } from "../membrane-art";
import { paint as isotope } from "./leaf";
import { pore } from "./leaf-art";
import { pocket, star } from "./oxygen-art";
import { chloroplast, scene } from "./spinach-art";

export type Point = [x: number, y: number];
export const seats: Point[] = [[-83, -83], [83, -83], [-83, 83], [83, 83]];

export function approach(c: Pen, t: number, m: Moments, watch: number) {
  const start = m("flash"), close = m("flash", "小得看不见", "far too small");
  const fade = ease(t, start + .25, .62), open = ease(t, start + .38, close - start + .54);
  const dive = ease(t, close + .77, Math.max(1, watch - close - .77));
  if (fade < 1) isotope(c, t, m);
  if (!fade) return;
  scene(c, fade, p => {
    if (open < 1) pore(p);
    faded(p, open, () => p.drawImage(ground("water"), 0, 0, W, H));
    const zoom = lerp(.028, 1, open) * 6 ** dive;
    p.translate(lerp(650, 480, open), lerp(259, 270, open));
    p.scale(zoom, zoom);
    p.drawImage(chloroplast(), -480 - 20 * dive, -270 - 8 * dive, W, H);
  });
}

const green = mix(C.ok, C.energy, .19);

// The upper face of the sac. The side below the bilayer, where water
// splits and the protons appear, is the inside of the sac.
export function field(c: Pen, t: number, night: number) {
  c.drawImage(cached("splitter-field", () => plate(1100, 680, p => {
    p.drawImage(ground("water"), 0, 0, 1100, 680);
    const rand = brushRandom(162);
    p.fillStyle = wash(green, .15);
    p.fillRect(0, 0, 1100, 680);
    for (let i = 0; i < 25; i++) {
      const x = rand() * 1100, y = i < 12 ? 150 + rand() * 170 : 350 + rand() * 175;
      bloom(p, x, y, 180, 75 + rand() * 45, i < 12 ? C.ok : C.paper, i < 12 ? .09 : .2, 16 + i);
    }
    const all = new Path2D("M0 0H1100V680H0Z");
    grain(p, all, .46);
  })), -1100, -680, 2200, 1360);
  membrane(c, { x0: -940, x1: 940, thick: 145, t, gaps: [[-119, 119]] });
  c.save();
  c.globalCompositeOperation = "multiply";
  // Feather the chlorophyll stain across the moving heads.
  const stain = c.createLinearGradient(0, -91, 0, 91);
  for (const [at, a] of [[0, 0], [.18, .57], [.82, .57], [1, 0]]) stain.addColorStop(at, wash(green, a));
  c.fillStyle = stain;
  c.fillRect(-940, -91, 1880, 182);
  c.restore();
  faded(c, .76 * night, () => c.drawImage(ground("night"), -1100, -680, 2200, 1360));
}

/** A soft beam broad enough to wash the whole field, with no white cut. */
export function light(c: Pen, age: number) {
  const k = ease(age, 0, .22) * (1 - ease(age, .22, .59));
  if (k <= 0) return;
  const g = c.createRadialGradient(-68, -160, 16, -68, -160, 580);
  for (const [d, a] of [[0, .7], [.38, .43], [.67, .18], [1, .04]]) {
    g.addColorStop(d, wash(mix(C.energy, C.paper, .38), k * a));
  }
  c.fillStyle = g;
  c.fillRect(-960, -640, 1920, 1280);
}

export function machine(c: Pen) {
  // The four lobes of the course figure sit in one solid, grainy protein.
  c.drawImage(cached("splitter", () => plate(450, 350, p => {
    p.translate(225, 175);
    const body = new Path2D("M-165-61C-132-67-128-115-96-119Q-76-134-35-125Q5-112 36-127C136-148 115-87 173-69C200-52 180-17 188 21C188 79 141 54 130 85C96 137 57 135 31 127Q-4 113-34 124C-72 135-110 134-141 80Q-187 71-186 28Q-201-54-165-61Z");
    flesh(p, n => n, body, [-200, -144, 200, 144], { grit: 13, seed: 53, ink: mix(C.machine, C.ink, .35) });
    p.rotate(-.47);
    p.drawImage(components().splitter, -178, -178, 356, 356);
    // The chamber where a bubble first appears.
    dot(p, 0, 0, 68, mix(C.machine, C.ink, .42));
    dot(p, 0, 0, 61, mix(C.water, C.machine, .33));
    const well = new Path2D();
    well.arc(0, 0, 61, 0, 7);
    p.save();
    p.clip(well);
    bloom(p, -40, 31, 65, 50, C.paper, .65, 27);
    bloom(p, 32, -36, 46, 65, C.membrane, .33, 51);
    grain(p, well, .54);
    p.restore();
    line(p, well, C.paper, 3);
  })), -225, -175, 450, 350);
  for (const [x, y] of seats) {
    dot(c, x, y, 31, C.paper);
    c.strokeStyle = C.ink; c.lineWidth = 2.5; c.stroke();
    dot(c, x, y, 26, mix(C.machine, C.ink, .71));
  }
}

interface MirrorTimes {
  body: number;
  catches: number;
  becomes: number;
  leaf: number;
}

// Like the first breath, two seats on each red atom turn with it as the
// water forms. Run that motion in reverse on the other side of the page.
function reaction(c: Pen, t: number, leaf: boolean, progress: number, open: number) {
  const r = lerp(43, 54, open);
  const y = lerp(leaf ? 384 : 394, 255 + 1.7 * Math.sin(1.3 * t), open);
  const known = ease(open, .8, .2);
  const apart = ease(progress, .68, .32);
  // The starred atom is the nearer one.
  for (const side of [1, -1]) {
    const x = side * lerp(.82 * r, lerp(78, 119, open), apart), turn = -side * Math.PI / 2 * (1 - apart);
    for (const d of [-1, 1]) {
      const u = d * .95 * r, v = .72 * r;
      const hx = x + u * Math.cos(turn) - v * Math.sin(turn);
      const hy = y + u * Math.sin(turn) + v * Math.cos(turn);
      const above = d === side, reach = above ? 58 : 138;
      // Electrons come from above, protons from below. The two going to
      // the far seats sweep around the outside of the two nearer ones.
      const e = ease(progress, above ? .01 : 0, .4), h = ease(progress, .37, .24);
      const joined = ease(progress, .57, .13);
      if (joined > 0) bead(c, hx, hy, (.36 + .26 * joined) * r, mix(C.membrane, C.paper, .84));
      faded(c, known * (1 - joined), () => {
        const ex = lerp(side * reach, hx, e) + (above ? 0 : side * 48 * Math.sin(Math.PI * e));
        const px = lerp(side * (196 - reach), hx, h) + (above ? side * 48 * Math.sin(Math.PI * h) : 0);
        electron(c, ex, lerp(148, hy, e), 20);
        proton(c, px, lerp(363, hy, h), 20);
      });
    }
    bead(c, x, y, r, C.selfish);
    if (!leaf && side < 0) star(c, x, y, .68 * r * known);
  }
}

export function mirror(c: Pen, t: number, open: number, w: MirrorTimes) {
  const span = Math.max(2.4, Math.min(w.leaf + .13, w.becomes + 1.14) - w.catches);
  const progress = (t - w.catches) / span;
  const label = { size: 32, weight: 700, color: C.paper, halo: false };
  // A single page opens into the two pockets. Keep both names on the
  // dark slate and the whole reaction in the clear water inside.
  const centre = (leaf: boolean) => leaf ? lerp(286, 240, open) : lerp(657, 720, open);
  scene(c, ease(open, 0, .58), p => {
    for (const leaf of [true, false]) {
      const pigment = leaf ? green : mix(C.selfish, C.energy, .32);
      p.save();
      p.beginPath();
      p.rect(leaf ? 0 : 480, 0, 480, H);
      p.clip();
      p.translate(centre(leaf), 0);
      p.save();
      p.translate(0, lerp(354, 255, open));
      p.scale(.73, .72);
      p.translate(-480, -247);
      pocket(p);
      p.restore();
      p.fillStyle = wash(pigment, .13);
      p.fillRect(-480, 0, 960, H);
      p.restore();
    }
    const shade = p.createLinearGradient(0, 0, 0, H);
    for (const [y, a] of [[0, .62], [66, .52], [91, 0], [420, 0], [449, .41], [540, .5]]) {
      shade.addColorStop(y / H, wash(C.ink, a * open));
    }
    p.fillStyle = shade;
    p.fillRect(0, 0, W, H);
    line(p, "M480 0V540", C.paper, 7);
  });
  for (const leaf of [true, false]) {
    c.save();
    c.translate(centre(leaf), 0);
    reaction(c, t, leaf, leaf ? 1 - progress : progress, open);
    faded(c, ease(open, .72, .28), () => {
      const name = leaf ? tr("叶子", "A leaf") : tr("你身体里", "In your body");
      say(c, name, 0, 52, { ...label, alpha: leaf ? 1 : ease(t, w.body, .4) });
      const waters = tr("两个水分子", "Two water molecules"), gas = tr("一个氧分子", "One oxygen molecule");
      say(c, leaf ? waters : gas, 0, 454, { ...label, alpha: 1 - ease(t, w.catches, .35) });
      say(c, leaf ? gas : waters, 0, 454, { ...label, alpha: ease(progress, .83, .17) });
    });
    c.restore();
  }
}
