// Each banded ribbon stands for one set. The exchange is between two
// prints of the *same* ribbon, never the two different ones.
import { tr } from "../../i18n";
import { bloom, dot, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, chromosomePair, mitochondrion } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { grass, sandstone, whiptail } from "./double-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("double", zh, en);
  const egg = at("又是两份", "and that makes two");
  const hand = at("正好是妈妈", "It's the very hand");
  return {
    begin: m("double"),
    cell: at("她做卵细胞以前", "Before she makes an egg"),
    dna: at("先把两份 DNA", "she copies both sets"),
    duplicate: at("各多抄了一遍", "one extra time"),
    two: at("两份，成了", "Two sets become"),
    four: at("成了四份", "become four"),
    pairs: at("每一份", "Each one lies down"),
    beside: at("都跟自己的抄本", "next to its own copy"),
    exchange: at("也互换", "and they swap pieces"),
    same: at("都是一样的东西", "but the pieces are identical"),
    choose: at("最后每一对", "Then one is handed out"),
    egg, hand: Math.max(egg + 1.92, hand),
    stripes: at("几乎一张也没动", "with hardly a card moved"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const enter = ease(t, p.cell, p.dna - p.cell);
  const back = ease(t, p.hand, clamp(p.stripes - p.hand, 1.5, 1.75));
  if (enter < 1 || back > 0) desert(c, t, p, back);
  if (back === 1) return;
  faded(c, ease(enter, .18, .78) * (1 - back), () => c.drawImage(ground("water"), 0, 0, W, H));
  faded(c, ease(enter, 0, .26) * (1 - ease(back, .32, .68)), () => {
    // Pick up a pale stripe on the mother and return to the same stripe
    // on the smaller animal.
    c.translate(480 + 223 * (1 - enter) + 368 * back, 266 + 23 * back);
    const zoom = .03 + .97 * enter - .82 * back;
    c.scale(zoom, zoom);
    const egg = ease(t, lerp(p.choose, p.egg, .38), .55 * (p.egg - p.choose));
    cell(c, t, egg);
    sets(c, t, p, egg);
  });
}

function desert(c: Pen, t: number, p: Plan, back: number) {
  const push = ease(t, p.begin, p.cell - p.begin + .75);
  const blink = (at: number) => .98 * during(t, at, at + .24, .115);
  camera(c, 480, 270, back > 0 ? 1 : 1 + .096 * push, () => {
    c.drawImage(sandstone(), 0, 0, W, H);
    grass(c, t);
    if (back === 0) {
      whiptail(c, 112, 157, 2.28, -.115, t, blink(lerp(p.begin, p.cell, .43)));
      return;
    }
    whiptail(c, 62, 139, 1.74, .163, t, blink(p.stripes + .79));
    whiptail(c, 563, 164, 1.28, .09, t + .89, blink(p.stripes + .28));
    const type = { size: 24, weight: 620, alpha: ease(back, .62, .38) };
    say(c, tr("妈妈", "Mother"), 210, 60, type);
    say(c, tr("女儿", "Daughter"), 653, 92, type);
  });
}

function cell(c: Pen, t: number, egg: number) {
  const size = lerp(905, 544, egg);
  animalCell(c, 0, 0, size, { t, cut: 0 });
  const quiet = cached("clear-centre", () => plate(790, 636, g => {
    bloom(g, 395, 302, 296, 242, C.water, .57, 56);
    bloom(g, 342, 318, 286, 184, C.paper, .52, 31);
    bloom(g, 396, 123, 174, 70, C.water, .96, 45);
  }));
  const k = size / 905;
  c.drawImage(quiet, -395 * k, -318 * k, 790 * k, 636 * k);
  const edges = [[-305,-220,1.2], [-390,22,-1.3], [-255,239,.45], [248,-225,.5], [400,1,1.5], [294,226,-.57]];
  for (const [i, [x, y, a]] of edges.entries()) {
    const u = x + 11 * Math.cos(.62 * t + 9 * i), v = y + 8 * Math.sin(.73 * t - 7 * i);
    mitochondrion(c, k * u, k * v, k * (58 + 11 * (i % 3)),
      { t, angle: a + .33 * Math.sin(.68 * t + i), alpha: .42 - .32 * egg });
  }
  faded(c, egg, () => {
    c.drawImage(cached("yolk", () => plate(470, 360, g => {
      bloom(g, 235, 183, 182, 127, C.energy, .34, 12);
      bloom(g, 283, 221, 125, 72, C.energy, .26, 49);
      for (let i = 0; i < 94; i++) {
        const a = 2.4 * i, r = .84 + .11 * Math.sin(i * 3.92);
        dot(g, 235 + 232 * r * Math.cos(a), 183 + 171 * r * Math.sin(a), 1.5 + i % 7, wash(C.energy, .26));
      }
    })), -235, -180, 470, 360);
  });
}

function sets(c: Pen, t: number, p: Plan, egg: number) {
  const spread = ease(t, p.duplicate, .76);
  const start = p.duplicate + .4;
  const stop = Math.max(start + .65, lerp(p.two, p.four, .68));
  const copied = .5 - .5 * Math.cos(Math.PI * clamp((t - start) / (stop - start)));
  const paired = ease(t, p.pairs, .98);
  const four = during(t, p.four, p.choose + .38, .4);
  const count = (n: number, alpha: number, y: number) => say(c, tr(`${n} 份 DNA`, `${n} sets of DNA`), 0, y,
    { size: 37, weight: 660, alpha, halo: false });
  count(2, during(t, p.dna, p.duplicate + .46, .23), -163);
  count(4, four, -206);
  const pullOut = 1 - ease(t, p.hand, .54);
  count(2, ease(t, p.egg, .4) * pullOut, -110);
  say(c, tr("卵细胞", "Egg"), 0, 120, { size: 24, weight: 620, alpha: egg * pullOut });

  // Both pairs need to be whole and still again for "identical".
  const lag = .22;
  const exchangeTime = clamp(Math.min(p.same - p.exchange, p.choose - p.exchange - lag - 1.5), 1.1, 1.8);
  const copy = during(t, lerp(p.pairs, p.beside, .33), p.exchange + .1, .33);
  for (let i = 0; i < 2; i++) {
    const side = i * 2 - 1;
    const swap = clamp((t - p.exchange - i * lag) / exchangeTime);
    // Start with four equally spaced rows, then bunch the matching
    // ones. There is room on the right for the loose pieces to turn.
    const y = side * (lerp(65, 96, spread) + 10 * paired);
    const gap = spread * lerp(48, 36, paired);
    const x = -41 * paired;
    const choose = ease(t, p.choose + i * .23, .45 * (p.egg - p.choose));
    say(c, tr("抄本", "copy"), x + 304, y + gap, { size: 24, weight: 620, alpha: copy });
    for (let row = 0; row < 2; row++) {
      const s = row * 2 - 1, keep = s !== side;
      const v = y + s * gap;
      const yTo = keep ? side * 36 : v + side * 60;
      const alpha = keep ? 1 : 1 - choose;
      faded(c, alpha, () => {
        c.translate(lerp(x, 0, choose), lerp(v, yTo, choose));
        const scale = lerp(1, .67, egg);
        c.scale(scale, scale);
        if (row && copied < 1) traceCopy(c, i, gap, copied);
        else ribbon(c, i, s, gap, swap);
      });
    }
  }
}

// A fine rule connects each mark as it prints to the matching one above.
function traceCopy(c: Pen, i: number, gap: number, copied: number) {
  if (!copied) return;
  const edge = 516 * (copied - .5);
  const ink = mix(i ? C.energy : C.membrane, C.ink, .56);
  const show = during(copied, 0, 1, .09);
  const y = bend(i, .5 + edge / (length * .92)) + 22;
  line(c, `M${edge} ${y - 2 * gap}V${y}`, wash(ink, show * .82), 1.8);
  dot(c, edge, y - 2 * gap, 4, wash(ink, show));
  c.beginPath();
  c.rect(-265, -38, edge + 265, 76);
  c.clip();
  c.drawImage(bandedSet(i), -265, -34, 530, 68);
}

const length = 512;
const bend = (i: number, u: number) => (2 * i - 1) * length * .005 * Math.sin(u * 9);

// Keep the shared chromosome's outline and hatch direction. Broad bands
// laid over a few of its hatch marks make a pattern readable across a room.
function bandedSet(i: number) {
  return cached("set" + i, () => plate(530, 68, c => {
    const s = 2 * i - 1;
    chromosomePair(c, 265, 34 - s * length * .083, length);
    const ink = mix(i ? C.energy : C.membrane, C.ink, i ? .49 : .34);
    for (const [index, width] of i ? [[3, 25], [10, 12], [12, 12], [16, 34], [24, 13], [26, 13]]
      : [[2, 12], [4, 12], [9, 38], [15, 12], [18, 18], [24, 33]]) {
      const u = index / 28, x = 265 + length * .92 * (u - .5);
      const y = 34 + bend(i, u);
      c.fillStyle = wash(ink, .85);
      c.save();
      c.translate(x, y);
      c.transform(1, 0, i ? -.36 : 0, 1, 0, 0);
      c.fillRect(-width / 2, -18, width, 36);
      c.fillStyle = wash(C.paper, .42);
      c.fillRect(-width / 2, -18, 2.2, 36);
      c.restore();
    }
  }));
}

// An oval route in the plane of the page. At the crossing the loose
// pieces fit side by side. Neither has to disappear behind the other.
function ribbon(c: Pen, i: number, s: number, gap: number, swap: number) {
  const tape = bandedSet(i);
  if (swap <= 0 || swap >= 1) {
    c.drawImage(tape, -265, -34, 530, 68);
    return;
  }
  const turn = clamp((swap - .14) / .72), theta = Math.PI * (.5 - .5 * Math.cos(turn * Math.PI));
  const open = during(swap, 0, 1, .35);
  const dx = 104 * open - s * 86 * Math.sin(theta);
  const dy = s * gap * (Math.cos(theta) - 1);
  const cut = 392;
  const k = tape.width / 530;
  c.drawImage(tape, 0, 0, cut * k, tape.height, -265, -34, cut, 68);
  c.drawImage(tape, cut * k, 0, (530 - cut) * k, tape.height, cut - 265 + dx, -34 + dy, 530 - cut, 68);
  const edge = wash(C.ink, open);
  const seam = cut - 265, dyCut = bend(i, .5 + seam / (length * .92));
  for (const [x, y] of [[seam, 0], [seam + dx, dy]]) line(c, `M${x} ${y + dyCut - 22}v44`, edge, 2);
}
