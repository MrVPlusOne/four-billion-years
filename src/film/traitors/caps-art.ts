// A tally on the lock itself. The shackle can lift clear of the case while
// the number in its window stays still.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, chromosomePair } from "../cells";
import { edge, fission, lobes } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";

const brass = mix(C.energy, C.proton, .22);
const umber = mix(brass, C.ink, .65);
const steel = edge(C.machine);
const chalk = mix(brass, C.paper, .78);

function bow() {
  return cached("bow", () => plate(164, 210, c => {
    c.translate(82, 80);
    const loop = new Path2D("M-74 44V0A74 74 0 0 1 74 0V125H42V0A42 42 0 0 0-42 0V44Q-58 52-74 44Z");
    fill(c, loop, mix(C.machine, C.water, .34));
    c.save();
    c.clip(loop);
    bloom(c, 54, 37, 77, 96, steel, .55, 42);
    bloom(c, -37, -56, 81, 34, C.paper, .68, 29);
    grain(c, loop, .69);
    line(c, "M-66 50V-1A66 66 0 0 1 66-1V126", wash(C.paper, .61), 4);
    line(c, "M-52 43V0A52 52 0 0 1 52 0V129M-76 38Q-58 46-40 38", steel, 1.7);
    for (let i = 0; i < 18; i++) {
      line(c, "M42 1L56 -2", wash(steel, .67), .78);
      c.rotate(-.047);
    }
    c.restore();
    line(c, loop, C.ink, 2.3);
  }));
}

function casework() {
  return cached("casework", () => plate(240, 164, c => {
    c.translate(120, 82);
    const box = new Path2D("M-114-61Q-114-75-99-75H99Q114-75 114-61L110 47Q110 60 96 64Q0 86-96 64Q-110 60-110 47Z");
    fill(c, box, brass);
    c.save();
    c.clip(box);
    bloom(c, -75, -46, 165, 66, chalk, .78, 8);
    bloom(c, 76, 74, 153, 94, umber, .62, 15);
    grain(c, box, .76);
    line(c, box, wash(umber, .43), 15);
    line(c, "M-106-55Q-106-67-94-67H98M-106-52L-104 42", chalk, 3.3);
    line(c, "M-89 57Q-3 76 89 57M-88 53Q-3 72 80 55", umber, 1.2);
    for (let x = 29; x < 105; x += 3.6) line(c, `M${x} 68l12 -19`, wash(umber, .55), .94);
    c.restore();
    line(c, box, umber, 2.6);
    for (const x of [-96, 96]) for (const y of [-56, 45]) {
      dot(c, x, y, 6, umber);
      dot(c, x - .7, y - 1, 4, mix(chalk, brass, .5));
      line(c, `M${x - 3} ${y + 2}l5 -6`, umber, 1.3);
    }
    const window = new Path2D();
    window.roundRect(-82, -51, 164, 95, 9);
    fill(c, window, C.paper);
    line(c, window, umber, 4);
    line(c, "M-74-44H74M-74 36H74", wash(umber, .47), 1.3);
  }));
}

export function counter(c: Pen, x: number, y: number, scale: number, marks: string[], turn: number, open: number, reveal = 1) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.save();
  c.translate(58, -116 - 39 * open);
  c.rotate(.22 * open);
  c.drawImage(bow(), -140, -80, 164, 210);
  c.restore();
  c.drawImage(casework(), -120, -82, 240, 164);
  faded(c, 1 - ease(reveal, 0, .57), () => {
    dot(c, 0, -15, 19, steel);
    fill(c, "M-6-8L-13 24H13L6-8Z", steel);
  });
  faded(c, ease(reveal, .32, .68), () => {
    c.beginPath();
    c.rect(-78, -43, 156, 78);
    c.clip();
    for (let i = Math.floor(turn); i <= Math.ceil(turn); i++) {
      say(c, marks[i], 0, -4 + 87 * (i - turn), { size: 64, weight: 710, halo: false });
    }
  });
  line(c, "M-68 27L66 -32", wash(C.selfish, open), 7);
  c.restore();
}

// One of the two ribbons used in the shuffle film, at a scale where
// groups of the fine cross cuts show up as darker chromosome bands.
function ribbon() {
  return cached("single-chromosome", () => plate(530, 60, c => {
    chromosomePair(c, 265, 30 + .083 * 520, 520);
    for (const [i, w] of [[2, 13], [4, 12], [9, 38], [15, 12], [18, 18], [24, 33]]) {
      const x = 265 + 520 * .92 * (i / 28 - .5), y = 30 - 2.6 * Math.sin(i * 9 / 28);
      c.fillStyle = wash(edge(C.membrane), .68);
      c.fillRect(x - w / 2, y - 18, w, 36);
      line(c, `M${x - w / 2 + 2} ${y - 16}v29`, wash(C.paper, .6), 1.1);
    }
  }));
}

// Clip the run of repeats from the outside in. The remaining cross cuts
// keep their place and the rounded end follows the last one.
function end(c: Pen, length: number, gold: number) {
  const path = new Path2D(`M-7-19Q-7-26 0-26H${length}a26 26 0 0 1 0 52H0Q-7 26-7 19Z`);
  fill(c, path, mix(mix(C.membrane, C.paper, .45), C.energy, gold));
  c.save();
  c.clip(path);
  const stain = cached("end-wash", () => plate(170, 60, p => {
    bloom(p, 82, 51, 111, 21, C.ink, .23, 15);
    bloom(p, 44, 8, 149, 21, C.paper, .53, 73);
    grain(p, new Path2D("M0 0H170V60H0Z"), .82);
  }));
  c.drawImage(stain, -9, -30, 170, 60);
  const ink = mix(steel, umber, gold);
  for (let i = 6; i < length + 23; i += 15) {
    line(c, `M${i} -25q-8 25 0 50`, wash(ink, .8), 2);
    line(c, `M${i + 3} -21q-7 21 0 42`, wash(C.paper, .69), 1.6);
  }
  line(c, path, wash(ink, .3), 9);
  c.restore();
  line(c, path, ink, 2.8);
}

export function chromosome(c: Pen, length: number, gold: number, guide: number) {
  c.drawImage(ribbon(), -265, -30, 530, 60);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.translate(245, side === 1 ? -1 : 0);
    faded(c, guide, () => {
      fill(c, "M0 -26H115a26 26 0 0 1 0 52H0Z", wash(C.energy, .12));
      c.setLineDash([7, 6]);
      line(c, "M0 -26H115a26 26 0 0 1 0 52H0", wash(umber, .77), 2.4);
    });
    end(c, length, gold);
    c.restore();
  }
}

// Follow the descendants through successive divisions. When the furrow
// closes, the two lobes become the starting cells of the next generation.
function cell(c: Pen, t: number, size: number, divide: number, red: number) {
  animalCell(c, 0, 0, size, { t, divide });
  faded(c, red, () => {
    const { k, neck, gap } = fission(divide);
    const s = size / 100;
    c.scale(s * (1 + .007 * Math.sin(t)), s * (1 - .009 * Math.sin(t)));
    const path = lobes(50 + 24 * k, 45 - 11 * k, neck, gap, (1 - k) * (3.2 + 1.1 * Math.sin(t)), true);
    fill(c, path, wash(C.selfish, .43));
    line(c, path, C.selfish, 2.2);
  });
}

export function family(c: Pen, t: number, x: number, y: number, size: number, rounds: number, red = 0) {
  function split(d: number, i: number, branch: number) {
    const k = clamp(rounds - i);
    const next = ease(k, .72, .28);
    const angle = (i % 2 ? Math.PI / 2 : 0) + .1 * Math.sin(branch * 5.7);
    faded(c, 1 - next, () => {
      c.rotate(angle);
      cell(c, t + branch * 1.74, d, ease(k, 0, .74), red);
    });
    faded(c, next, () => {
      const spread = d * (.395 + .118 * ease(rounds, i + 1, .86));
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(sign * Math.cos(angle) * spread, sign * Math.sin(angle) * spread);
        split(d * .686, i + 1, 2 * branch + (sign > 0 ? 1 : 0));
        c.restore();
      }
    });
  }
  c.save();
  c.translate(x, y);
  split(size * lerp(1, .84, ease(rounds, .95, 1.19)), 0, 1);
  c.restore();
}
