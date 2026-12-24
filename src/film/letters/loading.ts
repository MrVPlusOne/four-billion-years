// A ribosome can check the foot of a porter. Follow the other end
// back to the protein that chose what to hang on it.
import { tr } from "../../i18n";
import { bloom, dot, line, plate, type Pen } from "../../sims/illustration";
import { burst } from "../battery/light-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { crowd } from "../membrane";
import { aminoAcid, porter, ribosome, slip } from "../molecules";
import { ribbon, type Point } from "../molecules-art";
import { bead, enzyme, family, first, seat, second, trace } from "./loading-art";
import { dictionary } from "./porters";
import { words } from "./porters-reader";

const specks = crowd(913, 145, { x0: -20, x1: 980, y0: -20, y1: 560 });
const ink = mix(C.ink, C.membrane, .62);
const ile = words.find(w => w.amino === "I")!;

export function paint(c: Pen, t: number, m: Moments) {
  const back = m("loading", "所以", "So the proteins");
  const slide = ease(t, back, .7);
  c.lineJoin = c.lineCap = "round";
  c.drawImage(ground("water"), 0, 0, 960, 540);
  for (const [i, [x, y]] of specks(t * .53).entries()) {
    dot(c, x, y, 1.4 + i % 5, wash(i % 3 ? ink : C.card, .04 + i % 4 * .025));
  }
  faded(c, 1 - slide, () => mistake(c, t, m));
  const more = m("edit", "许多这样的蛋白质", "Many of these proteins");
  const close = during(t, m("edit"), more + 2.1, 1.85);
  faded(c, slide, () => camera(c, 480 - 112 * close, 270 - 58 * close, 1 + .35 * close, () => loading(c, t, m)));
}

function mistake(c: Pen, t: number, m: Moments) {
  const match = m("loading", "字母对上了", "The letters match");
  const wrong = m("loading", "挂错了", "the wrong bead");
  const ignore = m("loading", "核糖体可不管", "The ribosome won't notice");
  const check = m("loading", "它只看字母", "It checks the letters");
  const cargo = m("loading", "不看货", "not the cargo");
  const focus = ease(t, m("loading") + .18, match - m("loading") - .36);
  const light = ease(t, match, .52), swap = ease(t, wrong, .46);
  const close = ease(t, ignore, .75), bond = ease(t, ignore + .68, .45);
  const release = ease(t, ignore + 1.1, .68);
  faded(c, 1 - ease(focus, 0, .25), () => dictionary(c, t, m, true));
  // Pick up the second pair in the spread, at exactly its old position.
  const p = lerp(31, 45, focus), x = lerp(306, 480 + 1.68 * p, focus);
  const y = lerp(329, 427 - 1.18 * p, focus);
  const a = 480 - p * lerp(1.58, 1.04, close), b = x + p * lerp(1.1, -.64, close);
  const h = y - p * 5.55;
  const arch = ease(t, match - .25, .54);
  faded(c, arch, () => {
    ribosome(c, 480, 427, 625, {
      seq: "UCUCCUGGUUCCAUGGAAGGCUAUGUAAAA", codon: 4, t, cut: 1,
      mark: i => ({ highlight: Number(i >= 15 && i < 18 && light >= .5) }),
    });
    porter(c, 480 - 1.68 * p, 427 - 1.18 * p, p, {
      anticodon: words[0].anticodon, tip: [a - release * 39, h + release * 71], t,
    });
    faded(c, bond, () => {
      line(c, `M${a} ${h}H${b}`, C.ink, 19);
      line(c, `M${a} ${h}H${b}`, C.energy, 10);
    });
    aminoAcid(c, a, h, p * .88, { kind: words[0].amino });
  });
  faded(c, 1 - arch, () => slip(c, [[x - 1.5 * p, y + 1.18 * p], [x + 1.5 * p, y + 1.18 * p]], { seq: words[1].word }));
  porter(c, x, y, p, { t, tip: [b, h], anticodon: words[1].anticodon, mark: () => ({ highlight: Number(light >= .5) }) });
  aminoAcid(c, b, h, p * .88, { kind: "E", alpha: 1 - swap });
  aminoAcid(c, b, h, p * .88, { kind: "S", alpha: swap });
  faded(c, 1 - close, () => ring(c, b, h, 55, 53, swap));
  burst(c, 480, h, 56, clamp((t - ignore - .7) / .68));
  ring(c, x, y + 26, 89, 70, ease(t, check, .5), ink);
  ring(c, b, h, 49, 52, ease(t, cargo, .48));
}

function loading(c: Pen, t: number, m: Moments) {
  const many = m("loading", "它们有二十来种", "There are about twenty kinds");
  const each = m("loading", "差不多一种", "roughly one");
  const close = m("loading", "每一种", "Each of them");
  const pocket = m("loading", "一个口袋", "a pocket");
  const fit = m("loading", "正好装得下", "just right");
  const feel = m("loading", "它还要摸一摸", "And it feels");
  const check = m("loading", "看看是不是", "to make sure");
  const wide = during(t, many, close + .82, .8);
  faded(c, wide, () => family(c, t, clamp((t - each) / (close - each))));
  if (wide === 1) return;
  const red = t < each;
  const reach = ease(t, feel, check - feel);
  const compare = ease(t, m("edit"), .76);
  const reveal = ease(t, m("edit", "第二个口袋", "a second pocket"), .92);
  const narrow = during(t, m("edit"), m("edit", "好办", "That's easy"), .46)
    + during(t, m("edit", "前一个口袋", "The first pocket"), m("edit", "后一个口袋", "The second gets"), .46);
  faded(c, 1 - wide, () => {
    enzyme(c, t, red, reveal, red ? 1 : reach, narrow);
    const pair = red ? words[1] : ile;
    const pick = red ? clamp((t - m("loading", "得格外小心", "very careful")) / .95) : clamp((t - fit) / 1.16);
    faded(c, 1 - compare, () => {
      trace(c, red ? "E" : "I", red ? pick : during(t, pocket, feel));
      const x = first - 142 * (1 - ease(pick, 0, .68));
      bead(c, x, seat + 136 * (1 - ease(pick, .31, .69)), red ? "E" : "I");
      const touch = red ? 0 : ease(t, check + 1.06, .83);
      porter(c, 480, 428, 44, {
        anticodon: pair.anticodon, t, tip: [lerp(462, first, touch), lerp(220, seat + 20, touch)],
        mark: i => ({ highlight: Number(!red && t >= check + (2 - i) * .28 + .22) }),
      });
      if (!red) contacts(c, reach, ease(t, check + 1.2, .56));
    });
    faded(c, compare, () => edit(c, t, m, reveal, narrow));
  });
}

// The upper contact closes first, then the one beside the anticodon.
function contacts(c: Pen, reach: number, leave: number) {
  for (const [i, d] of ["M521 359Q494 361 487 374", "M552 392Q549 405 549 430", "M524 459Q487 471 437 457"].entries()) {
    const k = ease(reach, i * .28, .44) * (1 - leave);
    faded(c, k, () => {
      line(c, d, C.paper, 10);
      line(c, d, ink, 5);
    });
  }
}

function labels(c: Pen, firstOn: number, secondOn: number) {
  const label = (name: string, x: number, rim: number, alpha: number) => faded(c, alpha, () => {
    const leader = `M${x} 207V163L${rim} 126`;
    line(c, leader, C.paper, 5);
    line(c, leader, C.ink, 1.8);
    dot(c, rim, 126, 4, C.ink);
    const paper = cached("label", () => plate(276, 94, p => {
      bloom(p, 138, 47, 101, 27, C.paper, 1, 48);
      bloom(p, 138, 47, 98, 28, C.paper, .99, 17);
    }));
    c.drawImage(paper, x - 138, 177, 276, 94);
    say(c, name, x, 224, { size: 26, weight: 650 });
  });
  label(tr("第一个口袋", "first pocket"), 133, 291, firstOn);
  label(tr("第二个口袋", "second pocket"), 810, 661, secondOn);
}

// Hold the anticodon still. Clear the lip of the first pocket before
// crossing to the second. Only the short branch can pass its right lip.
function swing(k: number, short: boolean): Point {
  const progress = clamp((k - .18) / .65);
  const x = lerp(first, second, (1 - Math.cos(Math.PI * progress)) / 2);
  const clear = short ? 245 : 270;
  const y = through(k, [0, seat], [.34, clear], [.66, clear], [1, short ? seat : 251]);
  return [x, y];
}

// Expose a short stretch of the tether just beneath the editing site.
// Cut across it, letting the two ends recoil before the bead falls away.
function held(c: Pen, t: number, x: number, y: number, short: boolean, snip = 0) {
  const recoil = ease(snip, .11, .41);
  const fall = ease(snip, .34, .55);
  const gap = short ? 43 * ease(x, 495, 94) * (1 - ease(y, seat, 95)) : 0;
  porter(c, 480, 428, 44, {
    t, anticodon: ile.anticodon, tip: [x - recoil * 188, y + 20 + gap + 54 * recoil],
  });
  if (gap > 0 && snip < .2) {
    faded(c, 1 - ease(snip, .1, .08), () => ribbon(c, `M${x} ${y + 34}v${gap + 3}`, 12));
  }
  bead(c, x - 53 * ease(fall, .47, .53), y + 149 * fall, short ? "V" : "I");
  if (snip > 0) faded(c, during(snip, 0, .38, .08), () => {
    const width = 31 * ease(snip, 0, .16);
    const cut = `M${x - width} ${y + 65}l${2 * width} -12`;
    line(c, cut, C.paper, 10);
    line(c, cut, C.selfish, 5);
    burst(c, x, y + 65, 38, clamp(snip * 2.7));
  });
}

// Follow the longer branch of isoleucine until it catches on the right
// lip of a valine pocket. The converse trial uses the larger pocket.
function reject(c: Pen, k: number, comparing?: number) {
  const align = comparing === undefined ? 1 : ease(k, 0, .3), leave = ease(k, .73, .27);
  const y = through(k, [0, 301], [.19, 301], [.44, 225], [.7, 225], [1, 364]);
  const size = lerp(1.21, 1, align);
  faded(c, 1 - ease(k, .8, .2), () => {
    c.translate(lerp(211, first, align) - 89 * leave, y);
    c.scale(size, size);
    bead(c, 0, 0, "I");
    if (comparing) faded(c, 1 - ease(k, 0, .15), () => ring(c, 55, -55, 29, 29, comparing, ink));
  });
  burst(c, first + 66, 151, 37, clamp((k - .44) * 3.6));
}

function edit(c: Pen, t: number, m: Moments, reveal: number, narrow: number) {
  const at = (zh: string, en: string) => m("edit", zh, en);
  const alike = at("长得实在太像了", "look an awful lot alike");
  const big = at("大一点的", "One that's too big");
  const easy = at("好办", "That's easy");
  const small = at("小一点的", "But one that's");
  const slips = at("掉进大口袋", "can slip right in");
  const ask = at("怎么办", "So what do you do");
  const smaller = at("比第一个还小", "even smaller");
  const right = at("该留下的那颗", "The right bead");
  const wrong = at("要是搬运工", "But if the porter");
  const load = at("搬运工挂上了", "the porter has");
  const fits = at("它正好伸得进去", "that one fits");
  const cut = at("就给剪下来了", "and it gets snipped off");
  const recap = at("前一个口袋", "The first pocket");
  const again = at("后一个口袋", "The second gets");
  const both = at("两道筛子", "Two sieves");
  const keep = at("留下来的", "and very little");

  const outline = during(t, big, ask) + during(t, recap, again) + ease(t, both);
  trace(c, "I", outline * (1 - narrow));
  trace(c, "V", outline * narrow, first);
  trace(c, "V", during(t, smaller - .65, recap) + ease(t, again));
  labels(c, ease(t, big + .26), reveal);

  const compare = ease(t, alike, .68);
  faded(c, 1 - ease(t, big, .37), () => {
    c.translate(444, 301 + 2 * Math.sin(t + 1));
    c.scale(1.21, 1.21);
    bead(c, 0, 0, "V");
    ring(c, 26, -23, 29, 29, compare, ink);
  });
  reject(c, clamp((t - big) / (easy - big)), compare);
  // Show the close fit once more before the smaller bead takes its place.
  const settle = ease(t, easy, .69);
  faded(c, during(t, easy, slips + .12, .41), () => {
    bead(c, first, lerp(282, seat, settle), "I");
  });
  const enter = ease(t, slips, .86);
  faded(c, during(t, small, smaller, .61), () => {
    const align = ease(t, small, slips - small + .25);
    bead(c, first + 91 * (1 - align), lerp(307, seat, enter), "V");
  });
  // The two trials use the same scale and the same hand-off.
  const attempt = clamp((t - right) / 1.07);
  const change = ease(t, wrong + .39, .46);
  faded(c, ease(t, smaller - .25, .55) * (1 - change), () => {
    held(c, t, ...swing(attempt, false), false);
    burst(c, second + 63, 166, 42, clamp((t - right - .99) / .74));
  });
  const start = lerp(load, fits, .53);
  const touch = Math.min(wrong + .8, lerp(load, start, .42));
  const lift = ease(t, touch, start - touch);
  const across = clamp((t - start) / (fits - start + .25));
  faded(c, change * (1 - ease(t, recap + .17, .46)), () => {
    if (lift < 1) {
      porter(c, 480, 428, 44, { t, anticodon: ile.anticodon, tip: [first + 95 * (1 - lift), seat + 20 + 90 * (1 - lift)] });
      bead(c, first, seat, "V");
    } else held(c, t, ...swing(across, true), true, clamp((t - cut) / 1.12));
  });

  const replay = clamp((t - recap) / (again - recap));
  faded(c, ease(replay, 0, .21), () => reject(c, replay));
  faded(c, during(t, again, both + .41, .42), () => {
    held(c, t, second, seat, true, clamp(t - lerp(again, both, .45)));
  });
  faded(c, ease(t, both, .6), () => {
    const leave = ease(t, keep, 1.2);
    held(c, t, first - 20 * leave, seat + 137 * leave, false);
  });
}
