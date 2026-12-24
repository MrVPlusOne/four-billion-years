// Two delays on the same clock. First compare the records at the instant
// of the shock, then slide one until the twitches themselves coincide.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, camera, clamp, drawn, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { apparatus, base, far, fibre, lever, near, nib, probe } from "./frogleg-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("frogleg", zh, en);
  return {
    start: m("frogleg"), year: at("一百七十多年前", "more than a hundred"),
    name: at("亥姆霍兹", "Hermann von Helmholtz"), doubt: at("恐怕永远", "probably never"),
    idea: at("可学生", "The student"), nerve: at("先在神经", "Give the nerve"),
    muscle: at("靠近肌肉", "close to the muscle"), first: at("电一下，记下", "a shock close"),
    record: at("记下肌肉", "and note how long"), shift: at("再换到", "Then move"), second: at("电一下，再记", "another shock"),
    compare: at("第二次", "The second twitch"), later: at("晚了一点点", "a tiny bit later"),
    wait: at("肌肉自己磨蹭", "The muscle's own"), same: at("两次都一样", "the same both times"),
    subtract: at("一减", "Subtract"), gone: at("就没了", "and it's gone"),
    left: at("剩下的", "What's left"), path: at("就是消息", "the message took"),
    distance: at("多走那一小段路", "that little extra distance"), time: at("花掉的时间", "the time the message"),
  };
}
type Plan = ReturnType<typeof plan>;

const origin = 628, span = nib - origin, short = 139, extra = 38;
const latency = short - extra * (445 - near) / (near - far);
const upper = 216, overlap = 297, bar = 10, depth = 16;
const honey = mix(C.energy, C.paper, .29), salmon = mix(C.proton, C.paper, .45);
const bolt = "M2 -42L-17 -6H-4L-12 23L16 -17H3L12 -42Z";
const chalk = { color: C.paper, weight: 600, halo: false };

// A quick rise followed by slower relaxation. Distance across the moving
// plate drives both the twitch and the curve actually scratched by the nib.
function twitch(x: number) {
  if (x <= 0 || x >= 90) return 0;
  return 59 * Math.sin(Math.PI / 2 * (x < 26 ? x / 26 : (90 - x) / 64)) ** 2;
}

interface Comparison {
  same: number;
  join: number;
  gone: number;
  wait: number;
}

function record(c: Pen, site: "near" | "far", run: number, y: number, { same, join, gone, wait }: Comparison) {
  if (run <= 0) return;
  const first = site === "near";
  const delay = first ? short : short + extra;
  const name = first ? tr("近", "Near") : tr("远", "Far");
  const shift = first ? extra * same : 0;
  const width = span * run, end = Math.min(width, delay);
  c.save(); c.translate(nib - width + shift, y);
  const trace = new Path2D();
  trace.moveTo(0, 0);
  trace.lineTo(end, 0);
  for (let u = delay; u < width; u++) trace.lineTo(u, -twitch(u - delay));
  trace.lineTo(width, -twitch(width - delay));
  faded(c, 1 - gone, () => {
    line(c, trace, C.paper, 2.7);
    line(c, "M0 -10V27", C.paper, 2.5);
    faded(c, 1 - join, () => {
      c.translate(0, -23);
      c.scale(.4, .4);
      fill(c, bolt, honey);
    });
    if (width >= delay) {
      dot(c, delay, 0, 3.6, C.paper);
      line(c, `M${delay} 0V26`, C.paper, 1.8);
    }
    c.fillStyle = honey;
    c.fillRect(0, bar, end, depth);
    faded(c, wait, () => {
      const x = delay - latency;
      const hatch = new Path2D();
      hatch.rect(x, bar, latency, depth);
      fill(c, hatch, salmon);
      c.clip(hatch);
      for (let u = x; u < delay + depth; u += 4.3) line(c, `M${u} 10l-12 16`, wash(C.selfish, .56), .84);
    });
    say(c, name, -10, 4, { ...chalk, size: 20, align: "right", alpha: (1 - join) * ease(run, .6, .4) });
  });
  if (!first && join > 0) {
    c.fillStyle = honey;
    c.fillRect(0, bar, extra, depth);
    faded(c, ease(join, .8, .2), () => line(c, `M0 5v26M${extra} 5v26`, C.paper, 1.8));
  }
  c.restore();
}

function experiment(c: Pen, t: number, p: Plan, close: number) {
  const shift = ease(t, p.shift, Math.min(1.5, p.second - p.shift));
  const inspect = ease(t, p.doubt, p.nerve - p.doubt);
  const x = lerp(lerp(246, near, inspect), far, shift);
  const lower = 115 + 25 * ease(t, p.name, p.doubt - p.name) + 29 * ease(t, p.idea, p.first - p.idea);
  const y = lower + 5 * shift - 41 * Math.sin(shift * Math.PI);
  const duration = Math.min(2.85, p.shift - p.first, p.compare - p.second);
  const first = clamp((t - p.first) / duration), second = clamp((t - p.second) / duration);
  const lift = twitch(first * span - short) + twitch(second * span - short - extra);
  apparatus(c, t, lift);
  for (const [u, v, at, label] of [[near, 169, p.first, tr("近", "Near")], [far, 174, p.second, tr("远", "Far")]] as const) {
    faded(c, ease(t, at + .52, .48) * (1 - ease(close, 0, .17)), () => {
      dot(c, u, v, 5, C.ink); dot(c, u, v, 3, honey);
      say(c, label, u, v + 30, { weight: 660, size: 20, color: mix(C.proton, C.ink, .54) });
    });
  }
  probe(c, x, y);
  for (const at of [p.first, p.second]) {
    const flash = during(t, at, at + .66, .19);
    faded(c, flash, () => {
      c.translate(x, y);
      line(c, bolt, C.paper, 5); fill(c, bolt, C.energy); line(c, bolt, C.ink, 1.7);
      line(c, "M-21 -13l-13 -7M19 -19l12 -10M23 0l14 3M-24 7l-10 7", C.proton, 3);
    });
  }
  const ready = ease(t, p.nerve, .57);
  say(c, tr("1850 年", "1850"), 751, 181, { ...chalk, weight: 660, size: 53, alpha: ease(t, p.year) * (1 - ready) });
  say(c, tr("亥姆霍兹", "Hermann von Helmholtz"), 751, 244, { ...chalk, size: 25, alpha: ease(t, p.name) * (1 - ready) });
  const nerve = during(t, p.nerve, p.shift + .49);
  faded(c, nerve, () => {
    line(c, "M246 181L231 209H209", C.inkSoft, 1.5);
    say(c, tr("神经", "Nerve"), 219, 230, { weight: 630, size: 26 });
  });
  faded(c, ease(t, p.muscle) * (1 - ease(close, 0, .17)), () => {
    line(c, "M426 250L399 277H376", C.inkSoft, 1.5);
    say(c, tr("肌肉", "Muscle"), 365, 278, { weight: 630, size: 26, align: "right" });
  });

  const same = ease(t, p.same, Math.min(.87, p.subtract - p.same));
  const join = ease(t, p.subtract + .08, .62);
  const gone = ease(t, Math.max(p.gone, p.subtract + .57), .66) * (.87 + .13 * ease(t, Math.min(p.path, p.time), .46));
  const wait = ease(t, p.wait, .62);
  const comparison = { same, join, gone, wait };
  const low = lerp(base, overlap, join);
  const high = lerp(upper, low, join);
  say(c, tr("记录", "Recorder"), 757, 110, { ...chalk, size: 26, alpha: ease(t, p.record) * (1 - ease(close, 0, .21)) });
  // The smoked surfaces move under a fixed nib at exactly the same speed.
  for (const [y, run] of [[upper, first], [base, second]]) {
    faded(c, ready * (1 - close), () => {
      c.beginPath(); c.rect(554, y - 69, 406, 101); c.clip();
      for (let i = 0; i < 25; i++) {
        const x = nib - span * run + (i - 13) * span / 10;
        line(c, `M${x} ${y - 69}v101`, wash(C.paper, .14), 1);
        line(c, `M${x} ${y - 69}v${i % 5 === 3 ? 13 : 6}`, wash(C.paper, .76), 2);
      }
    });
  }
  record(c, "near", first, high, comparison);
  record(c, "far", second, low, comparison);
  faded(c, 1 - close, () => lever(c, lift, lerp(upper, base, shift)));

  // Project the first onset down to the second record, then line up
  // the identical final portions by moving the entire first record.
  const later = during(t, p.later, p.same + .16, .38);
  faded(c, later, () => {
    c.setLineDash([3.8, 3.4]);
    const a = origin + short, b = a + extra;
    line(c, `M${a} ${upper + 3}V${base - 3}M${b} ${upper + 3}V${base - 3}`, wash(C.paper, .68), 1.3);
    c.setLineDash([]);
    line(c, `M${a} 249v14m0 -7h${extra}m0 -7v14`, honey, 2.5);
  });
  faded(c, wait * (1 - ease(t, p.subtract - .14, .36)), () => {
    const mid = origin + short - latency / 2 + extra * same;
    const midLow = origin + short + extra - latency / 2;
    line(c, `M${mid} 246V267M${midLow} 295V310M${midLow} 316V320`, salmon, 1.7);
    say(c, tr("肌肉的等待时间", "Muscle delay"), 703 + 33 * same, 281, { ...chalk, size: 15, color: salmon });
  });
}

function result(c: Pen, t: number, p: Plan) {
  // The remaining sliver of the second record stays exactly where it was.
  const x = origin, y = overlap + bar + depth / 2;
  const path = ease(t, p.path, .59);
  faded(c, path, () => {
    c.save();
    c.translate(x - far * .89, 183 - 175 * .59);
    c.scale(.89, .59);
    fibre(c);
    c.restore();
    const b = x + (near - far) * .89;
    line(c, `M${x} 167V191M${b} 164V188`, C.paper, 2);
    for (const [u, v] of [[x, 183], [b, 180]]) {
      dot(c, u, v, 4.6, C.paper); dot(c, u, v, 2.5, C.ink);
    }
    drawn(c, `M${x} 197v7H${b}v-7`, b - x + 15, path, honey, 2);
  });
  const distance = ease(t, p.distance, .48);
  say(c, tr("多走的距离", "Extra distance"), 712, 231, { ...chalk, size: 20, alpha: distance });
  say(c, tr("多用的时间", "Extra time"), x + extra + 12, y, { ...chalk, size: 20, align: "left", alpha: ease(t, p.time, .45) });
  const speed = ease(t, Math.max(p.time, p.distance), .52);
  drawn(c, "M608 270H806", 198, speed, C.paper, 2.2);
  say(c, tr("＝ 速度", "= speed"), 869, 270, { ...chalk, size: 22, color: honey, alpha: speed });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const open = through(t, [p.start, 1], [p.year + .43, .065], [p.name + 1.3, 0]);
  const close = ease(t, p.compare, Math.min(2.11, p.wait - p.compare));
  // Interpolate on screen so that even the very end of the trace stays in view.
  const magnification = 2.39;
  const zoom = 1 + 1.13 * open + (magnification - 1) * close;
  const focus = magnification * close / zoom;
  camera(c, 480 - 135 * open + 275 * focus, 270 - 69 * open - 15 * focus, zoom, () => {
    c.lineCap = c.lineJoin = "round";
    experiment(c, t, p, close);
    if (t >= p.left) result(c, t, p);
  });
}
