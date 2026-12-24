// A section through a lymph node, then through one of its follicles.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { virus } from "../cells";
import { blue, edge, fission, lobes, oval, pale, rim, surface } from "../cells-art";
import { C, cached, camera, drawn, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { reader } from "../shuffle/deck-art";
import { antibody, antigen, bCell } from "./binding";
import { grip as socket, hapten } from "./rabbit-blood";

const { sin, cos, PI } = Math;
const leaf = mix(C.ok, C.membrane, .36);
const rose = mix(C.selfish, C.machine, .51);

function lymph() {
  return cached("lymph", () => plate(600, 440, p => {
    // The vessels entering the convex edge and the one leaving the hilum.
    for (const d of ["M183 157Q158 71 81 25M131 80L132 22", "M334 96Q351 61 399 14",
      "M147 328Q81 338 49 401M90 353Q55 352 16 339", "M406 279Q514 261 585 329"]) {
      line(p, d, edge(leaf), 19);
      line(p, d, pale(leaf, .58), 16);
      line(p, d, wash(C.paper, .57), 6);
    }
    for (const [x, y, a] of [[111, 46, -.7], [363, 52, .67], [70, 373, -2.46], [514, 287, -1.25]]) {
      p.save(); p.translate(x, y); p.rotate(a);
      line(p, "M-8-9Q-2-6-1 4M8-9Q2-6 1 4", edge(leaf), 1.5);
      p.restore();
    }
    const node = new Path2D(`M81 223C98 120 205 48 335 60C435 66 513 134 497 198
      C486 252 433 218 405 249C380 279 451 322 397 365C349 406 250 401 166 379C101 362 63 303 81 223Z`);
    fill(p, node, pale(leaf, .63));
    p.save(); p.clip(node);
    bloom(p, 222, 314, 198, 115, leaf, .4, 3);
    bloom(p, 411, 125, 161, 67, C.membrane, .35, 6);
    bloom(p, 358, 232, 103, 124, C.card, .82, 71);
    line(p, "M123 245Q256 287 427 246M240 273L303 334M303 264Q319 219 372 148M364 255L460 177", wash(leaf, .51), 27);
    const rng = brushRandom(731);
    for (let i = 0; i < 2100; i++) {
      dot(p, 65 + rng() * 435, 53 + rng() * 342, 1 + rng() * 2, wash(blue, rng() * .33));
    }
    for (const [x, y, r] of [[421, 162, 47], [337, 122, 39], [152, 192, 29], [148, 270, 44],
      [214, 331, 33], [278, 337, 24], [349, 323, 39], [253, 201, 84]]) {
      const shell = oval(x, y, r, .91 * r, -.36);
      fill(p, shell, pale(C.membrane, .35));
      line(p, shell, wash(blue, .63), 1.6);
      p.save(); p.clip(shell);
      bloom(p, x - r / 6, y + r / 6, r, r, C.machine, .46, r);
      for (let j = 0; j < 2.4 * r; j++) dot(p, x + r * (rng() * 2 - 1), y + r * (rng() * 2 - 1),
        1.1 + rng() * 2, wash(C.ink, rng() * .56));
      fill(p, oval(x, y, r * .8, r * .7, -.35), pale(C.water, .46));
      bloom(p, x + r * .2, y - r * .35, .84 * r, .52 * r, C.membrane, .22, r * 3);
      // In section most follicles show a paler, densely cellular centre.
      if (r < 80) {
        for (let j = 1; j < r * 1.7; j++) {
          const a = j * 2.41 + .51 * rng(), z = Math.sqrt(j / (r * 1.7)) * r * .68;
          const u = x + z * cos(a), v = y + z * sin(a) * .91;
          dot(p, u, v, 1.2 + rng() * 2, wash(blue, .1 + rng() * .28));
          dot(p, u - 1, v + 1, 1.3, wash(C.machine, .33));
        }
      }
      p.restore();
    }
    line(p, node, wash(blue, .52), 24);
    line(p, node, pale(leaf, .61), 16);
    line(p, node, wash(blue, .37), 8);
    grain(p, node, .83);
    p.restore();
    line(p, node, edge(leaf), 2.4);
    hatch(p, node, new Path2D("M80 269Q94 375 262 384M85 269Q100 372 258 379M90 269Q104 368 247 373M448 114Q486 139 489 187M444 117Q482 142 484 185"), blue);
    for (const [d, dye] of [
      ["M577 237Q515 216 433 238Q379 253 337 204M396 237Q355 242 314 299", C.membrane],
      ["M571 252Q505 227 423 252Q373 272 314 242M392 257L363 291", rose],
    ]) {
      line(p, d, edge(dye), 10);
      line(p, d, pale(dye, .35), 7);
    }
  }));
}

// The profile is the course's trace of the CC0 photograph PxHere 750431.
export function neck(c: Pen, t: number, open: number, gather: number, enter: number) {
  camera(c, lerp(480, 603, enter), lerp(270, 218, enter), 1 + enter * 3, () => {
    reader(c, 162, -13, 1.09);
    const x = 230, y = 357;
    line(c, "M195 456Q213 395 203 375T230 357L252 351M204 376L187 328", C.water, 4);
    for (const [a, b] of [[198, 435], [206, 395], [188, 336], [204, 368], [252, 351], [x, y]]) {
      const bean = oval(a, b, a === x ? 12 : 7, a === x ? 8 : 5, -.55);
      fill(c, bean, a === x ? C.energy : pale(leaf, .51)); line(c, bean, C.ink, 1.2);
    }
    ring(c, x, y, 20, 19, open, C.paper);
    faded(c, open, () => {
      drawn(c, "M250 356L466 281M247 368L518 396", 340, open, C.inkSoft, 1.2);
      c.drawImage(lymph(), 350, 17, 600, 440);
      faded(c, gather, () => {
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4 + .06 * sin(t + i), r = Math.sqrt(i) * (20 - 6 * gather);
          bCell(c, 603 + r * cos(a), 218 + .91 * r * sin(a), 15 + 3 * sin(i), { t: t + i });
        }
      });
    });
  });
  say(c, tr("淋巴结", "Lymph node"), 638, 456, { weight: 650, size: 29, alpha: open * (1 - ease(enter, 0, .18)) });
}

// Both targets travel the same distance. A bound Y follows the pull.
export function grip(c: Pen, t: number, x: number, y: number, size: number, loose: boolean, pull = 0) {
  const radius = .15 * size;
  c.save();
  c.translate(x, y + 2 * sin(t));
  c.rotate(.93);
  const stretch = 89 * pull;
  socket(c, radius, loose ? 0 : -stretch, 0);
  hapten(c, 0, -stretch, radius);
  c.restore();
}

// Follow the same right arm back to the virus before the rabbit experiment.
export function firstKey(c: Pen, t: number) {
  const a = .73 + .052 * sin(1.4 * t + 1);
  const size = 307;
  c.save();
  c.translate(480, 270);
  c.rotate(-.13);
  antibody(c, 0, 0, size, { t });
  c.translate(.07 * size, -.03 * size);
  c.rotate(a);
  antigen(c, 0, -.51 * size - 29 * (.5 + .5 * sin(2.8 * t)), size * .24, { t });
  c.restore();
}

export function calendar(c: Pen, x: number, week: number, k: number) {
  faded(c, k, () => {
    c.translate(x, 423 + 8 * (1 - k));
    c.drawImage(cached("week", () => plate(170, 94, p => {
      const page = new Path2D("M9 14H161V84Q152 88 134 86H9Z");
      fill(p, page, C.card);
      line(p, "M9 88Q62 91 163 88M13 91H160", C.dead, 1);
      p.save(); p.clip(page);
      bloom(p, 127, 81, 112, 35, C.energy, .13, 12);
      p.fillStyle = rose; p.fillRect(9, 14, 152, 16);
      grain(p, page, .5);
      p.restore();
      line(p, page, C.inkSoft, 1.5);
      for (const u of [32, 138]) {
        dot(p, u, 22, 4.7, C.ink);
        const d = `M${u - 8} 13q0-21 8-6v15`;
        line(p, d, C.ink, 4); line(p, d, C.card, 1.9);
      }
    })), -85, -47, 170, 94);
    say(c, tr(`第 ${week} 周`, `Week ${week}`), 0, 10, { size: 31, weight: 700, halo: false });
  });
}

// Keep the same membrane, nuclei and surface Y's as the shared lymphocyte
// through the brief interval when the daughters still share a waist.
export function divide(c: Pen, t: number, x: number, y: number, size: number, split: number) {
  const first = ease(split, 0, .1), separate = ease(split, .87, .13);
  if (!first) return bCell(c, x, y, size, { t, tip: "step" });
  const { neck, gap } = fission(split);
  const radius = lerp(48, 34, split), shift = (34 + gap) * split;
  faded(c, 1 - separate, () => {
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    const shape = lobes(radius + shift, radius, neck, gap, 0, true);
    surface(c, shape, 80, 54, pale(C.membrane, .63));
    rim(c, shape);
    // The two copies of the nucleus separate before the outer envelope.
    const k = ease(split, 0, .74);
    const core = lobes(radius * .71 + shift, radius * .69, k, Math.max(0, shift - radius * .69), 0, true);
    surface(c, core, 60, 39, pale(C.membrane, .19));
    line(c, core, blue, 1.3);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const a = PI / 6 * i;
        // Only the exposed half of each lobe carries keys. A key in the
        // cleft would come free as the membrane folds towards the centre.
        if (s * sin(a) < -.01) continue;
        const alpha = i === 0 || i === 6 ? .5 + .5 * ease(shift, 0, 8) : 1;
        const r = i % 2 ? .43 : .81;
        dot(c, s * shift + r * radius * sin(a), -r * radius * cos(a), 1 + i % 3 * .5, wash(C.ink, .56 * alpha));
        antibody(c, s * shift + radius * 1.14 * sin(a), -radius * 1.1 * cos(a), radius * .46,
          { t: t + i, angle: a, alpha, tip: "step" });
      }
    }
  });
  faded(c, 1 - first, () => bCell(c, x, y, size, { t, tip: "step" }));
  faded(c, separate, () => {
    for (const s of [-1, 1]) bCell(c, x + s * .39 * size, y,
      size * .7, { t: t + s, tip: "step" });
  });
}

// Gold caps tie the binding face to the particles in the dish.
// At dish scale print the entire particle once.
export function particle(c: Pen, t: number, x: number, y: number, size: number, alpha = 1) {
  faded(c, alpha, () => {
    c.translate(x, y);
    c.rotate(t * .17);
    const tile = cached("viral-particle", () => plate(128, 128, q => {
      q.translate(64, 64);
      virus(q, 0, 0, 80);
      fill(q, oval(0, 0, 34), wash(C.energy, .49));
      for (let i = 0; i < 8; i++) {
        const cap = oval(0, -51, 6.8, 5.4);
        fill(q, cap, C.energy); line(q, cap, edge(C.energy), 1.5);
        q.rotate(PI / 4);
      }
    }));
    c.drawImage(tile, -.8 * size, -.8 * size, size * 1.6, size * 1.6);
  });
}
