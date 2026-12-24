// The receiving membrane, in section. The outside pockets catch the violet transmitter.
// In the second pore the two lower lips can touch even with the plug lifted out.
import { tr } from "../../i18n";
import { bloom, brushRandom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blue, edge, oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { keyline, part } from "../membrane-art";

import { messenger } from "./synapse";

export const FIRST = 303, SECOND = 683, LEVEL = 288;
export const sites = [FIRST - 181, FIRST, FIRST + 181];
const amber = edge(C.energy);

function lip(second: boolean) {
  return cached(second ? "plugged-lip" : "lip", () => plate(100, 224, p => {
    p.translate(4, 124);
    const ink = second ? mix(C.machine, C.ink, .35) : mix(C.machine, C.membrane, .26);
    const body = new Path2D(second
      ? "M24 -88Q24 -113 39 -112C37 -90 70 -88 69 -111Q91 -109 83 -78C82 -59 62 -61 65 -41C58 -23 76 -9 62 16Q68 44 53 51Q60 78 37 83C17 89 19 59 8 54Q0 52 0 39V19C0 9 17 10 19 -13Q21 -59 24 -88Z"
      : "M16 -86Q19 -103 25 -99C24 -80 54 -78 55 -100Q72 -95 68 -76Q69 -62 53 -48C54 -25 64 -11 55 10Q62 37 47 48C43 62 51 68 35 72Q15 77 10 54Q0 47 0 21C-2 -9 15 -28 13 -51Q8 -70 16 -86Z");
    part(p, v => v * 1.2, body, [0, -112, 85, 86], ink, second ? 62 : 79);
    p.save();
    p.clip(body);
    const fold = second ? "M76 -77Q48 -73 42 -52C36 -24 48 6 26 24Q14 57 34 84"
      : "M65 -69Q33 -66 29 -42C24 -17 5 17 21 48Q31 60 32 80";
    line(p, fold, wash(C.ink, .16), 19);
    line(p, fold, wash(C.card, .57), 5);
    line(p, fold, wash(keyline, .87), 1.15);
    for (let i = 0; i < 9; i++) {
      const dx = 3.2 * i;
      line(p, `M${25 + dx} 68q14 -14 6 -32M${39 + dx} -30q8 12 0 30`, wash(keyline, .71), .84);
    }
    line(p, "M6 40Q2 24 10 13M21 -77Q29 -66 43 -71M23 -43Q18 -9 11 4", wash(C.paper, .73), 2.1);
    // The constriction below the plug is the part that remains shut with food alone.
    if (second) {
      const toe = "M-1 18Q3 12 17 14Q26 33 11 52L-1 49Z";
      fill(p, toe, wash(keyline, .48));
      line(p, "M0 15Q10 12 17 14Q26 33 11 52", wash(C.water, .7), 1.7);
      line(p, "M0 23L12 20M0 29L14 25M0 35L14 31M0 41L12 38", wash(C.paper, .57), 1);
    }
    p.restore();
    line(p, second ? "M39 -112C37 -90 70 -88 69 -111" : "M25 -99C24 -80 54 -78 55 -100", keyline, 3);
  }));
}

function gate(c: Pen, x: number, y: number, open: number, second = false) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x + 18 * open * side, y);
    c.scale(side, 1);
    c.drawImage(lip(second), -4, -124, 100, 224);
    c.restore();
  }
}

/** The upper nerve ending continues off the page. */
export function terminal(c: Pen, t: number, dock: number, travel: number) {
  // The docked vesicle opens into the cleft. The dimple flattens as the last
  // of the five particles leaves, exposing the original surface again.
  const depth = 55 * dock * (1 - ease(travel, .29, .53));
  const shape = new Path2D(`M-30 -30H990V32C810 92 628 81 515 89
    C482 90 504 ${90 - depth} 463 ${90 - depth}
    C422 ${90 - depth} 444 91 411 91Q195 94 -30 86Z`);
  c.save();
  c.clip(shape);
  c.drawImage(cached("terminal", () => plate(960, 114, p => {
    const sheet = new Path2D("M0 0H960V114H0Z");
    fill(p, sheet, mix(C.water, C.membrane, .24));
    bloom(p, 714, 64, 366, 69, C.membrane, .27, 19);
    bloom(p, 99, 22, 339, 77, C.paper, .58, 4);
    grain(p, sheet, .45);
  })), 0, 0, 960, 114);
  line(c, shape, wash(C.membrane, .22), 23);
  c.restore();
  line(c, shape, blue, 6);
  line(c, shape, C.water, 2.4);
  for (const [i, x] of [257, 357, 463, 614, 752, 858].entries()) {
    const y = (i % 2 ? 9 : 34) + 5 * Math.cos(.9 * t + 2 * i) + (i === 2 ? dock * 22 : 0);
    faded(c, i === 2 ? 1 - dock : .68, () => {
      const bag = oval(x, y, 33, 32);
      fill(c, bag, C.water);
      line(c, bag, blue, 3);
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * .4 + .24 * Math.sin(2 * t + i);
        messenger(c, x + 16 * Math.sin(a), y + 16 * Math.cos(a), 7.5);
      }
    });
  }
}

/** Open as much space as the rising channel occupies, leaving its neighbours still. */
export function receiving(c: Pen, t: number, open: number, second: number, insert: number[], high: number) {
  const fresh = [sites[0], sites[2]];
  c.drawImage(cached("inside", () => plate(960, 260, p => {
    p.fillStyle = C.water;
    p.fillRect(0, 0, 960, 260);
    bloom(p, 161, 125, 416, 156, C.membrane, .15, 1);
    bloom(p, 806, 227, 327, 203, C.membrane, .16, 91);
    grain(p, new Path2D("M0 0H960V260H0Z"), .25);
  })), 0, LEVEL, 960, 260);
  faded(c, high, () => {
    fill(c, "M0 288H960V540H0Z", wash(C.energy, .21));
    bloom(c, 692, 352, 275, 70, C.energy, .29, 10);
  });
  const gaps: [number, number][] = [[FIRST - 46, FIRST + 46], [SECOND - 55, SECOND + 55]];
  insert.forEach((v, i) => {
    const r = 46 * ease(v, .4, .34);
    if (r > 0) gaps.push([fresh[i] - r, fresh[i] + r]);
  });
  membrane(c, { x0: -50, x1: 1010, thick: 98, y: LEVEL, t, gaps });
  gate(c, FIRST, LEVEL, open);
  gate(c, SECOND, LEVEL, second, true);
  insert.forEach((v, i) => faded(c, ease(v, 0, .075), () => {
    c.translate(fresh[i], LEVEL + (1 - v) * 155);
    const size = .51 + .49 * v;
    c.scale(size, size);
    gate(c, 0, 0, open);
  }));
}

export function plug(c: Pen, lift: number, label: number) {
  // Through the vestibule, then aside, leaving room for calcium.
  const x = SECOND + 91 * ease(lift, .68, .32), y = LEVEL - 14 - 146 * clamp(lift / .82);
  dot(c, x, y, 23, C.paper);
  c.drawImage(cached("magnesium", () => disc(C.dead, "hatched")), x - 22, y - 22, 44, 44);
  line(c, oval(x, y, 20), C.ink, 2.8);
  faded(c, label, () => {
    const d = `M${x + 21} ${y}L821 197`;
    line(c, d, C.paper, 5);
    line(c, d, C.ink, 1.7);
    say(c, tr("塞子", "Plug"), 866, 198, { size: 25, weight: 640 });
  });
}

export function signal(c: Pen, t: number, travel: number, open: number, second: number, trained: boolean, label: number) {
  // Same five molecules on each release. Two which used to drift past now find pockets.
  const targets = [
    [sites[0], trained ? open : 0], [FIRST, open], [sites[2], trained ? open : 0], [SECOND, second], [573, 0],
  ];
  for (const [i, [x, gap]] of targets.entries()) {
    const bound = i === 1 || i === 3 || (trained && i < 3);
    const a = i * Math.PI * .4, leave = ease(travel, .014 * i, .42);
    const k = ease(travel, .18 + .022 * i, .73);
    const wobble = bound ? 10 * (1 - k) * leave : 17 * leave;
    const px = lerp(463 + 18 * Math.sin(a), x - (i === 3 ? 54 : 40) - gap * 18, k)
      + wobble * Math.sin(t * 3 + a);
    const py = lerp(lerp(59, 111, leave) + 15 * Math.cos(a), (i === 3 ? 178 : 190) - (bound ? 0 : 32 + i * 6), k)
      + .58 * wobble * Math.cos(t * 4 + i);
    messenger(c, px, py, 8 + 6 * k);
    if (i === 2) faded(c, label, () => {
      const angle = Math.atan2(182 - py, 470 - px);
      line(c, `M470 182L${px + 16 * Math.cos(angle)} ${py + 16 * Math.sin(angle)}`, C.ink, 1.5);
      say(c, tr("信号分子", "Signal"), 481, 201, { size: 23, weight: 610 });
    });
  }
}

export function bell(c: Pen, age: number) {
  c.save();
  c.translate(87, 52);
  c.scale(1.47, 1.47);
  c.rotate(.36 * Math.sin(12 * age) * Math.exp(-1.65 * age));
  line(c, oval(0, -22, 6), amber, 4);
  dot(c, -7 * Math.sin(12 * age) * Math.exp(-1.65 * age), 24, 6, amber);
  const metal = "M-29 19C-12 6 -26 -18 0 -19C26 -18 12 6 29 19Q0 25 -29 19Z";
  fill(c, metal, C.energy);
  line(c, metal, amber, 2.3);
  line(c, "M-15 9Q-9 0 -11 -7M-20 16Q0 19 20 16", mix(C.paper, C.energy, .32), 3);
  line(c, "M-34 -5Q-42 3 -37 12M34 -5Q42 3 37 12", blue, 2.6);
  c.restore();
}

export function bowl(c: Pen) {
  c.save();
  c.translate(91, 405); c.scale(1.35, 1.35); c.translate(-82, -411);
  const rand = brushRandom(29);
  for (let i = 0; i < 19; i++) {
    const x = 82 + (rand() - .5) * 60, y = 411 - (1 - Math.abs(x - 82) / 31) * 21 * rand();
    dot(c, x, y, 7, amber);
    dot(c, x - 1, y - 1, 4.9, mix(C.energy, C.proton, .48));
  }
  const shape = "M43 411H121Q119 435 103 440H61Q45 433 43 411Z";
  fill(c, shape, C.ok);
  line(c, shape, edge(C.ok), 2.2);
  line(c, "M49 417H115M55 430Q78 437 111 430", C.paper, 1.7);
  c.restore();
}
