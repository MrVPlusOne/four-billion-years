// The red loops win their own race. Now pull back far enough to see
// the fate of the entire vessel that carries them.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { animalCell, mitochondrion, nucleus } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { jostle, seat, skin, sparks, token, type Spot } from "../soup/bubbles-art";
import { family } from "./lottery-art";

const { PI, cos, sin } = Math;
const dark = mix(C.membrane, C.ink, .53);
const wood = mix(C.energy, C.selfish, .44);
const umber = mix(wood, C.ink, .64);
const waterline = 288;

function lake() {
  return cached("lake", () => plate(960, 540, c => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const random = brushRandom(285);
    bloom(c, 686, 46, 414, 170, C.energy, .14, 76);
    for (let i = 0; i < 3; i++) {
      const ridge = new Path2D();
      ridge.moveTo(-4, waterline + 2);
      for (let x = -4; x < 968; x += 4) {
        const height = 94 + 34 * sin(x * .012 + i * 5) + 9 * cos(x * .037 + i) + 3 * random();
        ridge.lineTo(x, waterline - (height - 28 * i) * (.35 + .65 * Math.abs(x - 470) / 480));
      }
      ridge.lineTo(968, waterline + 2);
      fill(c, ridge, wash(dark, .12 + .034 * i));
      grain(c, ridge, .17);
    }
    const lake = new Path2D();
    lake.rect(0, waterline, 960, 540 - waterline);
    c.save();
    c.clip(lake);
    c.drawImage(ground("deep"), 0, 0, 960, 540);
    bloom(c, 410, 550, 747, 180, dark, .28, 14);
    bloom(c, 880, 437, 365, 147, C.membrane, .23, 8);
    bloom(c, 115, 326, 294, 115, C.paper, .6, 9);
    for (let i = 0; i < 32; i++) {
      const x = 1020 * random(), y = waterline + random() * 250;
      bloom(c, x, y, 55 + random() * 230, 4 + random() * 16, i % 3 ? C.paper : dark, .12, 40 + i);
    }
    for (let i = 0; i < 215; i++) {
      const x = 1020 * random() - 40, y = waterline + random() ** 2 * 198;
      line(c, `M${x} ${y}q13 ${3 * random()} ${5 + 65 * random()} 0`, wash(i % 4 ? C.paper : dark, random() * .61), .6 + random() * 1.8);
    }
    grain(c, lake, .25);
    c.restore();
  }));
}

// A flat-bottomed wooden skiff. The top edge of the near plank hides
// the bottom of the cell, even when the bow goes under.
function hull(front: boolean) {
  return cached("skiff-" + front, () => plate(404, 114, p => {
    p.translate(200, 44);
    const lip = "M-189-16Q-106 8 63-3Q146-9 192-36";
    if (!front) {
      const back = new Path2D(lip + "Q121-17 37-21Q-80-26-189-16Z");
      fill(p, back, umber);
      line(p, back, C.ink, 2);
      line(p, "M-186-16Q-92-24 32-20Q131-16 190-35", wood, 4);
      return;
    }
    const side = new Path2D(lip + "Q174-4 129 41Q78 63-128 50Q-165 32-189-16Z");
    fill(p, side, mix(wood, C.paper, .24));
    p.save();
    p.clip(side);
    bloom(p, -139, 4, 117, 41, C.energy, .52, 71);
    bloom(p, 133, 13, 114, 73, umber, .56, 16);
    bloom(p, 4, 59, 245, 35, C.ink, .67, 8);
    const cuts = new Path2D();
    for (let i = -200; i < 210; i += 3.3) {
      cuts.moveTo(i, 62);
      cuts.lineTo(i + 25, 23 + 14 * sin(.04 * i) - 12 * cos(i));
    }
    hatch(p, side, cuts, wash(C.ink, .52));
    for (let i = 0; i < 4; i++) {
      const y = 11 + i * 13;
      const seam = `M-190 ${y - 19}Q-113 ${y + 4} 18 ${y}T189 ${y - 32}`;
      line(p, seam, wash(umber, .86), 2);
      p.translate(0, 1.3); line(p, seam, wash(C.paper, .54), 1.1); p.translate(0, -1.3);
    }
    grain(p, side, .88);
    p.restore();
    line(p, side, umber, 2);
    line(p, lip, umber, 8);
    line(p, lip, mix(wood, C.paper, .36), 4);
    line(p, lip, C.ink, 1);
    for (const x of [-139, 118]) {
      const y = x < 0 ? -5 : -10;
      line(p, `M${x} ${y}l${-x / 10} 51`, umber, 5);
      line(p, `M${x - 1} ${y}l${-x / 10} 50`, wood, 2);
      for (let i = 0; i < 5; i++) {
        const rope = `M${x - 6 + i * 3} ${y - 5}q3 5 2 11`;
        line(p, rope, umber, 3.1);
        line(p, rope, mix(C.energy, C.paper, .7), 2.1);
      }
    }
  }));
}

function ripples(c: Pen, x: number, t: number, sink: number) {
  const y = waterline;
  faded(c, 1 - sink, () => {
    for (let i = 0; i < 15; i++) {
      const dx = 12 * sin(2 * t + i), half = 139 - 4 * i + dx;
      const v = y + 4 * i;
      line(c, `M${x - half} ${v}q${half} ${2 * dx / 5} ${2 * half} 0`, wash(umber, .36 - i * .023), 3);
    }
  });
  for (let i = 0; i < 14; i++) {
    const u = (i / 14 + t * .32) % 1, dir = i % 2 ? 1 : -1;
    const start = x + dir * lerp(125 + 50 * u, u * 136, sink), v = y + u * 19;
    line(c, `M${start} ${v}q${dir * 27} ${-6 * u} ${dir * 65} 0`, wash(i % 3 ? C.paper : dark, sin(u * PI) * .7), 2.5 - u);
  }
  faded(c, sink, () => {
    for (let i = 0; i < 18; i++) {
      const u = (i * .73 + t * .43) % 1, r = 1.5 + 3.8 * cos(i * 14) ** 2;
      const a = x + 162 * sin(i * 14) + sin(u * 12) * 5, b = y + (1 - u) * sink * 149;
      dot(c, a, b, r, wash(C.paper, .6));
      c.lineWidth = .85; c.strokeStyle = dark; c.stroke();
    }
  });
}

// The same two proportions as the end of the two-bubble race in film two.
function bubble(c: Pen, t: number, x: number, y: number, rich: boolean) {
  const count = rich ? 12 : 8, r = rich ? 166 : 136;
  const at: Spot = [x, y];
  skin(c, t, { at, a: r, b: r, head: 3.4, seed: count });
  for (let i = 0; i < count; i++) {
    const [u, v] = seat(at, r, i, count, .055 * sin(t));
    const [a, b] = jostle(t, i, 4), point: Spot = [u + a, v + b];
    const good = i < (rich ? 10 : 1);
    token(c, good ? 1 : 0, point, 24);
    if (good) sparks(c, t, point, i, 3, 6, r, 1, { at, r: r - 23 });
  }
}

function race(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("mothers", zh, en);
  const start = m("mothers"), win = b("捣乱的赢", "the freeloader wins");
  const pull = b("可细胞跟细胞比", "But between"), offspring = b("捣乱的少的那家赢", "the one with fewer");
  const recall = b("第二集的那些小泡", "It was the same"), pack = b("把一家线粒体", "Put one family");
  const afloat = b("绑在同一条船上", "in the same boat"), trapped = b("捣乱的就没处逃了", "and a freeloader");
  const two = ease(t, pull, Math.min(1.45, offspring - pull));
  const brood = during(t, offspring, recall + .72, .6);
  const born = during(t, offspring + .4, recall + .28, .43);
  const past = during(t, recall, pack + 1, .77);
  const ship = ease(t, afloat, .88), sink = ease(t, trapped, 1.23);
  const settle = ease(t, afloat - 1, 1.6);
  const spread = clamp((t - start - .4) / (win - start + .14));
  const red = 1 + spread * 8;

  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, ship, () => c.drawImage(lake(), 0, 0, 960, 540));
  for (const rich of [true, false]) {
    const side = rich ? -1 : 1;
    const x = 480 + side * 228 * (rich ? 1 : two) + sin(t + side) * 4;
    const y = lerp(264 - 79 * brood, 168, settle) + 4 * sin(t * 1.52 + side);
    const r = lerp(192, 141, two) - 39 * brood - 37 * settle;
    const down = rich ? 0 : sink;
    faded(c, rich ? ease(two, .52, .48) : 1, () => {
      faded(c, past, () => bubble(c, t, x, 261, rich));
      faded(c, 1 - past, () => {
        c.save();
        c.translate(x, y + 225 * down + 87);
        c.rotate(ship * .021 * sin(t * 1.4 + side) + .33 * down);
        const boat = (front: boolean) => faded(c, ship, () => c.drawImage(hull(front), -200, -44, 404, 114));
        boat(false);
        family(c, t + side, 0, -87, r, rich ? 1 : red, 1, rich ? 0 : spread * (1 - settle));
        boat(true);
        c.restore();
        if (rich) faded(c, born, () => {
          for (const dx of [-126, 0, 126]) {
            const base = y + r + 6 - Math.abs(dx) * .13;
            arrow(c, x + dx * .46, base, x + dx * (.46 + .44 * born), lerp(base, 336, born), dark, 3.4);
            family(c, t + dx, x + dx, 403, 53 * born, 1);
          }
        });
      });
    });
  }
  faded(c, ship, () => {
    c.save(); c.beginPath(); c.rect(0, waterline, 960, 540 - waterline); c.clip();
    c.globalAlpha *= .35;
    c.drawImage(lake(), 0, 0, 960, 540);
    c.restore();
    ripples(c, 252, t, 0); ripples(c, 708, t, sink);
  });
  const words = { size: 27, weight: 680, halo: false };
  say(c, tr("细胞里", "Within a cell"), 480, 45, { ...words, alpha: 1 - ease(t, pull, .42) });
  say(c, tr("细胞之间", "Between cells"), 480, 45, { ...words, alpha: during(t, pull + .42, recall + .42, .42) });
}

function guess(c: Pen, t: number, m: Moments) {
  const g = (zh: string, en: string) => m("mothers", zh, en);
  const why = g("为什么会有妈妈", "Why are there mothers"), maybe = g("也许最早", "Maybe it began");
  const only = g("只许一边往下传", "which side gets to pass"), note = g("这只是一种猜想", "It's only a guess");
  const ifSo = g("可要是真的", "But if it's right"), parents = g("你有爸爸和妈妈", "having a mother");
  const guest = g("还得谢谢这位房客", "this guest to thank");
  const contact = ease(t, why, maybe - why);
  const separate = ease(t, ifSo, 2.8);
  const time = t - why;
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const washout = cached("mist", () => plate(960, 540, p => {
    bloom(p, 132, 306, 355, 403, C.membrane, .18, 17);
    bloom(p, 890, 384, 320, 201, C.membrane, .22, 11);
    bloom(p, 452, 141, 570, 203, C.paper, .65, 13);
    bloom(p, 205, 516, 510, 166, C.energy, .17, 33);
    grain(p, new Path2D("M0 0H960V540H0Z"), .09);
  }));
  c.drawImage(washout, 0, 0, 960, 540);
  for (const s of [-1, 1]) {
    const size = 322 + 42 * contact - s * separate * 57;
    const x = 480 + s * (285 - 101 * contact + 48 * separate) + 22 * separate;
    const y = 238 + 4 * sin(time * 1.33 + s);
    const alpha = .7 + .21 * separate;
    animalCell(c, x, y, size, { t, cut: 0, alpha });
    nucleus(c, x, y, 110, { t, alpha });
    for (let j = 0; j < 8; j++) {
      const drop = s < 0 ? 0 : ease(t, only + j * .13, .78);
      const a = j * PI / 4 + .26 + .036 * cos(time * .88 + j);
      const d = size * (.321 + .017 * sin(time * 1.34 + j * 7));
      const u = x + d * cos(a), v = y + d * .92 * sin(a);
      mitochondrion(c, u, v, size * .164 * (1 - .83 * drop),
        { t: t + j, angle: a + 1.37 + .44 * cos(j * 5 + time), alpha: 1 - drop });
      if (s < 0 && j === 0) ring(c, u, v, 45, 45, ease(t, guest, .8), C.ink);
    }
    say(c, s < 0 ? tr("妈妈", "Mother") : tr("爸爸", "Father"), x, 454,
      { size: 31, weight: 680, alpha: ease(t, parents) });
  }
  say(c, tr("一种猜想", "A hypothesis"), 480, 47, { size: 25, weight: 630, alpha: ease(t, note) });
}

export function selection(c: Pen, t: number, m: Moments) {
  const next = m("mothers", "有人还往下想了一步", "Some people take it");
  const mist = ease(t, next + .55, 1.08);
  if (mist < 1) race(c, t, m);
  faded(c, mist, () => guess(c, t, m));
}
