// Two chances to come loose, on opposite sides of the energy payment.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { batchSize, outcome, Sample } from "../../sims/trnaproof-model";
import { burst } from "../battery/light-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say } from "../kit";
import { crowd, water } from "../membrane";
import { aminoAcid, chain, machine, porter, ribosome } from "../molecules";
import type { Point } from "../molecules-art";

const wrong = { anticodon: "CUU", amino: "E" }, right = { anticodon: "CAU", amino: "V" };
const drops = crowd(33, 35, { x0: 575, y0: 30, x1: 980, y1: 380 });
const drift = crowd(422, 5, { x0: 666, y0: 164, x1: 960, y1: 353 });
const red = mix(C.selfish, C.ink, .22);

export function checking(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("misread", zh, en);
  const knock = at("水分子", "Water molecules"), stumble = at("碰巧", "they stumble");
  const match = at("字母全对", "When all the letters"), firm = at("粘得牢", "sticks firmly");
  const near = at("只差一个字母", "With one letter wrong"), stick = at("也能粘", "it still sticks");
  const test = (zh: string, en: string) => m("twochecks", zh, en);
  const answer = m("twochecks"), twice = test("查两遍", "It checks twice");
  const weak = test("粘得不牢", "don't stick well"), fall = test("先掉下去", "fall off first");
  const stays = test("留下来的", "For any porter"), spend = test("机器花掉一份能量", "the machine spends");
  const swing = test("把它往里", "moves it one step"), oneWay = test("这一步", "That step");
  const gap = test("珠子先不接", "the bead isn't joined"), wait = test("再等一下", "a short wait");
  const drop = test("又多了一次", "another chance"), count = test("打个比方", "Let's say");
  if (t >= count + .61) return tally(c, t, m);
  // Compare two trials of CUU at GUA. Keep the survivor in view while
  // its neighbour comes loose, then follow it through the second check.
  const pair = ease(t, twice - .56, weak - twice + .56);
  const zoom = ease(t, stays, spend - stays);
  const split = pair * (1 - zoom);
  const trial = (survivor: boolean) => {
    const noise = during(t, knock, match + 1, .7);
    const busy = 1 - ease(t, match, .84);
    faded(c, busy, () => {
      for (const [i, [x, y]] of drift(t * 1.23).entries()) {
        const p = 12 + i * 2;
        const species = [wrong, right, { anticodon: "AAG", amino: "F" }][i % 3];
        c.save();
        c.translate(x, y);
        c.rotate(.45 * Math.sin(t * 1.27 + 3 * i) + .2 * noise * Math.sin(t * 6.1 + i));
        porter(c, 0, p * 1.5, p, { ...species, t, alpha: .36 });
        c.restore();
      }
      faded(c, .77 * noise, () => {
        for (const [i, [x, y]] of drops(1.8 * t).entries()) water(c, x, y, 5 + i % 4, { angle: i + t * 3 });
      });
    });

    // Watch a good fit, then look at another copy of the very same word.
    // The first is now on the left, carrying the end of the chain.
    const bind = ease(t, stumble, match - stumble + .48);
    const handover = ease(t, firm, .59 * (near - firm));
    const pass = ease(t, firm + .15, near - firm - .12);
    const fit = Number(during(t, match, near, .36) >= .5);
    ribosome(c, 372, 429, 478, {
      t, cut: 1, seq: "AAGGGUUUUGUAGUAGUAAACCGUACCGGACUG", codon: 3 + pass,
      mark: i => ({ highlight: i >= 12 && i < 15 ? fit : 0 }),
      inside(c, { pitch: p, seats, tunnel }) {
        const [[left, y], [x]] = seats, h = y - p * 5.55, tail = left + 23;
        const oldX = lerp(left, 137, pass);
        porter(c, oldX, y - 72 * pass, p, { t, anticodon: "CAU", alpha: 1 - pass, tip: [oldX + 23, h] });
        const pos = lerp(770 + 61 * Math.sin(t * 2.6) + 19 * Math.sin(t * 10), x, bind) - pass * (x - left);
        const bottom = lerp(347 + 32 * Math.cos(t * 1.57) + 13 * Math.sin(t * 6), y, bind);
        const head = lerp(lerp(pos + 15, tail + 53, handover), tail, pass);
        const rise = bottom - p * 5.55;
        porter(c, pos, bottom, p, { anticodon: right.anticodon, t, tip: [head, rise], mark: () => ({ highlight: fit }) });
        const [a, b] = tunnel(1);
        const path: Point[] = [[tail, h], tunnel(.67), tunnel(.91), [a + 28, b - 3]];
        for (let j = 1; j <= 16; j++) path.push([a + 28 + 45 * j, b + 11 * Math.sin(.72 * j - t * .7)]);
        const links = path.slice(0, -1).map(([x, y], i): Point =>
          [lerp(x, path[i + 1][0], pass), lerp(y, path[i + 1][1], pass)]);
        if (handover > .63) links.unshift([head, rise]);
        else aminoAcid(c, head, rise, .69 * p, { kind: right.amino });
        chain(c, links, p * .69, { seq: (handover > .63 ? "V" : "") + "VFGKAFLTKGTCRKQAVEGE" });

        const enter = ease(t, near, stick - near + .33);
        const gone = survivor ? ease(t, drop, 1.28) : ease(t, fall, Math.min(.86, stays - fall));
        const inside = ease(t, swing, 1.1);
        const tremble = 1.8 * Math.sin(t * 23) + .8 * Math.sin(t * 36);
        const offset = (1 - enter) * 284 + 252 * gone;
        const vx = x + offset + tremble, vy = y - 4 - 64 * (1 - enter) - 37 * gone;
        const tx = vx + lerp(110, -9, inside) + tremble * 1.6, ty = vy - 179 - 10 * inside - 14 * Math.sin(inside * Math.PI);
        const there = enter * (1 - gone);
        const point = ease(t, stick, .52) * ease(there, .78, .22) * (1 - ease(t, swing, .44));
        const cost = ease(t, spend, .4);
        const mark = ease(t, oneWay, .52);
        faded(c, during(t, swing, gap, .65), () => {
          drawn(c, "M541 153Q488 98 420 136", 166, inside, C.paper, 6);
          drawn(c, "M541 153Q488 98 420 136", 166, inside, C.ink, 2.8);
          drawn(c, "M428 117L420 136L441 141", 46, mark, C.ink, 3.5);
          // The pin turns behind the upper arm and stays there.
          c.translate(491, 151);
          const click = ease(t, swing + .72, .46);
          c.rotate(.9 - 2.04 * click);
          line(c, "M0 0L-38 41", C.paper, 12);
          line(c, "M0 0L-38 41", C.ink, 6);
          dot(c, 0, 0, 10, C.ink);
          dot(c, 0, 0, 6, C.energy);
        });
        faded(c, there, () => {
          // The escort opens when the end of the gold token breaks off.
          faded(c, ease(t, stays, .78) * (1 - inside), () => {
            c.translate(tx + 81 + inside * 120, ty + 9);
            c.rotate(-Math.PI / 2);
            machine(c, 0, 0, 163, { t, open: .3 + .7 * inside });
          });
          porter(c, vx, vy, p, { ...wrong, t, right: true, tip: [tx, ty],
            mark: j => ({ highlight: Number(j !== 1 && point >= .5) }) });
          faded(c, point, () => {
            ring(c, vx, y + p * .56, 24, 53, point, red);
            line(c, `M${vx - 7} ${y + 18}l14 7m-14 0l14 -7`, red, 2.8);
          });
          payment(c, tx + 80, ty + 8, cost, clamp((t - swing + .55) / .83));
        });
        if (t < twice) return;
        const paid = ease(t, swing + .49, .36);
        const last = ease(t, gap, .55);
        faded(c, 1 - ease(t, drop, .45), () => {
          ring(c, (tail + x - 9) / 2, h + 4, 17, 28, last, red);
          say(c, tr("再等一下", "A short wait"), 702, 335, { size: 23, weight: 600, alpha: ease(t, wait, .4) });
        });
        say(c, tr("第二关", "Second check"), 690, 127, { size: 26, weight: 700, alpha: paid });
      },
    });
  };
  const centre = 480 + 370 * pair + 439 * zoom;
  camera(c, centre, 270 + 37 * zoom, 1 - .44 * split + .25 * zoom, () => {
    if (!split) {
      if (zoom) c.translate(850, 0);
      return trial(zoom === 1);
    }
    const seam = 960 - 110 * pair;
    for (const survivor of [false, true]) {
      c.save();
      c.beginPath();
      c.rect(seam + (survivor ? 8 : -8) * split, -300, survivor ? 1100 : -1100, 1140);
      c.clip();
      if (survivor) c.translate(850, 0);
      trial(survivor);
      c.restore();
    }
  });
  say(c, tr("第一关", "First check"), 480, 78, { size: 26, weight: 700, alpha: during(t, lerp(twice, weak, .45), stays, .5) });
  const reply = tr("几千颗", "Several thousand");
  const lines = reply.split(" ");
  lines.forEach((part, i) => say(c, part, 788, 225 + (i - (lines.length - 1) / 2) * 47, {
    size: 40, weight: 700, alpha: during(t, answer, twice),
  }));
  faded(c, ease(t, count, .61), () => tally(c, t, m));
}

/** The same gold outline as the ATP currency, without lettering. Here the
 * escort spends GTP. Its phosphate and the pale remainder both leave. */
function payment(c: Pen, x: number, y: number, appear: number, spent: number) {
  faded(c, appear * (1 - spent), () => {
    const tile = cached("gold", () => plate(100, 50, p => {
      const shape = new Path2D("M16 3H68C86 3 96 11 96 25S86 47 68 47H16Q4 47 4 25T16 3Z");
      fill(p, shape, mix(C.energy, C.paper, .14));
      p.save();
      p.clip(shape);
      bloom(p, 67, 41, 38, 34, C.energy, .65, 70);
      grain(p, shape, .61);
      p.restore();
      line(p, shape, mix(C.energy, C.ink, .67), 2);
    }));
    c.drawImage(tile, x - 50 - spent * 34, y - 25, 100, 50);
    dot(c, x + 25 + spent * 26, y - 30 * spent, 16, C.energy);
    c.lineWidth = 2;
    c.strokeStyle = C.inkSoft;
    c.stroke();
  });
  burst(c, x + 23, y - 2, 46, spent);
}

// Keep the course's competing release and joining clocks. This particular
// batch contains the exact spoken example among its 100 near-matches.
const sample = new Sample();
sample.add(batchSize, 1, brushRandom(16));
const trials = sample.trials.filter(trial => trial.near);
const passed = trials.filter(trial => trial.passed);
const joined = passed.filter(trial => outcome(trial, 1) === "wrong");

function tally(c: Pen, t: number, m: Moments) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const first = m("twochecks", "十个冒牌货", "in ten slips");
  const second = m("twochecks", "就只剩一个", "gets past both");
  const cost = m("twochecks", "花能量买", "with energy");
  const one = ease(t, first, 1.12), two = ease(t, second, .88);
  const open = ease(t, first - .52, 1.46), wide = ease(t, second - 1.6, 1.6);
  const center = 468 - 140 * open - 115 * wide, extra = 115 * (1 - wide);
  const grid = (i: number): Point => [center + (i % 10 - 4.5) * 34, 75 + Math.floor(i / 10) * 34];
  const column = (i: number): Point => [522 + extra + i % 2 * 57, 94 + Math.floor(i / 2) * 68];
  for (const [i, trial] of trials.entries()) {
    const [x, y] = grid(i);
    porter(c, x, y, 4.4, { ...wrong, alpha: 1 - one * (trial.passed ? .06 : .7) });
  }
  faded(c, one, () => {
    for (const [i, trial] of passed.entries()) {
      const [a, b] = grid(trials.indexOf(trial)), [x, y] = column(i);
      const last = joined.includes(trial);
      porter(c, lerp(a, x, one), lerp(b, y, one), 8.25, { ...wrong, alpha: 1 - two * (last ? .06 : .7) });
      if (last) porter(c, lerp(x, 833, two), lerp(y, 311, two), lerp(8, 36, two), { ...wrong, t, alpha: two });
    }
  });
  for (const [i, x, k] of [[0, 431 + extra, one], [1, 675, two]]) {
    faded(c, ease(k, .55, .45), () => {
      drawn(c, `M${x - 33} 210h66l-15 -12m15 12l-15 12`, 114, k, C.inkSoft, 3.3);
      const word = i ? tr("第二关", "Second check") : tr("第一关", "First check");
      say(c, word, x, 166, { size: 19, weight: 600 });
    });
  }
  for (const [x, number, alpha] of [[center, trials.length, 1], [552 + extra, passed.length, one], [833, joined.length, two]]) {
    say(c, String(number), x, 437, { size: 64, weight: 700, halo: false, alpha, color: number === 1 ? red : C.ink });
  }
  payment(c, 675, 264, ease(t, cost, .36), clamp((t - cost - .44) / .75));
}
