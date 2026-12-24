import { drawCell } from "../../sims/fate-valleys-art";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../../sims/symbiosis-art";
import { C, cached, faded, ground, mix, say, wash } from "../kit";

const brass = mix(C.energy, C.proton, .24);
const blue = mix(C.membrane, C.ink, .28);

/** A living version of the amber ball in the course's valley figure. */
export function ball(c: Pen, x: number, y: number, r: number, roll: number, t: number) {
  const shell = cached("cell", () => plate(136, 136, q => {
    const skin = new Path2D();
    skin.arc(68, 68, 62, 0, Math.PI * 2);
    fill(q, skin, mix(C.energy, C.paper, .16));
    q.save(); q.clip(skin);
    bloom(q, 37, 30, 54, 46, C.paper, .89, 5);
    bloom(q, 95, 115, 80, 52, C.proton, .53, 28);
    bloom(q, 99, 99, 59, 37, C.energy, .47, 3);
    grain(q, skin, .66);
    const cuts = new Path2D();
    for (let i = 0; i < 6; i++) {
      const a = -.17 + .13 * i, s = 58 - 2.7 * i;
      cuts.moveTo(68 + s * Math.cos(a), 68 + s * Math.sin(a));
      cuts.arc(68, 68, s, a, 2.31 - .18 * i);
    }
    line(q, cuts, wash(C.ink, .42), .85);
    q.restore();
    line(q, skin, C.paper, 8);
    line(q, skin, blue, 3.6);
  }));
  c.drawImage(shell, x - 1.1 * r, y - 1.1 * r, r * 2.2, r * 2.2);
  c.save();
  c.translate(x, y); c.scale(r / 62, r / 62); c.rotate(roll);
  const rand = brushRandom(8);
  for (let i = 0; i < 50; i++) {
    const a = i * 2.4, d = 52 * Math.sqrt(rand());
    dot(c, d * Math.cos(a), d * Math.sin(a), .5 + 2 * rand(), i % 3 ? wash(C.ink, .24) : wash(C.paper, .8));
  }
  nucleus(c, -9 + Math.sin(t), 5 + 1.7 * Math.sin(1.2 * t), 25);
  c.restore();
}

export function name(c: Pen, text: string, x: number, y: number, opacity: number, size = 26) {
  faded(c, opacity, () => {
    const style = { size, weight: 650, halo: false };
    const width = say(c, text, x, y, { ...style, alpha: 0 });
    const patch = new Path2D();
    patch.roundRect(x - width / 2 - 15, y - size * .78, width + 30, size * 1.55, size * .62);
    fill(c, patch, wash(C.paper, .95));
    say(c, text, x, y, style);
  });
}

/** Fibroblast and nerve use the ink silhouettes from the valley figure. */
export function tissue(c: Pen, type: "skin" | "nerve" | "muscle", x: number, y: number, width: number) {
  const tile = cached(type, () => plate(200, 100, q => {
    if (type !== "muscle") {
      q.scale(2, 2);
      drawCell(q, 50, 25, type === "skin" ? -1 : 1, blue);
      return;
    }
    const body = new Path2D("M6 39Q75 23 179 23C199 23 197 59 185 63Q123 76 16 75Q3 71 6 39Z");
    const colour = mix(C.selfish, C.proton, .38);
    fill(q, body, mix(colour, C.paper, .43));
    q.save(); q.clip(body);
    bloom(q, 89, 62, 95, 20, colour, .62, 7);
    bloom(q, 52, 27, 117, 14, C.paper, .48, 2);
    q.restore();
    const cuts = new Path2D();
    for (let i = 11; i < 184; i += 9) {
      cuts.moveTo(i, 20); cuts.quadraticCurveTo(i + 7, 47, i + 1, 78);
    }
    hatch(q, body, cuts, C.ink);
    for (let i = 0; i < 5; i++) line(q, `M9 ${45 + i * 6}Q73 ${33 + i * 9} 182 ${30 + i * 7}`, wash(C.paper, .63), 2);
    for (const [px, py] of [[44, 40], [91, 65], [148, 30]]) {
      q.beginPath(); q.ellipse(px, py, 9, 3.5, -.12, 0, 7);
      q.fillStyle = blue; q.fill();
    }
    grain(q, body, .46);
    line(q, body, C.inkSoft, 1.8);
  }));
  c.drawImage(tile, x - width / 2, y - width / 4, width, width / 2);
}

/** A warded key. Both the bow and the cuts distinguish candidate proteins. */
export function key(c: Pen, x: number, y: number, size: number, id: number, tilt = 0) {
  const tile = cached("key" + id, () => plate(56, 110, q => {
    const shape = new Path2D(), n = [28, 4, 6, 8][id % 4];
    for (let i = 0; i <= n; i++) {
      const a = i * Math.PI * 2 / n;
      const r = n === 8 && i % 2 ? 16 : 20;
      shape.lineTo(26 + r * Math.cos(a), 25 + r * Math.sin(a));
    }
    shape.closePath();
    shape.moveTo(35, 25);
    shape.arc(26, 25, 9, 0, -Math.PI * 2, true);
    const teeth = Math.floor(id / 4);
    const bit = new Path2D(`M21 44V100Q26 106 31 100V96H${42 + teeth}V89H37V${84 - teeth}H${46 - teeth}V73H31V44Z`);
    for (const d of [bit, shape]) {
      fill(q, d, mix(C.machine, C.paper, .26));
      q.save(); q.clip(d);
      bloom(q, 32, 75, 8, 69, C.ink, .43, 4);
      bloom(q, 13, 12, 19, 18, C.paper, .7, 8);
      q.restore();
      grain(q, d, .48); line(q, d, C.ink, 2.15);
    }
    fill(q, "M16 40H36V47H16Z", brass);
    line(q, "M16 40H36V47H16ZM24 50V98M16 51H36", C.ink, 1.7);
  }));
  c.save(); c.translate(x, y); c.rotate(tilt);
  c.drawImage(tile, -size * .26, -size * .5, size * .56, size * 1.1);
  c.restore();
}

// The pegboard seen in the selection is also the back of the key cupboard.
const wood = mix(C.proton, C.ink, .48);
const honey = mix(brass, C.paper, .49);
function timber(c: Pen, w: number, h: number) {
  const random = brushRandom(513);
  const oak = new Path2D();
  oak.rect(0, 0, w, h);
  fill(c, oak, mix(wood, honey, .68));
  c.save(); c.clip(oak);
  bloom(c, w * .9, h * .74, w * .74, h * .44, wood, .37, 88);
  bloom(c, w * .32, h * .23, w * .41, h * .65, honey, .63, 2);
  const veins = new Path2D();
  for (let x = 0; x < w; x += 1 + 4 * random()) {
    const y = random() * h - h * .4;
    veins.moveTo(x, y);
    veins.bezierCurveTo(x - 5, y + 43, x + random() * 22 - 10, y + h * .33, x, y + random() * h);
  }
  line(c, veins, wash(wood, .31), 1);
  grain(c, oak, .72);
  c.restore();
  line(c, oak, C.inkSoft, 3);
}

export const hook = (i: number): [number, number] => [193 + 82 * (i % 8), 139 + 128 * Math.floor(i / 8)];

export function board(c: Pen) {
  const rack = cached("cabinet", () => plate(744, 460, q => {
    q.translate(12, 5);
    timber(q, 720, 450);
    const liner = new Path2D();
    liner.rect(20, 20, 680, 410);
    fill(q, liner, mix(C.paper, C.machine, .19));
    q.save(); q.clip(liner);
    bloom(q, 251, 153, 360, 183, C.paper, .89, 47);
    bloom(q, 605, 387, 340, 155, C.machine, .16, 18);
    grain(q, liner, .55);
    q.restore();
    line(q, liner, wood, 2.4);
    line(q, "M20 20H700V430", wash(wood, .42), 9);
    line(q, "M10 10H710V440H10ZM0 0L20 20M700 20L720 0M0 450L20 430M700 430L720 450", wood, 1);
    for (let i = 0; i < 24; i++) {
      const [x, y] = hook(i);
      dot(q, x - 120, y - 72, 6.5, wood);
      dot(q, x - 121, y - 74, 4, honey);
    }
  }));
  c.drawImage(rack, 108, 37, 744, 460);
}

function door() {
  return plate(365, 454, q => {
    q.translate(2, 2);
    timber(q, 360, 450);
    const panel = new Path2D("M28 44Q180 -3 332 44V407Q179 450 28 407Z");
    fill(q, panel, wash(wood, .22));
    line(q, panel, wood, 7);
    line(q, panel, honey, 2);
    line(q, "M41 54Q180 10 319 54V395Q180 435 41 395Z", wood, 1);
    for (const y of [74, 355]) {
      q.save(); q.translate(0, y);
      const hinge = "M0 0H37L51 10L37 20H0Z";
      fill(q, hinge, C.machine); line(q, hinge, C.inkSoft, 2);
      dot(q, 31, 10, 3, C.ink);
      q.restore();
    }
  });
}

export function doors(c: Pen, open: number) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(480 + side * 360, 42);
    c.transform(-side * Math.cos(open * 1.87), -.075 * Math.sin(open * 1.87), 0, 1, 0, 0);
    c.drawImage(cached("door", door), -2, -2, 365, 454);
    const escutcheon = new Path2D("M243 163C263 176 281 154 301 184Q317 207 299 257Q281 294 243 307Q202 289 188 257Q169 205 187 184C207 154 228 176 243 163Z");
    if (side === 1) {
      fill(c, escutcheon, brass); line(c, escutcheon, wood, 4);
      for (const s of [1, -1]) {
        dot(c, 243 + 39 * s, 196, 3.5, wood);
        dot(c, 243 + 26 * s, 260, 3.5, wood);
      }
      fill(c, "M234 226A20 20 0 1 1 252 226L261 263H225Z", C.ink);
    }
    c.restore();
  }
}

/** A single dark animal pole above a pale, yolky vegetal hemisphere. */
export function frogEgg(c: Pen, x: number, y: number, t: number) {
  const egg = cached("egg", () => plate(236, 236, q => {
    const shell = new Path2D(), cell = new Path2D();
    shell.arc(118, 118, 114, 0, Math.PI * 2);
    cell.arc(118, 118, 102, 0, Math.PI * 2);
    fill(q, shell, wash(C.water, .7));
    line(q, shell, C.machine, 1.5);
    fill(q, cell, mix(C.energy, C.paper, .76));
    q.save(); q.clip(cell);
    bloom(q, 146, 184, 108, 55, brass, .42, 573);
    const cap = new Path2D("M8 85C37 197 208 177 226 79L223 0H7Z");
    fill(q, cap, mix(C.ink, wood, .38));
    q.save(); q.clip(cap);
    bloom(q, 106, 132, 105, 60, C.ink, .64, 89);
    bloom(q, 163, 55, 69, 52, C.machine, .33, 6);
    bloom(q, 45, 40, 47, 40, honey, .33, 24);
    q.restore();
    const rand = brushRandom(42);
    for (let i = 0; i < 1830; i++) {
      const px = rand() * 236, py = rand() * 236;
      dot(q, px, py, .22 + rand() ** 2 * 1.65, rand() > .6 ? wash(C.paper, .19) : wash(wood, .26));
    }
    grain(q, cell, .82);
    q.restore();
    line(q, cell, C.inkSoft, 1.8);
    for (let i = 0; i < 4; i++) {
      const path = new Path2D();
      path.arc(118, 118, 98 - 3.3 * i, .24 + .2 * i, 2.76 - i * .16);
      line(q, path, wash(wood, .66), .7);
    }
  }));
  c.drawImage(egg, x - 118, y - 118, 236, 236);
  nucleus(c, x - 11 + Math.sin(t), y - 24, 23);
}

export function dish(c: Pen, x: number, y: number, t: number) {
  const rim = new Path2D();
  rim.arc(x, y, 113, 0, 2 * Math.PI);
  fill(c, rim, C.water); line(c, rim, C.machine, 2.1);
  const inside = new Path2D();
  inside.arc(x, y, 105, 0, 2 * Math.PI);
  line(c, inside, C.machine, 1.3);
  c.save(); c.clip(inside);
  const rand = brushRandom(367);
  for (let i = -2; i < 3; i++) {
    for (let j = -1; j < 2; j++) {
      const dx = rand() * 38 - 19, dy = 6 * Math.sin(j * 4 + i * 9);
      if (i * i + j * j < 2) continue;
      tissue(c, "skin", x + j * 81 + dx, y + i * 40 + dy, 81 + rand() * 45);
    }
  }
  for (const [i, j, r] of [[16, -40, 22], [-31, -28, 24], [57, -13, 22], [8, 9, 27], [-50, 16, 20], [-22, 52, 21], [51, 38, 24]])
    ball(c, x + i + Math.sin(t + j), y + j, r, i, t);
  c.restore();
}

/** A pressed laurel on a gold disc, one for each scientist. */
export function medal(c: Pen, x: number, y: number) {
  const tile = cached("medal", () => plate(138, 138, q => {
    const metal = new Path2D();
    metal.arc(69, 69, 65, 0, 7);
    fill(q, metal, C.energy);
    q.save(); q.clip(metal);
    bloom(q, 49, 23, 61, 39, C.paper, .55, 34);
    bloom(q, 107, 101, 83, 36, C.proton, .34, 93);
    grain(q, metal, .61);
    q.restore();
    line(q, metal, wood, 2.1);
    q.translate(69, 69);
    for (const [r, ink] of [[61, honey], [56, wood], [54, honey]] as const) {
      const band = new Path2D();
      band.arc(0, 0, r, 0, 7);
      line(q, band, ink, 1.4);
    }
    for (const side of [-1, 1]) {
      q.save(); q.scale(side, 1);
      line(q, "M-10 42Q50 33 26 -25", wood, 2);
      for (let i = 0; i < 8; i++) {
        q.save(); q.rotate(-i * .35);
        const leaf = "M0 35Q5 19 19 20Q16 33 0 35ZM3 36Q16 34 21 43Q9 48 3 36Z";
        fill(q, leaf, mix(wood, brass, .42)); line(q, leaf, wood, .93);
        line(q, "M2 34L14 24M6 38L17 42", honey, 1.1);
        q.restore();
      }
      q.restore();
    }
  }));
  c.drawImage(tile, x - 62, y - 62, 124, 124);
}

export function locks(c: Pen) {
  const panel = cached("locks", () => plate(960, 540, q => {
    q.drawImage(ground("earth"), 0, 0, 960, 540);
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 4; j++) {
        q.save();
        q.translate(438 + i * 104, 15 + j * 132);
        timber(q, 91, 113);
        line(q, "M8 8H83V105H8Z", wood, 1.45);
        dot(q, 45, 56, 28, brass);
        dot(q, 45, 56, 25, honey);
        fill(q, "M41 55A10 10 0 1 1 49 55L55 72H35Z", C.ink);
        q.restore();
      }
    }
  }));
  c.drawImage(panel, 0, 0, 960, 540);
}
