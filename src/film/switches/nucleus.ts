// Follow one nucleus out of the brush border and into an egg.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mito, nucleus } from "../../sims/symbiosis-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { titleCard } from "../replicators/origin";
import { pond, tadpole } from "./nucleus-pond";
import { cellBooks, genome } from "./nucleus-book";
import { opened } from "./egg-book";

const indigo = mix(C.membrane, C.ink, .49);
const yolk = mix(C.energy, C.paper, .55), umber = mix(C.ink, C.energy, .21);

export const column = () => cached("enterocyte", () => plate(180, 390, c => {
  c.translate(90, 246);
  const side = new Path2D("M-84 -186Q-8 -199 84 -186C85 -93 70 -56 76 61Q81 128 13 132Q-68 137 -75 92C-82 30 -73 -30 -84 -186Z");
  fill(c, side, C.water);
  c.save();
  c.clip(side);
  const rand = brushRandom(198);
  bloom(c, 46, 75, 78, 170, C.membrane, .25, 4);
  bloom(c, -66, -120, 94, 198, C.reporterA, .19, 21);
  bloom(c, -10, -50, 65, 173, C.paper, .63, 18);
  for (let i = 0; i < 550; i++) {
    const x = rand() * 164 - 82, y = rand() * 334 - 200;
    dot(c, x, y, .5 + rand() ** 3 * 2.7, wash(C.machine, .12 + rand() * .36));
  }
  for (let i = 0; i < 17; i++) {
    const x = -75 + i * 9;
    line(c, `M${x} -180q${7 * rand()} ${20 + rand() * 25} 0 ${48 + rand() * 31}`, wash(C.membrane, .28), .88);
    line(c, `M${x * .88} 129q6 -17 2 ${-42 - rand() * 19}`, wash(indigo, .25), 1.3);
  }
  grain(c, side, .52);
  c.restore();
  line(c, side, C.membrane, 4);
  line(c, side, wash(C.water, .8), 1.2);
  for (let j = 0; j < 29; j++) {
    const x = -81 + 5.78 * j, y = -192 + x * x * .001;
    const hair = `M${x} ${y + 3}q${3 * rand() - 2} -17 ${3 * Math.sin(j)} ${-29 - rand() * 11}`;
    line(c, hair, indigo, 4.9);
    line(c, hair, mix(C.membrane, C.water, .65), 2.8);
  }
  for (const [x, y, a] of [[-43,-139,-1],[34,-100,.85],[-21,-77,.45],[-48,78,-1.9],[40,68,1.2]]) {
    mito(c, x, y, 44, 19, a, 0, false);
  }
}));

function food(c: Pen, t: number) {
  for (let i = 0; i < 14; i++) {
    const k = (t * .33 + i * .618) % 1;
    const x = 98 * Math.sin(i * 16) * (1.19 - k) + 5 * Math.sin(i + t * 2), y = -383 + 282 * k;
    faded(c, 1 - ease(k, .78, .22), () => {
      dot(c, x, y, 7.7, umber);
      dot(c, x, y, 6.3, C.energy);
    });
  }
}

// Xenopus eggs have a dark animal pole and a pale, yolky vegetal pole.
const egg = () => cached("egg", () => plate(440, 440, c => {
  c.translate(220, 220);
  const rim = new Path2D(), shell = new Path2D();
  rim.arc(0, 0, 198, 0, Math.PI * 2);
  shell.arc(0, 0, 213, 0, Math.PI * 2);
  fill(c, shell, wash(C.water, .64));
  line(c, shell, C.machine, 1.6);
  line(c, rim, wash(C.membrane, .17), 15);
  c.save();
  c.clip(rim);
  fill(c, rim, yolk);
  bloom(c, 132, 99, 166, 106, C.energy, .39, 47);
  bloom(c, -87, 137, 181, 90, C.paper, .72, 784);
  const cap = new Path2D("M-202 -208H202V-21Q176 12 169 11Q24 85 -136 40Q-178 27 -202 -6Z");
  fill(c, cap, umber);
  const rand = brushRandom(88);
  for (let i = 0; i < 170; i++) {
    const x = rand() * 400 - 200;
    bloom(c, x, 52 - .0017 * x * x + 8 * rand(), 7 + rand() * 12, 6 + rand() * 17, umber, .22, i + 1);
  }
  bloom(c, 76, -90, 180, 148, C.ink, .63, 43);
  bloom(c, -121, -144, 136, 102, C.dead, .41, 121);
  for (let i = 0; i < 4600; i++) {
    dot(c, rand() * 398 - 199, rand() * 398 - 199, .28 + 2.4 * rand() ** 4, wash(i % 4 ? C.ink : yolk, rand() * .49));
  }
  for (let j = 0; j < 17; j++) {
    const cut = new Path2D();
    cut.arc(0, 0, 195 - j * 3, -.06 + j * .027, 1.28 - .03 * j);
    line(c, cut, wash(umber, .42), .83);
  }
  grain(c, rim, .88);
  c.restore();
  line(c, rim, umber, 2.5);
}));

function pipette(c: Pen, r: number) {
  const outer = "M0 -1.27Q2 -1.31 5 -1.58C7 -1.96 8 -2.96 12 -3.1H40V3.1H12C8 2.96 7 1.96 5 1.58Q2 1.31 0 1.27Z";
  c.save();
  c.scale(r, r);
  fill(c, outer, wash(C.reporterA, .14));
  line(c, outer, indigo, .044);
  line(c, "M0 -1.13Q2 -1.2 5 -1.42C8 -2 8 -2.97 12 -2.97H40M0 1.12Q2 1.2 5 1.42C8 2 8 2.97 12 2.97H40", wash(C.machine, .81), .06);
  line(c, "M.15 -.85Q2 -.9 5 -1.15C8 -1.53 8 -2.68 12 -2.68H40", C.card, .2);
  const mouth = new Path2D();
  mouth.ellipse(0, 0, .19, 1.27, 0, 0, Math.PI * 2);
  line(c, mouth, indigo, .04);
  c.restore();
}

// A blue wash distinguishes the donor from the egg's pale original.
function donor(c: Pen, x: number, y: number, r: number) {
  nucleus(c, x, y, r);
  dot(c, x, y, r * .96, wash(C.membrane, .29));
  const rim = new Path2D();
  rim.arc(x, y, r, 0, Math.PI * 2);
  line(c, rim, indigo, 2.45);
}

function transfer(c: Pen, t: number, m: Moments) {
  const start = m("tadpole", "这只蝌蚪", "Inside this tadpole"), cell = m("tadpole", "有一个细胞", "there's a cell");
  const absorb = m("tadpole", "吸收养分", "soaking up food");
  const eyes = m("tadpole", "造眼睛", "Making eyes"), tail = m("tadpole", "造尾巴", "making a tail");
  const year = m("tadpole", "他从这样的", "From a cell like this");
  const name = m("tadpole", "取出", "he took the nucleus"), take = m("tadpole", "取出", "took the nucleus");
  const dna = m("tadpole", "里面的 DNA", "The DNA in it");
  const put = m("tadpole", "再把它", "Then he put it"), replace = m("tadpole", "顶替", "in place of");
  const many = m("gutegg", "他给", "He did it");
  const age = t - start, close = ease(t, cell - .7, 2.2);
  const lining = ease(t, cell + .26, .89);

  if (lining < 1) {
    pond(c, age);
    c.save();
    c.translate(lerp(318 - 32 * age, 480, close), 270 + (1 - close) * 19 * Math.sin(age * 2));
    c.rotate(-.14 * (1 - close));
    const z = .94 + 5.2 * close ** 2;
    c.scale(z, z);
    c.translate(-204, 0);
    tadpole(c, age);
    faded(c, 1 - close, () => ring(c, 204, 0, 92, 76, ease(t, m("tadpole", "肠子", "gut"), .55)));
    c.restore();
  }
  if (lining <= 0) return;
  faded(c, lining, () => c.drawImage(ground(), 0, 0, 960, 540));

  const alone = ease(t, absorb, 1.75);
  const cellX = lerp(480, 247, alone), cellY = 320;
  faded(c, lining * (1 - ease(t, put - .53, 1.39)), () => {
    for (let i = -3; i <= 3; i++) {
      faded(c, i === 0 ? 1 : .52 * (1 - alone), () => {
        c.translate(cellX + i * 164, cellY + 12 * i * i);
        c.drawImage(column(), -90, -246, 180, 390);
        if (i) donor(c, 0, 0, 45);
        if (!i) food(c, age);
      });
    }
    say(c, tr("肠细胞", "Gut cell"), cellX - 149, 233, { size: 22, weight: 600, alpha: alone });
    faded(c, during(t, eyes, year + .13), () => {
      c.translate(389, 256);
      c.scale(.58, .58);
      tadpole(c, age);
      ring(c, 72, -81, 42, 42, ease(t, eyes, .44));
      ring(c, 545, 24, 118, 101, ease(t, tail, .52));
    });
  });
  faded(c, during(t, year, Math.max(name + 2.24, take + .42)), () => {
    say(c, "1962", 712, 332, { size: 59, weight: 600, serif: true });
    say(c, tr("格登", "John Gurdon"), 712, 390, { size: 29, weight: 600, alpha: ease(t, name) });
  });

  const retreat = ease(t, put, 1.2), focus = ease(t, replace + .95, 2.18);
  const ex = lerp(656, 480, focus), ey = 263;
  const incoming = ease(t, put + .21, .87);
  faded(c, incoming, () => {
    c.drawImage(egg(), ex - 220, ey - 220, 440, 440);
    // The egg's own nuclear material is inactivated before transfer.
    faded(c, 1 - ease(t, replace, .47), () => nucleus(c, ex + 8, ey - 95, 32));
  });

  const lift = ease(t, take, 1.49), enter = ease(t, replace, .93);
  const s = 1 + .28 * lift - .6 * retreat;
  const r = 45 * s, a = lerp(-.58, -2.22, retreat);
  const nx = through(t, [take, cellX], [take + 1.49, 435], [put, 435], [replace, 482]) + 169 * enter - 176 * focus;
  const ny = lerp(lerp(cellY, 203, lift), 103, retreat) + 116 * enter;
  const offset = through(t, [take - 1.53, 861], [take - .14, 44], [take + .54, -62], [replace, -62], [replace + .93, 36], [replace + 2.02, 594]);
  faded(c, lining, () => {
    if (t > take - 1.53 && t < replace + 2.02) {
      c.save();
      c.translate(nx, ny);
      c.rotate(a);
      c.translate(offset * s, 0);
      pipette(c, r);
      c.restore();
    }
    donor(c, nx, ny, r);
    say(c, tr("细胞核", "Nucleus"), 517, 351, { size: 27, weight: 600, alpha: during(t, take + 1.15, put + .33) });
    faded(c, during(t, dna, put + 1.62, .28), () => {
      const x = nx + .27 * r, y = ny + .49 * r;
      line(c, `M${x} ${y}L388 307V330`, indigo, 1.7);
      dot(c, x, y, 4, indigo);
      say(c, "DNA", 388, 351, { size: 24, weight: 600, color: indigo });
    });
    say(c, tr("蛙卵", "Frog egg"), ex, 407, { size: 24, weight: 600, alpha: during(t, put + .85, many) });
    const ask = m("gutegg");
    faded(c, during(t, ask, many), () => ring(c, nx, ny, 46, 45, ease(t, ask), C.paper));
  });
}

// The ten are a subset of the actual array. Until the answer they use
// precisely the same artwork and timing as all the other eggs.
const hatchlings = [2, 8, 15, 24, 30, 5, 10, 16, 22, 28].map((col, j) =>
  col + 33 * [3, 7, 2, 5, 8, 17, 13, 15, 19, 14][j]);

function eggs(c: Pen, t: number, m: Moments) {
  const many = m("gutegg", "他给", "He did it");
  // The start of the question shares a character offset with the end of
  // the preceding sentence. Take two equally spaced marks *inside* the
  // clause to recover its start after the pause, as the stage does.
  const ask = 2 * m("gutegg", "几枚，", "many of them") - m("gutegg", "枚，长成", " of them grew");
  const number = m("gutegg", "七百二十六", "seven hundred");
  const answer = m("ten"), one = m("ten", "可只要有一枚", "But even one");
  const enough = m("ten", "就够了", "have been enough");
  const reveal = ease(t, answer, .74), spread = ease(t, answer + .53, 1.33);
  const school = ease(t, answer + 1.59, .62), push = ease(t, one + .47, enough - one + .87);
  const first = 10 * 33 + 16, shrink = ease(t, many, 1.78);
  // Settle the array before the question. Compensate for the stage's
  // 212-unit slide so that rows of identical dots never strobe sideways.
  const room = ease(t, ask, .7) * (1 - ease(t, answer - .1, .6));
  const center = 480 - 244 * ease(t, many, 1.18) * (1 - spread) + 212 * room;
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, school, () => pond(c, t));
  const stamp = cached("spawn", () => plate(36, 36, c => {
    dot(c, 18, 18, 16.5, umber);
    dot(c, 18, 18, 14, yolk);
    fill(c, "M2 18A16 16 0 0 1 34 18Q20 29 2 18", umber);
  }));
  const sheet = ease(t, many + .2, clamp(ask - many - .3, .4, 1.82));
  const stampAt = (x: number, y: number, r: number) => c.drawImage(stamp, x - r, y - r, 2 * r, 2 * r);
  for (let i = 0; i < 726; i++) {
    const col = i % 33, row = Math.floor(i / 33);
    const x = center + 12.4 * (col - 16), y = 281 + 16.9 * (row - 10.5);
    const j = hatchlings.indexOf(i);
    if (i === first && shrink < 1) continue;
    if (j < 0 || t <= answer) {
      const distance = Math.hypot(col - 16, row - 10);
      const opacity = i === first ? 1 : clamp(3 * sheet - 2 * distance / 19.42);
      faded(c, opacity * (1 - reveal), () => stampAt(x, y, 6));
    } else {
      const u = lerp(x, 116 + j % 5 * 181, spread), v = lerp(y, j < 5 ? 174 : 357, spread);
      const r = 6 + 12 * reveal + 23 * spread;
      faded(c, 1 - school, () => {
        stampAt(u, v, r);
        if (t <= answer + .91) return;
        for (let k = 0; k < 2; k++) {
          const cut = ease(t, answer + .91 + .32 * k, .43);
          c.save();
          c.translate(u, v);
          c.rotate(k * Math.PI / 2 + Math.sin(j) * .48);
          const furrow = `M0 ${-r * .9}q${r * .26 * cut} ${r * .8 * cut} 0 ${r * 1.8 * cut}`;
          line(c, furrow, C.ink, cut * 5 + .01);
          line(c, furrow, C.paper, cut * 1.8 + .01);
          c.restore();
        }
      });
    }
  }
  if (shrink < 1) {
    const r = lerp(220, 6, shrink), y = lerp(263, 272.55, shrink);
    c.drawImage(egg(), center - r, y - r, 2 * r, 2 * r);
    donor(c, center - .023 * r, y - .2 * r, r * .139);
  }
  faded(c, 1 - push, () => {
    const digits = { size: 48, weight: 650 };
    const x = center + 45 * reveal;
    const w = say(c, "726", x, 58, { ...digits, alpha: ease(t, number) });
    say(c, "10 /", x - w / 2 - 10, 58, { ...digits, align: "right", alpha: reveal });
  });
  for (const j of [0, 1, 2, 3, 4, 5, 6, 8, 9, 7]) {
    const hero = j === 7, k = hero ? push : 0;
    const swim = Math.max(0, t - answer - 1.9);
    faded(c, school * (hero ? 1 : 1 - push), () => {
      // The one that is enough gives a flick of its tail and is off.
      const off = hero ? 1500 * Math.max(0, t - enough - 1.5) ** 2 : 0;
      const own = Math.sin(j * 12.9), stray = ease(swim, 0, 2);
      c.translate(lerp(106 + j % 5 * 178 - (22 + 17 * own) * swim + 30 * own * stray - (hero ? 0 : 138 * push), 301, k) - off,
        lerp((j < 5 ? 174 : 357) + 46 * Math.sin(j * 5.3) * stray + (11 + 6 * own) * Math.sin(j * 3 + t * (1.6 + .7 * own)), 278, k));
      c.rotate(lerp(.55 * Math.sin(j * 7) * stray + .16 * Math.sin(j * 7 + t * (.8 + .4 * own)), -.08, k));
      const z = lerp(.165 + .028 * own, .94, k);
      c.scale(z, z);
      c.translate(-204, 0);
      tadpole(c, t + j * .8 + (hero ? 1.6 * ease(t, enough + .8, .9) : 0), !hero);
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const many = m("gutegg", "他给", "He did it");
  const book = m("lost");
  const egg = m("cytoplasm"), same = m("samebook"), title = m("title");
  if (t < many) return transfer(c, t, m);
  if (t < book + .86) eggs(c, t, m);
  if (t < egg + .7) genome(c, t, m, ease(t, book, .86));
  if (t >= egg && t < same) opened(c, t, m);
  if (t >= same && t < title + .69) cellBooks(c, t, m, 1);
  if (t < title) return;
  const age = t - title;
  faded(c, ease(age, 0, .69), () => {
    pond(c, age, true);
    c.save();
    c.translate(239 - age * 28, 169 + Math.sin(age * 1.6) * 13);
    c.rotate(.05 * Math.cos(age));
    c.scale(.86, .86);
    tadpole(c, age);
    c.restore();
    titleCard(c, t, title, m("lunch"), tr("四十亿年 · 第 6 集", "Four Billion Years · Episode 6"), tr("基因开关", "Gene Switches"));
  });
}
