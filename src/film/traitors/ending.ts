// A copy of a cell, a copy of a message, a copy in the next generation.
// The reader we met in the opening is still here to watch it go.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, virus } from "../cells";
import { fission, lobes, rim } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, slip } from "../molecules";
import { reader, shallows } from "../shuffle/deck-art";
import { face } from "./devil-art";
import { dissolve, finale, message } from "./ending-tools";
import { cleavage, segment } from "./siblings-art";

const { sin, cos, PI } = Math;
const mint = mix(C.ok, C.reporterA, .49);
const blue = mix(C.membrane, C.ink, .1), green = mix(C.ok, C.ink, .14);

function plan(m: Moments) {
  const r = (zh: string, en: string) => m("recap", zh, en);
  return {
    start: m("recap"), cell: r("是一个细胞", "a cell"),
    devil: r("那只袋獾早就死了", "That first devil is long dead"),
    again: r("它还在抄", "and it's still copying"), virus: r("病毒", "A virus"),
    letters: r("是一段字母", "a string of letters"), age: r("变老", "And we grow old"),
    genes: r("是基因", "our genes"), pass: r("忙着往下传", "busy moving on"),
    left: r("没顾上修你", "didn't get around"), level: r("每一层", "Every level"),
    listen: r("可就在你", "And yet"), count: r("三十万亿个细胞", "thirty trillion cells"),
    together: r("还在一起", "are still together"), turn: m("finale"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const tools = ease(t, p.turn, 1.1);
  if (tools === 1) return finale(c, t, m);
  const shore = ease(t, p.age, .59);
  if (shore < 1) {
    const second = ease(t, p.virus, .48);
    if (second < 1) {
      c.drawImage(ground("water"), 0, 0, W, H);
      cancer(c, t, p);
    }
    dissolve(c, second, q => {
      q.drawImage(bath(), 0, 0, W, H);
      copies(q, t, p);
    });
  }
  dissolve(c, shore, q => afternoon(q, t, p));
  dissolve(c, tools, q => finale(q, t, m));
}

function bath() {
  return cached("in tissue", () => plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    bloom(c, 496, 187, 515, 243, C.membrane, .46, 71);
    bloom(c, 273, 436, 327, 282, mint, .17, 61);
    const r = brushRandom(79);
    for (let i = 0; i < 620; i++) {
      const x = r() * W, y = r() * H;
      dot(c, x, y, .4 + 2.8 * r() ** 3, wash(C.water, .07 + .23 * r()));
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .27);
  }));
}

// The host fades away. The tumour lineage keeps dividing beside it.
function cancer(c: Pen, t: number, p: Plan) {
  const age = t - p.start;
  const k = ease(t, p.cell, Math.max(.94, p.devil - p.cell - .35));
  const still = ease(t, p.again, Math.max(.8, p.virus - p.again - .25));
  faded(c, 1 - .82 * ease(t, p.devil, p.again - p.devil), () => face(c, 232, 256, 402, 1));
  c.save();
  c.translate(673, 258);
  c.rotate(-.19);
  const separate = ease(t, p.devil - .32, .36);
  faded(c, 1 - separate, () => division(c, age, 266 - 20 * k, k));
  faded(c, separate, () => {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * (97 + 21 * still), 0);
      c.rotate(PI / 2 * ease(t, p.devil, p.again - p.devil));
      division(c, age, 168, still);
      c.restore();
    }
  });
  c.restore();
}

function division(c: Pen, age: number, d: number, k: number) {
  c.save();
  animalCell(c, 0, 0, d, { t: age, divide: k });
  c.scale(d / 100 * (1 + .007 * sin(age)), d / 100 * (1 - .009 * sin(age)));
  const { neck, gap } = fission(k);
  const cell = lobes(50 + 24 * k, 45 - 11 * k, neck, gap, (1 - k) * (3.2 + 1.1 * sin(age)), true);
  fill(c, cell, wash(C.selfish, .48));
  c.save();
  c.clip(cell);
  for (const s of [-1, 1]) {
    bloom(c, s * (23 + 22 * k), 24 - 6 * k, 30, 29, C.selfish, .33, 19 + s);
    bloom(c, s * (29 + 17 * k), -22, 30, 19, C.paper, .21, 42 + s);
    bloom(c, s * (37 + 20 * k), -7, 13, 25, C.selfish, .22, 3 + s);
  }
  c.restore();
  rim(c, cell, C.selfish, 2.6);
  c.restore();
}

// The first letters inside the shell, enlarged. One print peels away
// from the other, so that the two sequences can be compared in place.
function copies(c: Pen, t: number, p: Plan) {
  const age = t - p.virus;
  const spread = ease(t, p.letters + .31, Math.max(.78, p.age - p.letters - 1.81));
  const x = 211 + 3 * sin(age), y = 275 + 5 * cos(age);
  virus(c, x, y, 294, { t: age, cut: 1 });
  const open = ease(t, p.letters, .39);
  faded(c, open, () => {
    const upper = 248 - 85 * spread;
    // The first seven bases run right, then back to the left, inside
    // the shell. Follow the same small bob as the coiled strand.
    const start = new Path2D(), mid = y + 2.65 * sin(age);
    start.addPath(new Path2D("M-33 -10Q-38 1 -29 4C-21 6 -18 0 3 0Q36 2 36 -9C37 -28 8 -38 -14 -32Q-28 -29 -33 -10Z"),
      new DOMMatrix().translate(x, mid).scale(2.94));
    start.moveTo(x + 106, mid - 26);
    start.quadraticCurveTo(391, 140, 427, upper - 19);
    line(c, start, C.ink, 5);
    line(c, start, C.paper, 2.2);
    for (const s of [1, -1]) {
      slip(c, u => [441 + 455 * u, 248 + s * 85 * spread + 9 * sin(5 * u + age * .7)],
        { seq: message, t: age });
    }
  });
}

// The same five letters on the two branches of the family tree. The
// copy that moves on comes down the blue branch, never out of the skin.
function branches(c: Pen, t: number, p: Plan) {
  const enter = ease(t, p.genes, .56), pass = ease(t, p.pass, Math.max(.95, p.left - p.pass));
  const branch = (path: string, k: number, length: number, ink: string) => {
    drawn(c, path, length, k, ink, 8);
    drawn(c, path, length, k, mix(ink, C.paper, .5), 3);
  };
  branch("M591 39C570 75 443 17 443 114Q443 186 329 194", enter, 332, green);
  branch("M591 39C618 82 763 18 763 110Q765 180 776 220", pass, 334, blue);
  faded(c, enter, () => cleavage(c, t, 591, 54, 68, 2));
  for (const [x, k, ink] of [[443, enter, green], [763, ease(pass, .35, .46), blue]] as const) {
    faded(c, k, () => {
      const card = new Path2D();
      card.roundRect(x - 118, 85, 236, 83, 10);
      fill(c, card, C.paper);
      line(c, card, ink, 2.3);
      dna(c, [[x - 107, 151], [x + 107, 151]], { seq: segment, strands: [ink, null] });
    });
  }
}

// A pulse travels up the portrait. By the time we hear the number all
// of the cells, even the ones at the far edge, are keeping the beat.
function tissue(c: Pen, t: number, p: Plan) {
  const r = brushRandom(25141);
  const cells = [mint, mix(mint, C.paper, .61), mix(mint, C.membrane, .69)]
    .map((colour, i) => cached("portrait cells" + i, () => cellStamp(colour)));
  const front = ease(t, p.listen, Math.max(1.6, p.count - p.listen));
  const pulse = .5 - .5 * cos((t - p.together) * PI * 1.34);
  for (let j = 0; j < 46; j++) for (let i = 0; i < 26; i++) {
    const x = 14 * i + 7 * (j % 2) + 4 * sin(j * .44) + 2 * r();
    const y = 12.3 * j + 3 * cos(i * .49) + 2 * r();
    const dist = Math.hypot(x - 167, y - 407);
    const light = ease(front, dist / 610, .23);
    const kind = cos(x * .046 + y * .034) + r() * 1.4;
    const tile = cells[kind > 1.21 ? 1 : kind > -.22 ? 0 : 2];
    const d = 11.1 + r() * 2 + pulse * 1.85;
    faded(c, light * (.67 + .31 * pulse) * (.7 + r() * .3), () => c.drawImage(tile, x - d / 2, y - d / 2, d, d));
  }
}

function afternoon(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.level, p.listen - p.level + .8);
  c.save();
  c.translate(-148 * close, 0);
  c.scale(1 + .24 * close, 1 + .24 * close);
  shallows(c, t);
  c.drawImage(cached("evening", () => plate(W, H, q => {
    const gold = mix(C.energy, C.proton, .47);
    bloom(q, 768, 226, 467, 99, gold, .18, 6);
    bloom(q, 661, 14, 504, 87, C.membrane, .14, 9);
    const r = brushRandom(38);
    for (let i = 0; i < 48; i++) {
      const x = 230 + 760 * r(), y = 283 * r();
      line(q, `M${x} ${y}q72 -4 ${32 + r() * 106} -1`, wash(C.paper, .42 * r()), .65 + r() * 3.3);
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .13);
  })), 0, 0, W, H);
  c.restore();
  faded(c, 1 - ease(t, p.level, .84), () => {
    c.save();
    c.translate(139, 42);
    c.scale(.85, .85);
    branches(c, t, p);
    c.restore();
  });
  // Use the whole silhouette as a mask, including its light cheek and forehead.
  const portrait = cached("living reader", () => plate(360, 560, () => {}));
  const q = portrait.getContext("2d")!;
  q.clearRect(0, 0, 360, 560);
  q.drawImage(cached("profile", () => plate(360, 560, a => reader(a, 170, 0, 1))), 0, 0, 360, 560);
  if (t > p.listen) {
    q.save();
    q.globalCompositeOperation = "source-atop";
    tissue(q, t, p);
    q.restore();
  }
  const scale = lerp(1, 1.24, close);
  c.drawImage(portrait, lerp(204, 231, close) - 170 * scale, 3, 360 * scale, 560 * scale);
  const words = { alpha: ease(t, p.count), halo: false };
  say(c, tr("30 万亿", "30 trillion"), 674, 157, {
    ...words, size: 68, weight: 690, color: mix(mint, C.ink, .58),
  });
  say(c, tr("个细胞", "cells"), 674, 229, { ...words, size: 36, weight: 560 });
}
