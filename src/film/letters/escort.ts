// A reversible wait, then the step a porter cannot retrace.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { exchange, occupied } from "../../sims/trnaproof-model";
import { burst } from "../battery/light-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say } from "../kit";
import { phosphate } from "../membrane";
import { bead, keyline } from "../membrane-art";
import { aminoAcid, chain, machine, porter, ribosome, type Ribosome } from "../molecules";
import type { Point } from "../molecules-art";
import { timer } from "../replicators/spiegelman-art";
import { checking } from "./porters-checks";
import { words } from "./porters-reader";

const wrong = words[1], right = words[4]; // CUU and CAU at the same GUA as before.
const red = mix(C.selfish, C.ink, .22);
const trials = (() => {
  // Even the last two censuses, both eleven, disagree about which seats.
  const random = brushRandom(423067), rounds = [occupied(random)];
  for (let i = 0; i < 4; i++) rounds.push(exchange(rounds[i], random));
  return rounds;
})();

export function paint(c: Pen, t: number, m: Moments) {
  const first = m("wait", "让它们在第一关", "Why not leave them");
  const test = m("wait", "试试看", "Let's try it");
  const start = ease(t, first - .48, .73), grid = during(t, test + .31, m("escort") + .72, .7);
  if (start < 1) {
    checking(c, t, m);
    ring(c, 431, 209, 49, 31, ease(t, m("wait") + .37, .75), C.ink);
  }
  if (grid < 1) faded(c, start, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    if (t < test + 1.1) wish(c, t, m, first);
    else delivery(c, t, m);
  });
  faded(c, grid, () => waiting(c, t, m));
}

/** End-on in the census, the two lips of a reading slot with the porter between them. */
function seat() {
  return cached("reading-slot", () => plate(50, 46, c => {
    const back = new Path2D("M5 31C-2 22 4 6 14 6Q20 -1 33 4Q43 4 44 14Q50 20 45 31Q40 36 33 32L15 34Q8 38 5 31Z");
    const front = new Path2D("M5 33Q8 29 18 32Q26 35 41 31Q48 30 43 38Q39 44 30 42Q14 47 5 36Z");
    for (const body of [back, front]) {
      fill(c, body, mix(C.machine, C.paper, .81));
      c.save();
      c.clip(body);
      bloom(c, 37, 25, 21, 26, C.machine, .44, 95);
      grain(c, body, .69);
      c.restore();
      line(c, body, mix(C.inkSoft, C.paper, .5), 1.1);
    }
    dot(c, 25, 21, 16, C.paper);
    c.strokeStyle = C.machine;
    c.stroke();
    line(c, "M10 34Q19 39 29 37", C.machine, .9);
  }));
}

/** As in the course experiment, shape marks the fit, independently of colour. */
function mark(c: Pen, near: boolean, x: number, y: number, size: number, tilt = 0) {
  const tile = cached(near ? "near" : "match", () => plate(40, 40, p => {
    const body = new Path2D();
    if (near) body.roundRect(4, 4, 32, 32, 4);
    else body.arc(20, 20, 16, 0, 7);
    const ink = near ? C.selfish : mix(C.membrane, C.paper, .34);
    fill(p, body, ink);
    p.save();
    p.clip(body);
    bloom(p, 26, 31, 19, 16, C.ink, .21, 11);
    bloom(p, 13, 12, 18, 12, C.paper, .16, 4);
    grain(p, body, .53);
    p.restore();
    line(p, body, mix(ink, C.ink, .56), 1.7);
    if (near) line(p, "M11 20H29", C.paper, 5);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.drawImage(tile, -size / 2, -size / 2, size, size);
  c.restore();
}

function waiting(c: Pen, t: number, m: Moments) {
  const w = (zh: string, en: string) => m("wait", zh, en);
  const seats = w("这里有一百个座位", "Here are a hundred seats");
  const arrive = w("搬运工来来去去", "with porters coming");
  const most = w("大多坐着对的", "Most have the right");
  const count = w("有十来个", "and ten or so");
  const wait = w("等一会儿。", "Wait a while.");
  const few = w("有几个冒牌的", "A few of the wrong ones");
  const off = w("掉下去了", "drop off");
  const fill = w("又有新的撞进来", "someone new stumbles in");
  const mixed = w("里面也混着冒牌的", "and some of those");
  const more = w("再等。", "Wait some more.");
  const once = w("赶走一个", "One leaves");
  const returnAt = w("又来一个", "another turns up");
  const last = w("等多久", "as long as you like");
  c.drawImage(ground(), 0, 0, 960, 540);

  // Show the vacancy in slow motion the first time. In the model the two
  // events are simultaneous. Only an exchange that changes the fit is visible.
  const round = t < more ? 0 : t < once ? 1 : t < last ? 2 : 3;
  const before = trials[round], after = trials[round + 1];
  const start = [off, more, once, last][round];
  let n = 0;
  for (const [i, old] of before.entries()) {
    const x = 89 + i % 10 * 51, y = 41 + Math.floor(i / 10) * 46;
    const delay = (i * 37 % 101) / 100;
    const k = ease(t, seats - .25 + .044 * (i % 10 + Math.floor(i / 10)), .52);
    faded(c, k, () => c.drawImage(seat(), x - 25, y - 21, 50, 46));
    const leave = start + .5 * delay + (!round && !old ? 1.12 : 0);
    const land = [old ? fill : mixed, more + .5, returnAt, last + .5][round];
    const gone = ease(t, leave, .5), back = ease(t, Math.max(leave + .5, land + .5 * delay), .54);
    const first = ease(t, arrive + .72 * delay, .64);
    const swap = old !== after[i], near = swap && gone === 1 ? after[i] : old;
    const lift = swap ? gone - back : 0;
    const drift = 1 - first + lift, tilt = (delay - .5) * 2 * drift;
    const dx = Math.sin(i + t * 2.2) * .76 + tilt * 19;
    const dy = Math.cos(5 * i + t * 2.5) * .82 + drift * (swap && gone < 1 && first === 1 ? 30 : -30);
    // Count a red porter while its centre is inside the seat.
    if (near && dx * dx + dy * dy <= 16 ** 2) n++;
    const alpha = clamp(1 - drift);
    faded(c, alpha, () => mark(c, near, x + dx, y + dy, (near ? 31 : 28) * (1 + drift * .32), tilt));
    if (!round && swap) {
      const highlight = old ? during(t, few, fill) : during(t, mixed, more);
      faded(c, highlight, () => ring(c, x, y, 23, 21, highlight, red));
    }
  }
  say(c, tr("100 个座位", "100 seats"), 740, 176, { size: 38, weight: 700, alpha: during(t, seats, count + .22) });
  faded(c, during(t, most, count + .08), () => {
    mark(c, false, 675, 269, 54);
    say(c, tr("对的", "Right"), 718, 270, { size: 32, align: "left", weight: 650 });
  });
  faded(c, ease(t, count, .55), () => {
    mark(c, true, 675, 269, 54);
    say(c, tr("冒牌的", "Wrong"), 718, 270, { size: 31, weight: 650, color: red, align: "left" });
    const total = round ? 1 : 1 - during(t, off, mixed + .96);
    say(c, String(n), 727, 346, { size: 64, weight: 700, color: red, align: "right", alpha: total });
    say(c, "/ 100", 740, 349, { size: 40, weight: 600, align: "left", alpha: total });
  });
  faded(c, ease(t, wait, .56), () => {
    c.translate(740, 142);
    c.scale(.96, .96);
    timer(c, 20, clamp((t - wait) / (m("escort") - wait)));
  });
}

// Anchor both examples to this same GUA. As the view draws back, the end
// of the chain that was above the frame comes into sight.
const cx = 360, slip = 438, width = 580;
type Site = Parameters<NonNullable<Ribosome["inside"]>>[1];

function chamber(c: Pen, t: number, light: number, loose: boolean, inside: (s: Site) => void) {
  ribosome(c, cx, slip, width, {
    t, cut: 1, seq: "AAGGGUUUUGUAGUAGUAAACCGUACCGGACUGCAUCGACGA", codon: 3,
    mark: i => ({ highlight: i >= 12 && i <= 14 && !(loose && i === 13) ? light : 0 }),
    inside: (_, site) => inside(site),
  });
}

function peptide(c: Pen, t: number, { pitch: p, seats: [[left, y]], tunnel }: Site, spread = 1.08, bond = 0) {
  const h = y - p * 5.55, tail = cx - p * spread;
  porter(c, left, y, p, { anticodon: right.anticodon, t, tip: [tail - 20 * bond, h + 56 * bond] });
  const [a, b] = tunnel(1);
  const path: Point[] = [[tail, h], tunnel(.68), tunnel(.92), [a + 15, b - 38]];
  for (let i = 1; i < 10; i++) path.push([a + 15 - 71 * i, b - 38 + 16 * Math.sin(.95 * i - t)]);
  faded(c, bond, () => {
    line(c, `M${tail} ${h}H${2 * cx - tail}`, C.ink, 18);
    line(c, `M${tail} ${h}H${2 * cx - tail}`, C.energy, 9);
  });
  chain(c, path, p * .88, { seq: "VFGKAFLTKGTCRK" });
}

function mismatch(c: Pen, x: number, y: number, k: number) {
  faded(c, k, () => {
    ring(c, x, y + 24, 27, 56, k, red);
    line(c, `M${x - 8} ${y + 19}l16 9m-16 0l16 -9`, red, 3);
  });
}

function wish(c: Pen, t: number, m: Moments, first: number) {
  const stay = m("wait", "多待一会儿", "a bit longer");
  const drop = m("wait", "自己掉光", "have dropped off");
  const leaving = ease(t, drop, 1.32), light = during(t, first, drop + .45);
  chamber(c, t, light, true, site => {
    peptide(c, t, site);
    const { seats: [, [x, y]], pitch: p } = site;
    const a = x + 2 * Math.sin(16 * t) + 335 * leaving, b = y - 5 - 63 * leaving;
    porter(c, a, b, p, { ...wrong, t, right: true, tip: [a + 86, b - 204], alpha: 1 - leaving,
      mark: i => ({ highlight: i === 1 ? 0 : light }) });
    mismatch(c, x, y, light);
  });
  say(c, tr("第一关", "First check"), 766, 289, { size: 28, weight: 650, alpha: light });
  faded(c, during(t, stay, drop + .3, .55), () => {
    c.translate(766, 165);
    timer(c, 20, clamp((t - stay) / 4));
  });
}

/** The pin from the first two checks, now seen as a flap hinged on the rim. */
function flap(c: Pen, open: number) {
  c.save();
  c.translate(585, 97);
  c.rotate(1.46 * open);
  const bar = "M0 0V109";
  line(c, bar, C.paper, 26);
  line(c, bar, keyline, 21);
  line(c, bar, mix(C.machine, C.paper, .41), 15);
  line(c, "M-3 12V105", C.paper, 2.3);
  for (let y = 52; y < 109; y += 5) line(c, `M-1 ${y}l8 -5`, C.inkSoft, 1.15);
  dot(c, 0, 0, 21, keyline);
  dot(c, 0, 0, 15, C.energy);
  dot(c, 0, 0, 7, keyline);
  c.restore();
}

/** One terminal phosphate fits the bite in the spent token, just as on ATP. */
function token(c: Pen, x: number, y: number, name: number, split: number) {
  const tint = mix(C.energy, C.proton, .39);
  const glow = cached("gtp-glow", () => plate(196, 130, p => {
    bloom(p, 98, 65, 76, 47, C.energy, .45, 82);
  }));
  const pill = (spent: boolean) => cached(spent ? "gdp" : "gtp", () => plate(124, 62, p => {
    p.translate(62, 31);
    const end = spent ? "H25Q8 0 25 28" : "H29C45-28 59-16 59 0S45 28 29 28";
    const shape = new Path2D(`M-43 -28${end}H-43Q-59 28-59 0T-43 -28Z`);
    fill(p, shape, mix(tint, C.paper, spent ? .64 : .18));
    p.save();
    p.clip(shape);
    bloom(p, 7, 22, 44, 34, tint, spent ? .2 : .75, 13);
    bloom(p, -39, -20, 35, 15, C.paper, .38, 19);
    grain(p, shape, .66);
    p.restore();
    line(p, shape, mix(C.energy, C.ink, .74), 2.5);
  }));
  faded(c, 1 - split, () => {
    c.drawImage(glow, x - 98, y - 65, 196, 130);
    c.drawImage(pill(false), x - 62, y - 31, 124, 62);
    say(c, "GTP", x - 20, y + 1, { size: 29, weight: 700, halo: false, alpha: name });
  });
  faded(c, split, () => c.drawImage(pill(true), x - 62, y - 31, 124, 62));
  const px = x + 37 + 90 * split, py = y - 81 * split;
  bead(c, px, py, 22, C.energy, "");
  faded(c, split, () => phosphate(c, px, py, 22));
  burst(c, x + 31, y, 52, split);
}

function escort(c: Pen, x: number, y: number, t: number, open: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-Math.PI / 2);
  machine(c, 0, 0, 237, { t, open });
  c.restore();
}

// A new subpath restarts a canvas dash. Ink the two barbs only after
// the shaft has reached their shared tip.
function arrow(c: Pen, shaft: string, length: number, head: string, k: number, ink: string) {
  for (const [width, color] of [[9, C.paper], [4, ink]] as const) {
    drawn(c, shaft, length, k / .93, color, width);
    drawn(c, head, 31, clamp((k - .93) / .07), color, width);
  }
}

function delivery(c: Pen, t: number, m: Moments) {
  const e = (zh: string, en: string) => m("escort", zh, en);
  const door = e("就得有一道门", "you need a door");
  const one = e("只能往里走", "that only opens");
  const exit = e("谁从里面掉出来", "whoever falls out");
  const reset = e("都得从头再来", "has to start all over");
  const come = e("搬运工不是自己来的", "A porter doesn't come alone");
  const protein = e("有个蛋白质护送它", "A protein escorts it");
  const cost = e("带着一份能量", "carries a bit of energy");
  const name = e("叫 GTP", "called GTP");
  const read = e("字母看着对", "If the letters look right");
  const split = e("GTP 就拆开", "the GTP is split");
  const out = e("护送的松手走了", "the escort lets go");
  const lock = e("这一下", "And now");
  const alone = e("座位上只剩", "The porter is on its own");
  const firm = e("粘得牢的", "If it sticks well");
  const swing = e("往里一摆", "it swings in");
  const join = e("珠子接上", "and its bead gets joined on");
  const bad = e("粘不牢的", "If it doesn't");
  const drop = e("掉出去", "it falls out");
  const again = e("想再来", "Want another try");
  const seek = e("重新找个护送的", "find a new escort");
  const fresh = e("带上一份新的", "with a fresh GTP");
  const queue = e("从第一关排起", "and start again");

  const close = ease(t, lock + .54, 2.37) * (1 - ease(t, drop, 1.81));
  const widen = ease(t, again, 2.35), scale = 1 + .15 * close - .37 * widen;
  const move = ease(t, come, 1.55);
  const land = ease(t, read - 1.1, 1.43);
  const spent = ease(t, split, Math.min(.88, out - split)), free = ease(t, out, .68);
  const leave = ease(t, out + .31, 1.34), inside = ease(t, out + .22, lock - out + .04);
  const shut = ease(t, lock, .68);
  const meet = ease(t, swing, join - swing + .15), bond = ease(t, join, .4);
  const other = Math.max(bad, join + 1.9), replace = ease(t, other, .4);
  const fall = ease(t, Math.max(drop, other + .68), 1.27);
  const loose = 1 - ease(fall, 0, .18);
  const light = during(t, read, out + .4) + during(t, firm, swing + .42) + replace * loose;
  c.save();
  c.translate(53 * close, slip * (1 - scale));
  c.scale(scale, scale);
  chamber(c, t, light, replace > .5, site => {
    const { seats: [, [x, y]], pitch: p } = site;
    const h = y - 5.55 * p;
    const spread = 1.08 - .35 * meet + .33 * bond;
    const tip = cx + p * spread;
    faded(c, 1 - replace, () => peptide(c, t, site, spread, bond));
    faded(c, replace, () => peptide(c, t, site));
    const demo = during(t, one, exit + .45, .56);
    faded(c, ease(t, door, .54), () => flap(c, demo + (1 - demo) * move * (1 - shut)));
    faded(c, during(t, one, exit + .16), () => {
      arrow(c, "M760 157Q647 146 459 187", 304, "M459 187l20 -22M459 187l29 8", clamp((t - one) / .99), keyline);
    });
    faded(c, during(t, exit, come + .25), () => {
      const loop = "M454 223C474 338 775 402 820 281Q837 217 782 168";
      const k = clamp((t - exit) / (Math.min(come - .26, reset + .98) - exit));
      arrow(c, loop, 565, "M782 168l-2 25M782 168l25 3", k, red);
    });

    // The foot stays on the message. First the escort releases the tip,
    // then the tip crosses the hinge, and only later swings to the chain.
    const a = x + 290 * (1 - land) + 159 * (1 - move);
    const b = y - (1 - land) * (35 + 5 * Math.sin(2 * t));
    const tx = lerp(a + lerp(20, 171, land) - 139 * inside, tip, meet);
    const ty = lerp(b - 5.09 * p + 27 * land - 18 * inside, h, meet) - 19 * Math.sin(meet * Math.PI);
    const ex = tx + 47 + 363 * leave + 139 * inside, ey = ty - 56 * leave;
    faded(c, move * (1 - leave), () => escort(c, ex, ey, t, free));
    faded(c, move * (1 - replace), () => {
      porter(c, a, b, p, { anticodon: right.anticodon, t, right: true, tip: [tx, ty], mark: () => ({ highlight: light }) });
      aminoAcid(c, tx, ty, p * .88, { kind: right.amino });
      burst(c, cx, h, 62, clamp((t - join) / .88));
      ring(c, cx, h, 16, 27, bond, red);
    });
    faded(c, ease(t, cost, .55) * (1 - leave), () => token(c, ex + 57, ey, ease(t, name, .48), spent));
    faded(c, during(t, protein, cost + .2), () => {
      line(c, `M646 60L${ex - 22} ${ey - 69}`, C.ink, 2);
      say(c, tr("护送蛋白", "Escort protein"), 633, 56, { size: 25, weight: 650, align: "right" });
    });
    faded(c, during(t, lock, alone + .21), () => ring(c, 585, 205, 29, 29, shut, red));

    // The other possible delivery at the same word, already past the flap.
    faded(c, replace, () => {
      const jitter = (1 - fall) * 3 * Math.sin(23 * t);
      const px = lerp(x + jitter, (755 + 35 * widen - 53 * close) / scale, fall);
      const py = y - 5 - 43 * fall - 96 * widen;
      const u = px + 32 + 2 * jitter - 30 * Math.sin(Math.PI * fall);
      const v = py - 211 + 96 * Math.sin(Math.PI * fall);
      const find = ease(t, seek, 1.15);
      const gx = u + 47 + 168 * (1 - find);
      faded(c, ease(t, seek, .8), () => escort(c, gx, v, t, 1 - find));
      porter(c, px, py, p, { ...wrong, right: true, t, tip: [u, v], mark: i => ({ highlight: i === 1 ? 0 : light }) });
      mismatch(c, x, y, loose);
      faded(c, ease(t, fresh, .61), () => token(c, gx + 57, v, 1, 0));
    });
    const lineUp = ease(t, queue - .34, .71);
    faded(c, .36 * ease(widen, .79, .21) + .64 * lineUp, () => {
      for (const i of [0, 1]) {
        const px = 747 + 252 * i, py = 338 - 48 * i + Math.sin(t * 2 + i) * 6;
        escort(c, px + 79, py - 211, t + i, 0);
        porter(c, px, py, p, { ...right, right: true, t: t + i, tip: [px + 32, py - 211] });
        token(c, px + 136, py - 211, 1, 0);
      }
    });
  });
  c.restore();
  faded(c, ease(t, queue, .55), () => {
    line(c, "M401 170L379 202", keyline, 2);
    say(c, tr("第一关", "First check"), 414, 145, { size: 25, weight: 650 });
  });
}
