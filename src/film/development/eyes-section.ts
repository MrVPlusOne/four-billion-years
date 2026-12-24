// A slice through a row of facets. Each lens has its own cone and its
// own group of photoreceptors. Only the cells in the section are visible.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, ground, mix, say, wash } from "../kit";

const lake = mix(C.selfish, C.ink, .38), rose = mix(C.selfish, C.paper, .56);
const cool = mix(C.water, C.membrane, .26), edge = mix(C.membrane, C.ink, .59);
const amber = mix(C.energy, C.proton, .28);

const row = () => cached("cut facets", () => plate(960, 540, c => {
  for (let i = -3; i <= 2; i++) {
    c.save();
    c.translate(361, 1080); c.rotate(.139 * i); c.translate(0, -940);
    const wall = new Path2D("M-65 4Q-63 125-46 281Q-32 316 0 316Q33 316 46 281Q62 125 65 4Z");
    fill(c, wall, C.selfish);
    c.save();
    c.clip(wall);
    bloom(c, -41, 91, 55, 177, lake, .69, 8);
    bloom(c, 41, 183, 35, 153, rose, .69, 9);
    line(c, "M-60 23L-45 201M-55 57L-43 197M61 38L53 112", rose, 1.1);
    grain(c, wall, .82);
    c.restore();
    line(c, wall, lake, 2.2);
    const cone = new Path2D("M-53 21Q-47 67-22 105Q0 116 22 105Q47 67 53 21Z");
    fill(c, cone, C.water);
    line(c, cone, lake, 2);
    fill(c, "M-53 21Q-47 67-22 105Q-31 63-29 30Z", cool);
    line(c, "M-25 31Q-17 62-10 100M29 31Q17 63 10 100", wash(C.membrane, .57), 1.6);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      const cell = new Path2D("M8 104Q22 77 42 110C58 150 43 251 32 280C21 316 22 350 29 416L20 416Q18 332 10 291Q3 199 8 104Z");
      fill(c, cell, cool);
      c.save(); c.clip(cell);
      bloom(c, 32, 246, 36, 66, C.membrane, .42, 29);
      bloom(c, 21, 137, 16, 64, C.paper, .64, 43);
      grain(c, cell, .65);
      c.restore();
      line(c, cell, edge, 1.7);
      line(c, "M17 127Q15 158 19 199M20 126Q19 157 22 196", wash(C.membrane, .53), 1.3);
      for (let y = 109; y < 204; y += 3) line(c, `M2 ${y}l13 -1.7`, edge, 1.5);
      c.restore();
    }
    const lens = new Path2D("M-65 5Q-58-39 0-42Q56-41 65 5Q49 34 0 35Q-55 32-65 5Z");
    fill(c, lens, rose);
    c.save(); c.clip(lens);
    bloom(c, 34, 14, 86, 25, C.selfish, .85, 11);
    bloom(c, -40, -12, 35, 25, C.paper, .59, 23);
    grain(c, lens, .6);
    c.restore();
    line(c, lens, lake, 2.4);
    line(c, "M-53-6Q-11-42 41-20M-55 15Q-30 27 8 26", wash(C.card, .83), 3);
    fill(c, oval(-26, -19, 11, 5, -.36), C.card);
    c.restore();
  }
}));

/** Trace light through the central lens into the sensitive borders of its cells. */
export function section(c: Pen, t: number, inside: number, sensitive: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  c.drawImage(row(), 0, 0, 960, 540);
  for (let i = -3; i <= 2; i++) {
    c.save();
    c.translate(361, 1080); c.rotate(.139 * i); c.translate(0, -940);
    for (const s of [-1, 1]) nucleus(c, s * 25, 235 + 9 * s, 24, { t });
    c.restore();
  }
  const enter = clamp((t - inside) / Math.max(.45, sensitive - inside));
  for (const x of [331, 361, 391]) {
    const d = `M${x} -5V141L361 256`;
    c.save();
    c.setLineDash([267 * enter, 540]);
    line(c, d, wash(C.card, .91), 7);
    line(c, d, amber, 4);
    c.restore();
  }
  const lit = ease(t, sensitive, .39);
  faded(c, lit, () => {
    fill(c, "M355 250Q361 238 367 250L363 344L359 344Z", wash(C.energy, .74));
    for (let j = 0; j < 31; j++) {
      const y = 249 + 3 * j;
      line(c, `M346 ${y}l13 1M376 ${y}l-13 1`, C.energy, 2);
    }
    const path = "M393 314L466 275H696";
    line(c, path, C.paper, 7); line(c, path, C.ink, 2);
    const words = tr("感光细胞", "Light-sensing\ncells").split("\n");
    words.forEach((w, i) => say(c, w, 708, 275 + (i - (words.length - 1) / 2) * 38,
      { size: 29, align: "left", weight: 650 }));
  });
}
