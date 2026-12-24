// Keep the viewer at the very same patch of membrane for all three trials.
import { tr } from "../../i18n";
import { encounter, START, THRESHOLD } from "../../sims/hebb-model";
import { disc, dot, line, type Pen } from "../../sims/illustration";
import { sodium, synapse } from "./synapse";
import { blue, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, ring, say, wash } from "../kit";
import { FIRST, LEVEL, SECOND, bell, bowl, plug, receiving, signal, sites, terminal } from "./doors-art";
import { experiment } from "./doors-experiment";

function moments(m: Moments) {
  const d = (zh: string, en: string) => m("doors", zh, en);
  return {
    start: m("doors"),
    ends: d("怎么知道两头", "whether both ends"),
    two: d("这里有两种门", "There are two kinds"),
    first: d("第一种，", "The first opens"),
    signal: d("信号分子一到", "the signal molecules"),
    second: d("第二种", "The second opens"),
    arrival: d("得铃声那一头", "the molecules have arrived"),
    voltage: d("电压也已经升高了", "and the voltage here"),
    lifted: d("才肯开", "is already up"),
    need: d("少一样", "It needs both"),
    bell: d("只有铃", "Just the bell"),
    food: d("只有饭", "Just the food"),
    pair: d("两样碰到一起", "When the two come together"),
    opens: d("它开了", "it opens,"),
    calcium: d("放进来一点钙", "and lets in a little calcium"),
    receipt: d("这一点钙就像", "That calcium is like"),
    gets: d("这个突触收到", "When the synapse gets it"),
    more: d("就给自己再添", "it adds a few more"),
    next: d("下一回", "Next time"),
    again: d("铃声还是那么响", "the bell is no louder"),
    response: d("这一头的反应", "but the response on this side"),
    rabbit: m("rabbitbrain"),
  };
}
type Times = ReturnType<typeof moments>;

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m);
  c.lineCap = c.lineJoin = "round";
  if (t < w.rabbit + .75) {
    const near = ease(t, w.two - .42, .83);
    if (near < 1) {
      c.drawImage(ground(), 0, 0, 960, 540);
      const approach = ease(t, w.ends, w.two - w.ends + .56);
      camera(c, 480, 270 + approach * 66, 1 + 1.04 * approach, () => {
        synapse(c, 480, 286, 825, { t, dock: .88 * ease(t, w.start + .47, 2) });
      });
    }
    faded(c, near, () => detail(c, t, w));
  }
  faded(c, ease(t, w.rabbit, .75), () => experiment(c, t, m));
}

const firstTry = encounter(START, 0, false);
const foodOnly = encounter(START, null, true);
const together = encounter(START, 0, true);
const nextTry = encounter(together.after, 0, false);

// Keep the food response visible as the bell joins it. A second voltage
// spike here would suggest the bell alone had lifted the plug.
function trialAt(t: number, w: Times) {
  if (t < w.arrival) return { trial: firstTry, start: w.signal, end: w.arrival, traceAt: w.arrival };
  if (t < w.bell) return { trial: together, start: w.arrival, end: w.need + .65, traceAt: w.voltage };
  if (t < w.food) return { trial: firstTry, start: w.bell, end: w.food, traceAt: w.bell + .59 };
  if (t < w.pair) return { trial: foodOnly, start: w.food, end: w.gets + .6, traceAt: w.food };
  if (t < w.next) return { trial: together, start: w.pair, end: w.gets + .6, traceAt: w.food };
  return { trial: nextTry, start: w.again, end: w.rabbit + .7, traceAt: w.response };
}

function detail(c: Pen, t: number, w: Times) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const { trial, start, end, traceAt } = trialAt(t, w);
  const demo = t < w.bell, trained = trial === nextTry;
  const spillTime = demo || trained ? .91 : .47;
  const release = trial.bell === null ? 0 : during(t, start, end, .31);
  const travel = clamp((t - start - .13) / spillTime);
  const openAt = start + spillTime;
  const open = ease(t, openAt, .31) * release;
  const high = trial.fires ? during(t, traceAt, end, .4) : 0;
  const lift = trial.fires ? ease(t, traceAt + .15, demo ? Math.max(.66, w.lifted - traceAt - .25) : .54)
    * (1 - ease(t, end - .42, .42)) : 0;
  const channel = trial.calcium !== null ? during(t, demo ? w.lifted : w.opens, end, .38) : 0;
  // Each drawn pore represents a population. The voltage height still comes
  // from a single pairing in the course model (20 to 42 hundredths).
  const span = Math.min(1.34, (w.next - w.more + .14) / 2);
  const extra = [0, 1].map(i => {
    const u = clamp((t - w.more) / span - i);
    return u * u * (3 - 2 * u);
  });
  terminal(c, t, release, travel);
  receiving(c, t, open, channel, extra, high);
  plug(c, lift, during(t, w.second, w.calcium, .38));
  const label = during(t, w.signal + .89, w.arrival, .32);
  faded(c, release, () => signal(c, t, travel, open, channel, trained, label));

  // The first kind passes positive charge even when the second kind stays plugged.
  const stream = ease(t, openAt + .16, .28) * release;
  for (const x of trained ? sites : [FIRST]) {
    faded(c, stream, () => current(c, x, t - openAt - (x - FIRST) * .00045));
  }
  if (start >= w.arrival) faded(c, release, () => {
    bell(c, t - start);
    say(c, tr("铃声", "Bell"), 163, 44, { size: 26, align: "left", weight: 640 });
  });
  if (trial.food) faded(c, high, () => {
    bowl(c);
    say(c, tr("食物", "Food"), 91, 460, { size: 25, weight: 640 });
  });

  const introduce = during(t, w.two, w.voltage, .42);
  for (const [i, x] of [FIRST, SECOND].entries()) {
    const active = i ? w.second : w.first;
    faded(c, during(t, active, i ? w.voltage : w.second, .42), () =>
      ring(c, x, LEVEL - 15, 125, 137, ease(t, active, .76)));
    say(c, i ? tr("第二种门", "Second kind") : tr("第一种门", "First kind"), x, 436,
      { size: 29, weight: 620, alpha: introduce });
  }
  faded(c, during(t, traceAt, end, .34), () =>
    trace(c, t, traceAt, Math.min(1, trial.received / THRESHOLD), trained));
  if (trial.calcium !== null && !demo) calcium(c, t, w);
}

function current(c: Pen, x: number, elapsed: number) {
  for (let i = 0; i < 4; i++) {
    const phase = (elapsed * .92 - i / 4) % 1;
    faded(c, during(phase, 0, 1, .14), () =>
      sodium(c, x + 4 * Math.cos(i * 2 + elapsed * 3), LEVEL - 91 + 188 * phase, 11.5));
  }
}

/** One voltage scale for all the trials. Keep the first, weak response for comparison. */
function trace(c: Pen, t: number, at: number, height: number, again: boolean) {
  const wave = (amp: number) => `M0 0H47C98 0 83 ${-amp} 124 ${-amp}S160 0 228 0H277`;
  const label = { size: 24, weight: 630 } as const;
  if (again) {
    say(c, tr("原来", "Before"), 160, 448, { ...label, align: "right" });
    c.save(); c.translate(181, 454);
    line(c, wave(101 * firstTry.received / THRESHOLD), C.inkSoft, 4.6);
    c.restore();
  }
  say(c, again ? tr("现在", "Now") : tr("电压", "Voltage"), again ? 568 : 268, 448,
    { ...label, align: "right" });
  c.save();
  c.translate(again ? 589 : 288, 454);
  line(c, "M0 0H277", wash(blue, .43), 1.6);
  c.beginPath(); c.rect(-8, -110, 293 * ease(t, at, .84), 120); c.clip();
  line(c, wave(101 * height), C.paper, 8);
  line(c, wave(101 * height), blue, 4.4);
  c.restore();
}

function calcium(c: Pen, t: number, w: Times) {
  const stay = 1 - ease(t, w.more, .67);
  const ca = cached("calcium", () => disc(C.ink, "open"));
  for (let i = -1; i <= 1; i++) {
    const age = t - w.calcium - .27 * (i + 1);
    const k = clamp(age / 1.04), out = ease(k, .7, .3);
    const x = SECOND + 43 * i * out + 2 * Math.sin(t * 3 + i);
    const y = lerp(136, 412 + (i === 0 ? 34 : 0), k) + Math.cos(t * 4 + i) * 3;
    faded(c, ease(age, 0, .19) * stay, () => {
      dot(c, x, y, 13, C.paper);
      c.drawImage(ca, x - 12, y - 12, 24, 24);
    });
  }
  faded(c, ease(t, w.calcium + .91, .48) * stay, () => {
    say(c, tr("钙", "Calcium"), 819, 422, { size: 28, weight: 650 });
    line(c, oval(SECOND, 426, 75, 43, -.08), wash(C.ink, .66 * during(t, w.receipt, w.more, .6)), 1.8);
  });
}
