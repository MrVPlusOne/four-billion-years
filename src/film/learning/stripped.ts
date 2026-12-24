// The same seven gaps twice. The first run stays in view when the
// intact reference below it loses two neighbouring wraps of its own.
import { lang, tr } from "../../i18n";
import { record } from "../../sims/cable-model";
import { dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { edge, oval, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { paint as machines } from "./machines";
import { coast } from "./machines-shore";
import { cut, fibre, gap, water } from "./stripped-art";

// These are the three presets of the course's myelin race.
function run(mask: number) {
  return { mask, ...record(mask, [{ site: 0, start: 0 }]) };
}
const intact = run(0), apart = run(18), together = run(12);
const upper = 138, lower = 371, separation = lower - upper;

function times(m: Moments) {
  const s = (zh: string, en: string) => m("stripped", zh, en);
  return {
    start: m("stripped"),
    model: s("在电脑里", "In a computer"),
    remove: s("把它拆掉两段", "let's take away two pieces"),
    apart: s("隔开拆", "Take two that are apart"),
    slow: s("消息慢了一截", "the message slows down"),
    gap: s("可中间还有好的缺口", "a good gap in between"),
    boost: s("能给它再加一把劲", "gives it a fresh push"),
    arrival: s("还是到了", "it gets there"),
    together: s("挨着拆", "Take two side by side"),
    leak: s("电压漏得太多", "too much leaks away"),
    next: s("到不了下一个缺口", "before the next gap"),
    stop: s("消息就断了", "the message dies"),
    illness: s("有一种病", "There's a disease"),
    name: s("多发性硬化", "multiple sclerosis"),
    immune: s("免疫系统", "the immune system"),
    attack: s("把这层皮当成了敌人", "mistakes this wrapping"),
    both: s("你的两台机器", "Your two learning machines"),
    war: s("打了起来", "are at war"),
  };
}
type Times = ReturnType<typeof times>;

// Keep the model clock common to the two fibres. Slow the playback at
// the gap in the middle so the opening of its channels can be seen.
function first(t: number, p: Times) {
  const middle = apart.sites[3].crossings[0];
  const last = apart.sites[6].peak;
  const launch = lerp(p.apart, p.slow, .53);
  const before = lerp(p.gap, p.boost, .58);
  if (t < before) return (middle - 33) * clamp((t - launch) / (before - launch));
  const push = p.boost + .02;
  if (t < push) return middle - 33 + 33 * (t - before) / (push - before);
  const crest = lerp(push, p.arrival, .38);
  if (t < crest) return lerp(middle, middle + 42, (t - push) / (crest - push));
  return lerp(middle + 42, last, clamp((t - crest) / (p.arrival + .28 - crest)));
}

function second(t: number, p: Times) {
  const launch = Math.max(p.together + 1.12, lerp(p.together, p.leak, .74));
  const peak = together.sites[3].peak;
  const fail = lerp(p.next, p.stop, .36);
  if (t < fail) return peak * clamp((t - launch) / (fail - launch));
  return lerp(peak, together.end, ease(t, fail, p.stop - fail + 1.2));
}

const orange = mix(C.proton, C.ink, .29);

// The label points at the same gate in each experiment.
function note(c: Pen, name: string, y: number, alpha: number) {
  faded(c, alpha, () => {
    line(c, `M480 ${y - 52}v-27`, C.ink, 1.8);
    dot(c, 480, y - 52, 3, C.ink);
    say(c, name, 480, y - 94, { size: 25, weight: 600 });
  });
}

function probe(c: Pen, y: number, on: number) {
  const x = gap(6);
  line(c, `M${x} ${y}l23 -59`, C.paper, 7);
  line(c, `M${x} ${y}l23 -59`, C.ink, 3);
  dot(c, x, y, 13, C.ink);
  dot(c, x, y, 11, C.paper);
  dot(c, x, y, 4 + 5 * on, mix(C.machine, C.proton, on));
}

function compare(c: Pen, t: number, p: Times, clock: number) {
  const a = t - p.together;
  faded(c, ease(t, p.apart), () => {
    probe(c, upper, ease(clock, apart.sites[6].crossings[0] - 1, 12));
    probe(c, lower, ease(clock, intact.sites[6].crossings[0] - 1, 12) * (1 - ease(a, -.4, .4)));
  });
  const label = { align: "left", size: 29, weight: 650 } as const;
  say(c, tr("隔开拆", "Apart"), 62, upper - 92, { ...label, alpha: ease(t, p.apart) });
  say(c, tr("完好", "Intact"), 62, lower - 92, { ...label, alpha: during(t, p.apart, p.together) });
  say(c, tr("挨着拆", "Side by side"), 62, lower - 92, { ...label, alpha: ease(a, 0) });
  note(c, tr("缺口", "Gap"), upper, during(t, p.gap, p.arrival));
  note(c, tr("下一个缺口", "Next gap"), lower, ease(t, p.next, .4));
  say(c, tr("断了", "No signal"), 890, lower - 92,
    { ...label, align: "right", color: edge(C.membrane), alpha: ease(t, p.stop, .35) });
  say(c, tr("到了", "Arrived"), 890, upper - 92,
    { ...label, align: "right", color: orange, alpha: ease(t, p.arrival, .43) });
}

// A macrophage reaches down to the wrapping and takes up the scraps.
function attack(c: Pen, t: number, p: Times, k: number) {
  const arrive = ease(t, p.immune, p.attack - p.immune + .17);
  const teal = mix(C.membrane, C.ok, .58);
  c.save();
  const cy = -115 - 118 * (1 - arrive) + 2 * Math.cos(t);
  c.translate(56 + 55 * (1 - arrive), cy);
  const reach = 39 * k;
  const body = new Path2D(`M-38 -32Q-18 -58 4 -49Q12 -51 24 -43
    C39 -47 59 -38 52 -26Q74 -14 54 4Q42 12 52 28
    Q61 42 44 41Q22 38 20 46C12 60 -10 54 -16 46
    C-24 36 ${-28 - reach} 28 ${-28 - reach} 46
    Q${-40 - reach} 57 ${-45 - reach} 48Q${-45 - reach} 28 -43 12
    Q-59 15 -64 6Q-73 -2 -50 -12Q-49 -31 -38 -32Z`);
  surface(c, body, 92, 60, mix(C.water, teal, .49));
  rim(c, body, teal);
  line(c, "M39 -35Q50 -33 48 -24M38 -32Q46 -29 44 -24M45 10Q41 23 50 32M41 8Q39 23 45 31M4 48Q10 51 18 42",
    wash(edge(teal), .63), .7);
  const nucleus = new Path2D("M-11 -31C-30 -22 -29 2 -16 7C-2 14 0 -8 14 -4C30 6 43 -7 33 -20Q16 -40 -11 -31Z");
  surface(c, nucleus, 44, 40, mix(C.membrane, C.machine, .6));
  rim(c, nucleus, C.machine, 1.4);
  line(c, "M-20 -13Q-20 6 -7 3M-16 -10Q-16 1 -8 0M14 -10Q27 -3 30 -12", wash(C.ink, .6), .76);
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4, x = (34 + 10 * Math.sin(i)) * Math.cos(a), y = 31 * Math.sin(a) + 5;
    if (x > -37 && x < 35) continue;
    const vacuole = oval(x, y, 1.7 + 3.1 * Math.sin(i * 3.4) ** 2);
    fill(c, vacuole, wash(C.water, .45));
    line(c, vacuole, wash(edge(teal), .8), .68);
  }
  c.restore();
  // A lamella pulls free between the cut and the cell.
  faded(c, ease(k, .1, .18), () => {
    const x = cut(k);
    const strand = `M${x - 6} -58q8 2 13 -2c13 -10 -7 -13 9 -18`;
    line(c, strand, edge(C.oil), 8);
    line(c, strand, mix(C.oil, C.paper, .26), 6);
    line(c, strand, edge(C.oil), 1);
  });
  // Follow each fragment into a separate vacuole.
  const pockets = [[23, 14], [9, 25], [-6, 40], [-3, 13], [-20, 24], [-36, 17]];
  pockets.forEach(([dx, dy], i) => {
    const u = ease(k, .035 + .125 * i, .33);
    faded(c, ease(u, 0, .13), () => {
      const x = lerp(44 - 10 * i, 56 + dx, u), y = lerp(-47 - 5 * (i % 3), cy + dy, u);
      c.translate(x + Math.cos(i + t), y);
      faded(c, ease(u, .81, .19), () => {
        const pocket = oval(0, 0, 7.55);
        fill(c, pocket, wash(C.water, .63));
        line(c, pocket, edge(teal), .68);
      });
      c.rotate(.81 * Math.sin(i) + u * 2.4);
      c.scale(1 - .46 * u, 1 - .18 * u);
      const shred = "M-10 1Q-9 -5 -3 -3Q5 -1 10 -5Q11 3 6 3L1 2Q-7 6 -10 1Z";
      fill(c, shred, mix(C.oil, C.paper, .32));
      line(c, shred, edge(C.oil), 1);
      line(c, "M-7 0Q2 2 8 -2", edge(C.oil), .7);
    });
  });
}

// Return to the view from the opening question, when the lymph nodes
// and nervous system are lit together. Keep the portrait on the left.
function portrait(c: Pen, m: Moments, k: number) {
  c.drawImage(cached("both", () => plate(960, 540, p => {
    machines(p, m("title") - .73, m);
    const sky = p.createLinearGradient(455, 0, 563, 0);
    sky.addColorStop(0, wash(C.paper, 0));
    sky.addColorStop(1, C.paper);
    p.globalCompositeOperation = "destination-out";
    p.fillStyle = sky;
    p.fillRect(455, 0, 505, 540);
    p.globalCompositeOperation = "destination-over";
    coast(p, 0, 0, 0);
  })), 0, 0, 960, 540);
  faded(c, k, () => {
    line(c, "M278 263L527 223", C.ink, 4.3);
    line(c, "M278 263L527 223", C.paper, 1.85);
    dot(c, 265, 265, 15, C.paper);
    dot(c, 265, 265, 11, C.selfish);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = times(m);
  const model = ease(t, p.model, p.apart - p.model - .12);
  const read = Math.max(p.illness, p.stop + 1.85);
  const approach = read + .26;
  const close = ease(t, approach, p.immune - approach);
  const pair = ease(t, p.both, Math.max(1.55, p.war - p.both + .16));
  const bite = clamp((t - p.attack) / (p.war - p.attack + .5));
  const lost = .54 * bite + .46 * ease(bite, 0, 1);
  const axis = lerp(270, lower, model) + 14 * close - 40 * pair;
  const center = 480 + pair * 208, lens = oval(center, 270, lerp(715, 228, pair));
  if (pair) portrait(c, m, ease(pair, .76, .24));

  c.save();
  c.clip(lens);
  water(c, t - p.start, close);
  c.save();
  const zoom = through(t, [p.start, 1.98], [p.model, 2.27]);
  const scale = 1 + (zoom - 1) * (1 - model) + 1.14 * close - .62 * pair;
  c.translate(center, axis);
  c.scale(scale, scale);
  c.rotate(-.082 * (1 - model) - .10 * close);
  c.translate(-lerp(480, gap(1.5), close), separation * (1 - model));
  const clock = first(t, p), a = t - p.together;
  faded(c, (1 - ease(t, read)) * (1 - .45 * ease(a, .36)), () => {
    c.translate(0, -separation);
    fibre(c, t, apart, clock, {
      marked: ease(t, p.remove, .38),
      lift: ease(t, lerp(p.remove, p.apart, .7), .85),
      ions: 1 - ease(t, p.model, 1) + during(t, p.gap, p.arrival - .35),
    });
  });
  faded(c, model * (.69 + .31 * ease(a, 0)), () => {
    if (a < 0) fibre(c, t, intact, clock + ease(a, -.86, .86) * (intact.end - clock));
    else if (t < read) fibre(c, t, together, second(t, p), { marked: ease(a, 0, .3), lift: ease(a, .46, .66) });
    else {
      const reset = ease(t, read, .57);
      faded(c, 1 - reset, () => fibre(c, t, together, together.end, { lift: 1 }));
      faded(c, reset, () => fibre(c, t, intact, 0, { taken: lost }));
    }
  });
  faded(c, ease(t, p.immune), () => {
    c.translate(gap(1.5), 0);
    attack(c, t, p, lost);
  });
  c.restore();
  faded(c, 1 - ease(t, read, .42), () => compare(c, t, p, clock));
  say(c, tr("计算机模拟", "Computer model"), 884, 459,
    { size: 22, align: "right", weight: 590, alpha: during(t, p.remove, read + .42) });
  const name = Math.max(p.name, lerp(approach, p.immune, .46));
  say(c, tr("多发性硬化", "Multiple sclerosis"), 480, axis,
    { size: lang() === "en" ? 29 : 37, weight: 680, alpha: during(t, name, p.both + .17, .55) });
  c.restore();
  faded(c, pair, () => {
    line(c, lens, C.paper, 10);
    line(c, lens, C.ink, 2.4);
  });
}
