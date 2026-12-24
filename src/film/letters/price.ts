// Follow one occupied seat, then keep the three hundred-bead examples
// together while the cost and error rate of each come in.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { seeded } from "../../sims/random";
import { Sample, batchSize, bill, outcome } from "../../sims/trnaproof-model";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through } from "../kit";
import { aminoAcid, chain, porter, ribosome } from "../molecules";
import type { Point } from "../molecules-art";
import { gtp, hourglass } from "./price-art";
import { gate } from "./price-gate";
import { words } from "./porters-reader";

const red = mix(C.selfish, C.ink, .23);
const blue = mix(C.membrane, C.ink, .41);

// Replay the lecture's 100 batches with the same arrival and release clocks
// at all three settings. The strands show the next hundred additions from
// batch ten onwards. The numbers beside them count the entire run.
const runs = (() => {
  const sample = new Sample();
  sample.add(100 * batchSize, 9, seeded(1961));
  return [9, 1, 1 / 9].map(rate => {
    sample.replay(rate);
    const { error, cost } = bill(sample.counts);
    const beads = sample.trials.slice(9 * batchSize, 12 * batchSize).map(trial => outcome(trial, rate))
      .filter(v => v === "right" || v === "wrong").slice(0, 100);
    return { beads, cost: cost!, percent: (100 * error!).toFixed(2) + "%" };
  });
})();

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("price", zh, en);
  return {
    wait: at("该等多久", "how long"), model: at("用一个小模型", "Here's a small model"),
    real: at("真的机器", "Real ribosomes"),
    starts: [at("等得短", "Wait only"), at("等久一点", "Wait a little longer"), at("再久一点", "Longer still")],
    costs: [at("几乎只花", "hardly more"), at("能量也只多花", "for only a little"), at("要花掉两份", "more than two bits")],
    errors: [at("要错五六颗", "five or six"), at("错的就只剩", "and it's down"), at("错的连半颗", "and it's less")],
    hundred: at("可一百颗里", "But out of a hundred"),
    wrong: at("给冒牌的", "give the wrong"), drop: at("掉下去，错的", "to fall off"),
    right: at("因为许多对的", "because many of the right"), leave: at("也等得掉下去", "fall off too"),
    fast: at("快，准", "Fast,"), accurate: at("准，省", "accurate,"), cheap: at("省，没法", "cheap."),
    all: at("没法三样", "You can't have"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const end = ease(t, m("gate"), .52), summary = ease(t, p.fast, .48);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, (1 - summary) * (1 - end), () => {
    const small = ease(t, p.real + .41, Math.max(1.6, p.starts[0] - p.real));
    const second = ease(t, p.starts[1], 1.23), third = ease(t, p.starts[2], 1.03);
    bench(c, t, p, small);
    const model = tr("小模型", "A small model");
    say(c, model, 751, 435, { size: 25, color: C.inkSoft, weight: 600, alpha: during(t, p.model, p.real + .41) });
    say(c, model, 617 - 175 * second, 54, { size: 21, color: C.inkSoft, weight: 600, alpha: ease(small, .66, .34) });
    // Open on a single chain. Make room above the next one by bringing
    // the numbers up beside the beads, where they can stay for comparison.
    const wide = 1 - ease(t, p.starts[1] + .09, .53);
    const compact = ease(t, p.starts[1] + .91, .48);
    const labels = (u: number, v: number, y: number, size: number) => {
      const header = { size, weight: 600, halo: false };
      say(c, tr("接错率", "Wrong"), u, y, { ...header, alpha: ease(t, p.hundred) });
      say(c, tr("每颗耗 GTP", "GTP per bead"), v, y, { ...header, alpha: ease(t, p.costs[0]) });
    };
    faded(c, wide, () => labels(473, 758, 325, 24));
    faded(c, compact, () => labels(721, 845, 54, 20));
    runs.forEach((run, i) => {
      const large = i ? 0 : 1 - second;
      const y = lerp([178 + 29 * large, 348, 454][i], 132 + 135 * i, third);
      const show = ease(t, p.starts[i] + [.1, .6, .26][i], .66);
      const focus = [1 - second, second - third, third][i];
      const compare = ease(t, p.right, .8);
      faded(c, show * lerp(.76 + .24 * focus, 1, compare), () => {
        const heading = y - 46 - 47 * large;
        say(c, [tr("等得短", "Brief wait"), tr("等久一点", "Longer"), tr("再久一点", "Longer still")][i], 370, heading,
          { size: 24 + 6 * large, align: "left", weight: 670, color: blue });
        say(c, tr("100 颗", "100 beads"), 642 + 228 * large, heading,
          { size: 20 + 5 * large, align: "right", color: C.inkSoft, alpha: ease(t, p.hundred) });
        c.save();
        c.translate(368, y);
        c.scale(1 + .83 * large, 1 + .83 * large);
        hundred(c, t, run.beads, p.starts[i], p.errors[i]);
        c.restore();
        // The two readings change places out of sight. Neither crosses
        // the strand, even in a frame half way through the move.
        if (!i) faded(c, wide, () => readings(c, t, p, i, 392, true));
        faded(c, compact, () => readings(c, t, p, i, y, false));
      });
    });
  });
  faded(c, summary * (1 - end), () => triangle(c, t, p));
  faded(c, end, () => gate(c, t, m));
}

function readings(c: Pen, t: number, p: Plan, i: number, y: number, wide: boolean) {
  const run = runs[i];
  const pulse = (at: number) => 4 * during(t, at, at + 1.52, .58);
  say(c, run.percent, wide ? 473 : 727, wide ? y : y + 9, {
    size: (wide ? 58 : 35) + pulse(p.errors[i]), weight: 720, color: red, halo: false, alpha: ease(t, p.errors[i], .51),
  });
  const cost = ease(t, p.costs[i], .58);
  faded(c, cost, () => {
    for (let j = 0; j < run.cost; j++) {
      const v = y + (wide ? 19 - j * 37 : -1 - j * 27);
      gtp(c, wide ? 670 : 850, v - (1 - cost) * 13, wide ? .64 : .46, 0, clamp(run.cost - j));
    }
    say(c, run.cost.toFixed(2), wide ? 796 : 850, wide ? y : y + 37,
      { size: (wide ? 58 : 36) + pulse(p.costs[i]), weight: 690, halo: false });
  });
}

/** Keep the porter's letters visible as the whole carrier pulls clear.
 * CUU nearly fits GUA. CAU fits it exactly but can still come loose. */
function bench(c: Pen, t: number, p: Plan, small: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, small, () => {
    c.drawImage(cached("ledger", () => plate(W, H, q => {
      q.drawImage(ground(), 0, 0, W, H);
      q.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 9; i++) bloom(q, 57, i * 75, 273, 143, C.paper, .93, 71 + i);
    })), 0, 0, W, H);
  });
  const x = lerp(337, 123, small), y = 425, size = lerp(519, 332, small);
  const near = ease(t, p.starts[1] + .32, .5);
  const showWrong = t > p.starts[1] + .32 && t < p.starts[2];
  const loss = showWrong ? ease(t, p.drop - .4, 1.32) : ease(t, p.leave - .26, 1.55);
  const hand = during(t, p.wait, p.model + .3, .5);
  const correct = during(t, p.right, p.leave + .32, .38);
  ribosome(c, x, y, size, {
    cut: 1, seq: "GGCUAUGUAGUAAAC", codon: 2, t,
    mark: i => ({ highlight: i >= 9 && i < 12 ? correct : 0 }),
    inside(c, { seats: [[l, v], [r]], pitch: d, tunnel }) {
      const h = v - 5.55 * d;
      porter(c, l, v, d, { t, anticodon: words[4].anticodon, tip: [x - d, h] });
      const [a, b] = tunnel(1);
      const path: Point[] = [[x - d, h], tunnel(.65), tunnel(.91)];
      for (let i = 0; i < 10; i++) path.push([a - d * (.6 - .52 * Math.cos(i * 1.15 + t * .54)), b - d * (.83 + 1.38 * i)]);
      chain(c, path, .76 * d, { seq: "VYGKTTQFGLAPT" });
      const u = r + d * (loss * 5.72 + .05 * Math.sin(t * 9));
      const w = v - 1 + d * (.06 * Math.sin(t * 7) - 2 * Math.sin(loss * 2.4));
      const tx = u + d * (.6 + loss * .86 + .08 * Math.cos(t * 5)), ty = w - 5.55 * d;
      const stay = (showWrong ? near : 1 - ease(t, p.starts[1], .32) + ease(t, p.starts[2], .6)) * (1 - ease(loss, .68, .32));
      porter(c, u, w, d, { ...words[showWrong ? 1 : 4], t, right: true, tip: [tx, ty], alpha: stay,
        mark: () => ({ highlight: correct }) });
      faded(c, hand, () => ring(c, x + d * .63, h, 28, 35, hand, red));
      const highlight = during(t, p.wrong, p.drop + .3, .4);
      faded(c, highlight, () => ring(c, r, v + .6 * d, 15, 36, highlight, red));
      faded(c, correct, () => ring(c, r, v + .6 * d, 44, 33, correct, C.ok));
    },
  });
  const sand = through(t, [p.wait, .04], [p.real, .78], [p.starts[0], .06], [p.starts[0] + .85, .2],
    [p.starts[1], .2], [p.drop + .2, .52], [p.starts[2], .52], [p.leave + .4, .98]);
  hourglass(c, lerp(751, 232, small), lerp(241, 95, ease(small, .09, .83)), lerp(1.17, .54, ease(small, 0, .84)), t, sand, small);
}

function hundred(c: Pen, t: number, beads: string[], start: number, error: number) {
  // Four passes of the same thread. Resolve the red beads only on the number.
  const n = 100 * clamp((t - start) / Math.min(1.6, error - start + .3));
  const points = beads.map((_, i): Point => {
    const row = Math.floor(i / 25), col = i % 25;
    const a = row % 2 ? 24 - col : col;
    return [11.4 * a, -17 + 18 * row + 3.4 * Math.sin(a * .42 + row * .67 + t * .65)];
  });
  const lit = ease(t, error, .46);
  const seq = "SSQNSGTS".repeat(13);
  chain(c, points.slice(0, Math.floor(n)), 6.05, { seq, alpha: .59 + lit * .41 });
  faded(c, lit, () => {
    beads.forEach((b, i) => {
      if (b !== "wrong") return;
      const [x, v] = points[i];
      dot(c, x, v, 8.6, C.paper);
      dot(c, x, v, 7.6, C.selfish);
      line(c, `M${x - 3} ${v - 3}l6 6m0 -6l-6 6`, C.card, 2.1);
    });
  });
}

function triangle(c: Pen, t: number, p: Plan) {
  const a = ease(t, p.accurate, .4), b = ease(t, p.cheap, .42), rest = ease(t, p.all, 1.08);
  const d = "M480 108L206 390H754Z";
  c.drawImage(cached("triangle", () => plate(W, H, q => {
    const shape = new Path2D(d);
    fill(q, shape, mix(C.paper, C.machine, .08));
    q.clip(shape);
    bloom(q, 480, 120, 229, 177, C.membrane, .36, 25);
    bloom(q, 216, 365, 192, 143, C.ok, .33, 31);
    bloom(q, 741, 396, 203, 171, C.energy, .48, 81);
    grain(q, shape, .44);
  })), 0, 0, W, H);
  drawn(c, d, 1370, ease(t, p.fast, .92), C.inkSoft, 3);
  const style = { size: 43, weight: 700 };
  say(c, tr("快", "Fast"), 480, 55, style);
  say(c, tr("准", "Accurate"), 207, 452, { ...style, alpha: a });
  say(c, tr("省", "Cheap"), 753, 452, { ...style, alpha: b });
  hourglass(c, 480, 121, .27, t, .2);
  faded(c, a, () => {
    aminoAcid(c, 206, 390, 32, { kind: "V" });
    ring(c, 206, 390, 35, 34, a, C.ok);
  });
  faded(c, b, () => gtp(c, 754, 390, .69));
  const x = lerp(lerp(485 - 139 * a, 625, b), 480, rest), y = lerp(174 + 153 * a + 10 * b, 287, rest);
  const pin = new Path2D();
  pin.arc(x, y, 17, 0, 7);
  fill(c, pin, C.ink);
  line(c, pin, C.paper, 4);
}
