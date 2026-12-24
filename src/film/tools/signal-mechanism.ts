import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, lerp, mix, ring, say, through, wash } from "../kit";
import { syringe } from "../learning/memory-art";
import { membrane } from "../membrane";
import { protein } from "../molecules";
import { blue, fragment, green, message, signalArcs, strand } from "./signal-art";

const { sin, PI } = Math;
const label = { size: 24, weight: 630 };
const oilInk = mix(C.oil, C.ink, .61);
const slate = mix(C.machine, C.ink, .49);
const pink = mix(C.selfish, C.paper, .64);
const rim = mix(C.selfish, C.ink, .47);

// The head is on the right. Both teeth meet on the bond at d/2.
// The extra group on bead two catches the upper jaw before it closes.
function bite(c: Pen, x: number, y: number, d: number, show: number, shut: number, slip: number) {
  const jaw = cached("jaw", () => plate(142, 131, p => {
    const shape = new Path2D("M69 125C67 98 57 87 36 85Q7 83 9 56Q-2 39 24 23Q35 1 57 10Q82 -2 97 17Q131 11 131 42Q145 67 115 80C85 91 77 96 73 125Z");
    const red = mix(C.selfish, C.proton, .37);
    fill(p, shape, red);
    p.save(); p.clip(shape);
    bloom(p, 49, 18, 59, 38, C.paper, .52, 30);
    bloom(p, 106, 75, 74, 40, rim, .65, 81);
    grain(p, shape, .71);
    line(p, "M25 25Q30 62 63 56T105 25M46 14Q45 32 65 32M19 55Q46 84 72 72Q104 67 116 43", wash(rim, .65), 2.2);
    line(p, "M67 86Q71 96 71 111M21 49Q15 37 28 30", wash(C.paper, .8), 3);
    p.restore();
    line(p, shape, rim, 2.7);
  }));
  for (const s of [-1, 1]) faded(c, show, () => {
    c.translate(x + d * .5 + 147 * slip, y + s * (81 * (1 - shut) + 32 * (1 - show) + 8 * slip));
    c.rotate(s * .37 * slip);
    c.scale(d / 70, -s * .76 * d / 70);
    c.drawImage(jaw, -71, -125, 142, 131);
  });
}

function enzyme(c: Pen, t: number, x: number, y: number, d: number, swap: number, from: number) {
  const hit = from + .6;
  const slip = ease(t, hit + .4, .6);
  const press = through(t, [from + .14, 0], [hit, .61], [hit + .23, .61], [hit + .61, .05]);
  const show = ease(t, from, .39) * (1 - ease(t, hit + .58, .34));
  c.save();
  c.translate(x, y + 4 * sin(PI * slip));
  strand(c, d, { swap });
  c.restore();
  bite(c, x, y, d, show, press, slip);
  faded(c, during(t, hit - .04, hit + .62, .17), () => {
    c.translate(x + .45 * d, y - 36);
    line(c, "M-14 0l-17 -7M-9 -9l-14 -21M8 -12l4 -18", C.proton, 3.4);
  });
}

function intact(c: Pen, t: number, attempt: number) {
  const hit = attempt + .64;
  say(c, tr("剪不动", "Can't cut"), 758, 272, {
    ...label, color: green, alpha: during(t, hit - .09, hit + 1.8, .24),
  });
}

// Five hollows receive the whole chain. The second has a recess for
// the bump, and the lower lip leaves the oily tether free to hang down.
function receiver(c: Pen, y: number, t: number, empty: number, open: number, tether = false) {
  c.save();
  c.translate(0, y);
  fill(c, "M759-555H965V555H759Z", C.water);
  c.save();
  c.translate(759, 0);
  c.rotate(-PI / 2);
  membrane(c, { x0: -580, x1: 580, thick: 59, gaps: [[-72, 72]], t });
  c.restore();
  const gap = 31 * open;
  for (const side of [-1, 1]) {
    c.save(); c.scale(1, side);
    // Leave the underside open up to the tether. Only the three
    // leading beads enter the lower jaw, in either direction.
    const first = side > 0 && tether ? 2 : 0;
    const lip = 379 + 70 * first;
    const jaw = new Path2D(`M${lip} ${15 + gap}`);
    for (let j = first; j < 5; j++) {
      const x = 414 + 70 * j;
      if (j === 3 && side < 0) {
        jaw.bezierCurveTo(x - 46, gap + 57, x + 24, gap + 52, x + 35, gap + 15);
      } else jaw.bezierCurveTo(x - 31, 45 + gap, x + 31, 45 + gap, x + 35, gap + 15);
    }
    jaw.lineTo(740, 2);
    jaw.lineTo(800, 0);
    jaw.bezierCurveTo(808, 68, 764, 96, 713, 86);
    jaw.bezierCurveTo(622, 106, 514 + 35 * first, 98, lip + 29, 85);
    jaw.quadraticCurveTo(lip - 24, 72, lip, 15 + gap);
    jaw.closePath();
    fill(c, jaw, mix(C.machine, C.paper, .42));
    c.save(); c.clip(jaw);
    bloom(c, 679, 85, 167, 39, slate, .55, 17);
    bloom(c, 457, 52, 139, 54, C.card, .58, 37);
    line(c, "M383 56Q425 91 475 62T570 64Q632 92 696 61T788 25", wash(slate, .44), 3);
    grain(c, jaw, .45); c.restore();
    line(c, jaw, slate, 2.5);
    c.restore();
  }
  faded(c, empty, () => {
    c.setLineDash([5, 5]);
    for (const x of [414, 484, 554, 624, 694]) line(c, oval(x, 0, 30), wash(blue, .67), 2);
  });
  say(c, tr("受体", "Receptor"), 651, 125, label);
  c.restore();
}

// Open passages are wider than a single bead, far narrower than albumin.
function filter(c: Pen, t: number, lift = 0, labelX = 158) {
  c.save();
  c.translate(0, -lift);
  // Keep the out-of-focus blood cells on the blood side.
  c.drawImage(cached("plasma-bank", () => plate(960, 300, p => {
    for (let i = 0; i < 12; i++) {
      bloom(p, 85 * i, 244, 190, 124, C.paper, .82, i + 1);
      bloom(p, 85 * i, 254, 240, 118, pink, .09, 51 + i);
    }
  })), 0, 155, 960, 300);
  c.drawImage(cached("filter", () => plate(960, 283, p => {
    const bed = new Path2D("M0 61H960V283H0Z");
    fill(p, bed, mix(C.water, C.paper, .52));
    for (let j = -3; j <= 2; j++) {
      p.save();
      p.translate(450 + 184 * j, 0);
      const foot = new Path2D("M43 27Q43 16 54 15Q78 9 129 15Q141 16 141 29L141 83Q141 97 127 99Q92 103 55 99Q41 96 43 84Z");
      fill(p, foot, pink);
      p.save(); p.clip(foot);
      bloom(p, 125, 69, 80, 45, C.selfish, .38, j + 93);
      bloom(p, 61, 27, 31, 24, C.paper, .73, j + 21);
      const nucleus = oval(102, 31, 23, 7, -.04);
      fill(p, nucleus, wash(rim, .74));
      line(p, "M84 31Q93 26 105 28", pink, .86);
      grain(p, foot, .48);
      for (let i = 0; i < 12; i++) line(p, 'M' + (73 + i * 4) + ' 90q22-14 17-31', wash(rim, .49), .96);
      p.restore();
      line(p, foot, rim, 2.3);
      line(p, "M47 55Q95 49 137 56M48 61Q85 56 136 61M52 41Q48 21 75 22", wash(rim, .73), 1.3);
      p.restore();
    }
    grain(p, bed, .24);
  })), 0, 369, 960, 283);
  for (let i = -2; i < 3; i++) for (const side of [-1, 1]) {
    const w = (t * .57 + i * .45 + side * .31 + 3) % 1;
    const x = 450 + i * 184 + side * 33;
    line(c, 'M' + x + ' ' + (348 + w * 115) + 'q-3 18 1 37', wash(blue, .35 * sin(PI * w)), 1.6);
  }
  say(c, tr("肾脏的滤网", "Kidney filter"), labelX, 337, { ...label, color: rim });
  c.restore();
}

function natural(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("tail", zh, en);
  const start = m("tail"), plain = a("这句话", "This message");
  const arrive = a("一个，是血里", "One is an enzyme"), snip = a("剪掉它的头", "snips off");
  const look = a("剪了头", "without a head"), miss = a("就没人听得懂了", "nobody understands");
  const kidney = a("另一个", "The other"), small = a("这么小的东西", "Anything that small");
  const leak = a("一下就漏出去", "leaks straight out");
  const zoom = ease(t, plain, Math.max(1.5, arrive - plain));
  const cut = snip + .14;
  const split = ease(t, cut, .78), drift = ease(t, look, miss - look);
  const loose = ease(t, miss + .36, .83);
  const sieve = ease(t, kidney, 1.1);
  const turn = ease(t, small - .33, leak - small + .29);
  const drop = clamp((t - leak) / Math.min(1.62, a("所以", "So in the drug") - leak + .23));
  const x = lerp(480 - 73 * zoom - 210 * split + 89 * drift - 101 * loose, 450, turn) + 9 * sin(t) * (1 - zoom);
  const y = lerp(260 + 6 * split - 6 * drift, 224 + 467 * drop ** 1.4, turn);
  const d = lerp(125, 70, zoom) - 19 * turn;
  const jaws = during(t, arrive, look + .23, .88);
  const shut = through(t, [snip - .34, 0], [cut, 1], [cut + .16, 1], [cut + .7, 0]);
  say(c, "GLP-1", 480, 395, { size: 36, color: blue, weight: 670, alpha: during(t, start, arrive, .65) });
  // Keep both missing beads clear of the receptor. Its open jaws never
  // close on the shortened chain.
  faded(c, ease(t, look - .29, .59) * (1 - sieve), () =>
    receiver(c, 260, t, drift, 1));
  faded(c, sieve, () => filter(c, t, 86 * turn, 802));
  c.save();
  c.translate(x, y + 44 * loose * (1 - turn));
  c.rotate(PI / 2 * turn - .07 * sin(t) * (1 - zoom));
  strand(c, d, { cut: split });
  c.restore();
  if (split > 0) {
    faded(c, 1 - ease(t, look, .62), () =>
      fragment(c, 477 + 154 * split, 260 - 141 * split, -.44 * split, d, split));
  }
  bite(c, 407, 260, 70, jaws, shut, 0);
  // Another, intact GLP-1 also fits through an adjacent opening.
  faded(c, ease(t, small - .23, .5), () => {
    c.translate(634, 160 + 531 * drop ** 1.4);
    c.rotate(PI / 2);
    strand(c, 51);
  });
  say(c, tr("酶", "Enzyme"), 270, 123, { ...label, color: slate, alpha: jaws });
  say(c, tr("扣不上", "Won't fit"), 479, 119, { size: 26, weight: 710, color: C.ink, alpha: during(t, miss, kidney + .32, .22) });
}

function drug(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("tail", zh, en);
  const start = b("所以", "So in the drug");
  const where = b("容易挨剪", "right where"), change = b("换了一颗", "one bead was swapped");
  const miss = b("剪刀就", "and now the enzyme");
  const oil = b("再给它装", "And the message was given"), load = b("搭在那种", "to hang on");
  const big = b("太大", "which can't leak out"), often = b("时不时", "Every so often");
  const letGo = b("它松开手", "the message lets go");
  const shout = b("去喊一声", "does its calling"), back = b("再搭回来", "and climbs back");
  intact(c, t, miss);
  if (t < oil) {
    const entry = ease(t, start, .84);
    const swap = ease(t, change, .74);
    const x = 437, y = 312, d = 78;
    const focus = during(t, where, miss + .08, .38) * (1 - during(t, change - .13, change + .86, .25));
    faded(c, entry, () => {
      c.translate(0, -68 * (1 - entry));
      enzyme(c, t, x, y, d, swap, miss);
      faded(c, focus, () => ring(c, x + d, y, 51, 54, ease(t, where, .47), green));
      say(c, tr("药", "Drug"), x, 416, { ...label, size: 28, color: green, alpha: 1 - ease(t, miss - .3, .3) });
    });
    return;
  }
  const rise = ease(t, oil, Math.min(1.49, load - oil)), tail = ease(t, oil, 1.05);
  const board = ease(t, load, 1.19), touch = ease(t, big, .43);
  const leave = Math.max(often, Math.min(big + 1.85, letGo - .75));
  const lift = .5 - .5 * Math.cos(PI * clamp((t - leave) / (letGo - leave)));
  const returnTime = clamp(m("stopping") - back - 1.5, .84, 1.21);
  const dock = clamp((t - letGo) / (shout - letGo)) * (1 - clamp((t - back) / returnTime));
  // Pull the tail clear of the pocket before crossing the nearer
  // lobe, then straighten the head before entering the receptor.
  const free = ease(dock, .29, .25);
  const across = .5 - .5 * Math.cos(PI * clamp((dock - .27) / .73));
  const y = 312 - 210 * rise + 18 * touch + 46 * lift;
  const ax = 367 + 83 * board - 257 * lift;
  const ay = y + 149 + 78 * (1 - board) + 137 * ease(dock, 0, .36);
  const d = 78 - 8 * rise;
  const x = lerp(ax + d - 8 * (1 - rise), 554, across);
  const cy = y - 6 * sin(PI * clamp(dock / .61)) ** 2;
  faded(c, ease(t, big - .29, .52) * (1 - ease(lift, 0, .22)), () => filter(c, t));
  faded(c, ease(lift, .19, .81), () => {
    receiver(c, 166, t, 0, 1 - ease(across, .91, .09), true);
    faded(c, 1 - ease(t, back, .44), () => signalArcs(c, 796, 166, t - shout));
  });
  protein(c, ax, ay, 289, { t, alpha: board });
  c.save();
  c.translate(x, cy);
  strand(c, d, { swap: 1, tail, loose: free });
  c.restore();
  say(c, tr("油性尾巴", "Oily tail"), 499, 215, { ...label, color: oilInk, alpha: during(t, oil + .62, load + .23) });
  say(c, tr("白蛋白", "Albumin"), 699, ay, { ...label, alpha: during(t, load + .11, big + .12) });
  say(c, tr("太大，漏不出去", "Too big to pass"), 727, 247, { ...label, color: green, alpha: during(t, big + .04, leave + .32, .31) });
  message(c, 538, 398, ease(t, shout, .4));
}

export function closeUp(c: Pen, t: number, m: Moments) {
  const next = m("tail", "所以", "So in the drug");
  faded(c, 1 - ease(t, next, .69), () => natural(c, t, m));
  if (t >= next) drug(c, t, m);
}

// A first glimpse of both changes, before the return to the same two
// encounters in slow motion.
export function copy(c: Pen, t: number, m: Moments) {
  const w = (zh: string, en: string) => m("weekly", zh, en);
  const shot = w("现在很火", "One of the weight-loss");
  const same = w("学的就是", "copies this very");
  const change = w("只是把它改", "It's been altered");
  const safe = w("让它不容易", "so it's hard");
  const hitch = w("再让它搭", "and it hitches");
  const copied = ease(t, same, .78), swap = ease(t, change, .74), board = ease(t, hitch, 1.74);
  const y = 312 - 189 * board;
  const x = 437 + 87 * board;
  const press = ease(t, same - .59, .96);
  faded(c, 1 - copied, () =>
    syringe(c, 135 + 68 * ease(t, shot, 1.2) + 31 * press, 362 - 86 * press, 1.24, press));
  faded(c, copied, () => {
    say(c, tr("减重针", "Weight-loss shot"), x, 416, {
      ...label, size: 28, color: green, alpha: 1 - ease(t, safe, .31),
    });
    intact(c, t, safe - .15);
    if (!board) return enzyme(c, t, x, y, 78, swap, safe - .15);
    protein(c, x - 70, y + 155 + 96 * (1 - board), 321, { t, alpha: board });
    c.save();
    c.translate(x, y);
    strand(c, 78 - 8 * board, { swap: 1, tail: ease(t, hitch, 1.21) });
    c.restore();
    say(c, tr("白蛋白", "Albumin"), 692, y + 157, { ...label, alpha: board });
  });
}
