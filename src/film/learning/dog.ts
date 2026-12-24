// The same eight sounds, and the same four meals. Move just the last bowl.
import { tr } from "../../i18n";
import { BELLS, START, encounter, type Bell } from "../../sims/hebb-model";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { evening, hillside, lab } from "./dog-art";
import { bell, bowl, circuit, drop, measure, paths, type Input, type Wiring } from "./dog-circuit";

function plan(m: Moments) {
  const d = (zh: string, en: string) => m("dog", zh, en);
  const b = (zh: string, en: string) => m("twobells", zh, en);
  const f = (zh: string, en: string) => m("fade", zh, en);
  return {
    brain: d("它脑子里的线", "Of all the wiring"), lines: d("只画最要紧的两条", "drawn only the two lines"),
    model: d("是个简单的模型", "It's a simple model"),
    bell: d("摇铃，它没反应", "Ring a bell"), thin: d("从铃声到口水", "The line from the bell"),
    weak: d("这条线太细了", "too thin"), food: d("给它吃的", "Give it food"), drool: d("口水就来了", "and it drools"),
    first: d("现在", "Now, ring"), meal: d("每回喂它的时候", "every time you feed it"), sound: d("都摇一下铃", "ring the bell every"),
    ear: d("这一头", "At this end"), mouth: d("那一头", "At that end"), push: d("也正被食物", "because of the food"),
    both: d("两头一起响", "Both ends fire together"), thicker: d("就粗了一点", "gets a little stronger"),
    again: d("再来一回。再来一回。再来一回", "Once more"),
    repeat: d("再来一回。再来一回。好", "And again. And again."),
    last: d("再来一回。好", "And again. Now ring"),
    test: d("这次只摇铃", "Now ring the bell"), alone: d("什么也不给", "give it nothing"),
    result: d("口水，流下来了", "And there's the drool"),
    two: m("twobells"), fresh: b("从头再来", "starting fresh"), pair: b("换两只铃", "with two bells"),
    a: b("甲铃响四次", "Bell A rings"), b: b("乙铃也响四次", "so does bell B"),
    train: b("可每一回", "But the food"), away: b("把饭拿走", "Then take the food away"),
    testA: b("单摇甲铃", "Ring A alone"), yes: b("流口水了", "there's the drool"),
    testB: b("单摇乙铃", "Ring B alone"), no: b("一点动静也没有", "and nothing"),
    reset: b("那要是从头", "Now start over"), move: b("挪一碗", "move one of those"),
    retry: b("再试", "Try again"), neither: b("都引不出口水", "neither bell"), learned: b("看上去", "It looks as if"),
    inside: b("可你看里面", "But look inside"), bothLines: b("两条线", "Both lines"), gain: b("其实都粗了", "did get thicker"),
    short: b("只是都还差一点点", "They're both just a little short"),
    real: m("fade"), many: f("铃响了一回又一回", "If the bell keeps ringing"), never: f("饭总是不来", "the food never comes"),
    little: f("它慢慢地", "little by little"), stop: f("也就不流口水了", "it stops drooling"),
    rule: f("可我们这条规矩", "But our rule"), strong: f("只会让线变粗", "can only make lines stronger"),
    fail: f("解释不了这个", "it can't explain that"), other: f("一定还有别的规矩", "other rules"), loose: f("管着怎么松开", "for letting go"),
  };
}
type Plan = ReturnType<typeof plan>;

function train(moved: boolean) {
  let weights = START;
  return BELLS.map((bell, i) => {
    const trial = encounter(weights, bell, moved && i >= 6 ? bell === 1 : bell === 0);
    weights = trial.after;
    return trial;
  });
}
const all = train(false), split = train(true);
const solo = all.filter(trial => trial.food);
const learned = all[7].after, shared = split[7].after;
const quiet = (): Input => ({ on: 0, sound: 0, swing: 0, signal: 0 });

function setup(): Wiring {
  return { weights: START, sources: [quiet(), quiet(), quiet()], fires: 0, two: 0, meal: 1, inside: 0, focus: 0 };
}

function strike(t: number, at: number, duration = 1.1) {
  const u = clamp((t - at) / duration);
  return .43 * Math.sin(u * Math.PI * (duration < .85 ? 1.85 : 3.25)) * (1 - u) ** 1.32;
}

const travel = .87;

function pulse(t: number, start: number, arrival: number, end: number): Input {
  const span = end - start;
  return {
    on: during(t, start, end, Math.min(.27, span * .27)),
    sound: during(t, start, Math.min(end, start + 1.24), Math.min(.27, span * .27)),
    swing: strike(t, start, Math.min(1.25, span)),
    signal: ease(t, Math.max(start, arrival - travel), Math.min(travel, arrival - start)),
  };
}

function alert(t: number, at: number, span: number) {
  return during(t, at, at + span, Math.min(.4, span * .35));
}

function first(c: Pen, t: number, p: Plan, f: Wiring) {
  if (t < p.food) {
    f.sources[0] = pulse(t, p.bell, p.bell + .84, p.bell + 1.36);
    f.focus = during(t, p.weak, p.food, .55);
  } else if (t < p.first) {
    f.sources[2] = pulse(t, p.food, p.drool, p.first);
    f.fires = during(t, p.drool, p.first, .31);
  } else if (t < p.again) {
    const end = p.again - .06;
    f.sources[0] = pulse(t, p.sound, p.mouth, end);
    f.sources[2] = pulse(t, p.meal, p.mouth, end);
    f.fires = during(t, p.mouth, end);
    f.focus = during(t, p.thicker, end);
    // First identify each cell. Then let both go dark and flash twice
    // together before the first change at their contact.
    const gap = (p.thicker - p.both) / 2;
    const pulseAt = (at: number) => alert(t, at, gap * .86);
    const paired = pulseAt(p.both) + pulseAt(p.both + gap);
    const identify = 1 - ease(t, p.both - .59, .33);
    f.sources[0].on = identify * f.sources[0].on + paired;
    f.fires = identify * f.fires + paired;
    f.weights = [lerp(START[0], solo[0].after[0], ease(t, p.thicker, .68)), START[1]];
    const point = (x: number, y: number, start: number, finish: number) =>
      faded(c, during(t, start, finish), () => ring(c, x, y, 46, 44, ease(t, start, .54), C.proton));
    point(230, 134, p.ear, p.mouth);
    point(439, 199, p.mouth, p.push + .26);
    point(230, 316, p.push, p.both);
    point(230, 134, p.both, p.thicker);
    point(439, 199, p.both, p.thicker);
  } else if (t < p.test) {
    const beats = [p.again, p.repeat, p.last, p.test];
    const i = t < p.repeat ? 0 : t < p.last ? 1 : 2;
    play(t, f, solo[i + 1], beats[i], beats[i + 1]);
  } else {
    f.weights = learned;
    f.meal = 1 - ease(t, p.test);
    f.sources[0] = pulse(t, p.test, p.result, p.result + 1.38);
    f.sources[0].on *= 1 - during(t, p.alone, p.result - travel, .45);
    f.fires = alert(t, p.result, 1.56);
  }
}

function play(t: number, f: Wiring, trial: typeof all[number], start: number, end: number) {
  const span = end - start, arrival = start + .37 * span;
  const input = pulse(t, start, arrival, end);
  if (trial.bell !== null) f.sources[trial.bell] = input;
  if (trial.food) f.sources[2] = input;
  if (trial.fires) f.fires = during(t, arrival, end, span * .19);
  const gain = ease(t, arrival + .2 * span, .38 * span);
  const w = (i: Bell) => lerp(trial.before[i], trial.after[i], gain);
  f.weights = [w(0), w(1)];
}

function trials(t: number, p: Plan, f: Wiring) {
  const again = t >= p.reset;
  const run = again ? split : all;
  const start = again ? p.reset + .31 : p.train;
  const test = again ? p.retry : p.testA;
  const stop = again ? test - .23 : Math.min(test - .63, p.away + .34);
  const u = 8 * (t - start) / (stop - start);
  f.two = ease(t, p.pair, .62);
  f.inside = ease(t, p.inside, Math.max(1.5, p.bothLines - p.inside));
  if (t < p.train) {
    f.meal = ease(t, p.fresh);
    f.weights = [lerp(learned[0], START[0], ease(t, p.fresh)), START[1]];
  }
  if (again && t < start) {
    const reset = ease(t, p.reset, start - p.reset);
    f.meal = reset;
    f.weights = [lerp(learned[0], START[0], reset), START[1]];
  }
  if (u >= 0 && u < 8) {
    const i = Math.floor(u), beat = (stop - start) / 8;
    play(t, f, run[i], start + beat * i, start + beat * (i + 1));
  }
  const b = again ? lerp(p.retry, p.learned, .47) : p.testB;
  const weights = run[7].after;
  if (t >= stop) {
    f.weights = weights;
    f.meal = 1 - ease(t, stop, .44);
    const i = t < b ? 0 : 1;
    const begin = i ? b : test;
    const response = again ? begin + .53 : i ? p.no : p.yes;
    const finish = Math.min(response + 1.3, i ? (again ? p.inside : p.reset) : b);
    f.sources[i] = pulse(t, begin, response, finish);
    if (encounter(weights, i, false).fires) f.fires = during(t, response, finish, .29);
  }
  return { again, u };
}

function record(c: Pen, t: number, p: Plan, run: ReturnType<typeof trials>) {
  const { again, u } = run;
  const moved = ease(t, p.move, Math.min(.63, (p.retry - p.move) * .34));
  const x = (i: number) => 81 + i * 60;
  faded(c, during(t, p.a, p.inside + .35), () => {
    faded(c, ease(t, p.move, .51), () => ring(c, x(7 - moved), 450, 31, 24, 1, C.proton));
    for (let j = 0; j < BELLS.length; j++) {
      const i = BELLS[j];
      const next = during(u, j, j + 1, .2);
      const col = i ? C.inkSoft : mix(C.proton, C.ink, .57);
      const completed = again ? 1 - ease(t, p.reset, .25) + ease(u, j, .48) : ease(u, j, .51);
      const sequence = BELLS.slice(0, j).filter(bell => bell === i).length;
      const from = i ? p.b : p.a, until = i ? p.train : p.b;
      faded(c, ease(t, lerp(from, until, sequence / 4), .33), () => {
        say(c, i ? tr("乙", "B") : tr("甲", "A"), x(j), 398, { size: 33, weight: 640, color: mix(C.dead, col, .47 + .53 * completed) });
        line(c, `M${x(j) - 21} 420h42`, wash(col, .28 + .72 * completed), 1.7 + 3 * next);
        if (!i) {
          const move = j === 7 ? moved : 0;
          faded(c, again ? 1 : ease(u, j, .64), () => {
            bowl(c, x(j - move), 450 - 5 * Math.sin(Math.PI * move), .53 + .052 * next);
          });
        }
      });
    }
  });
}

function real(c: Pen, t: number, p: Plan, f: Wiring) {
  const times = [p.many, p.never, p.little, p.stop];
  const i = Math.max(0, times.filter(s => t >= s).length - 1);
  const at = times[i], next = times[i + 1], arrival = at + .36;
  f.weights = learned;
  f.meal = 0;
  f.sources[0] = pulse(t, at, arrival, Math.min(at + 1.02, next ?? Infinity));
  if (next) f.fires = during(t, arrival, next, (next - arrival) * .23);
  const { sound, swing } = f.sources[0];
  const raise = ease(t, p.real, 1.43);
  const y = 144 - 60 * raise;
  bell(c, 102, y, 0, swing, sound, .73 + .27 * raise);
  say(c, tr("铃声", "Bell"), 102, y + 65, { size: 22, weight: 630, alpha: raise });
  faded(c, ease(t, p.real, .94), () => {
    c.translate(0, -50);
    paths(c, f);
    const mark = ease(t, p.fail, .76);
    faded(c, mark, () => {
      ring(c, 405, 166, 29, 35, mark);
      say(c, "?", 379, 100, { size: 58, weight: 670 });
    });
  });
  return [2.08, 1.37, .67, 0][i];
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), f = setup();
  const open = 1 - ease(t, p.brain, Math.max(p.lines - p.brain + 1.2, 2.1));
  const rest = ease(t, p.stop + .31, 1.94);
  const run = t >= p.two && t < p.real ? trials(t, p, f) : undefined;
  c.drawImage(ground(), 0, 0, 960, 540);
  // Close in during the wait for the first learned response. Both ends
  // of the line and the lip stay in view throughout the pause.
  const zoom = 1 + .25 * ease(t, p.test, Math.max(1.6, p.result - p.test - .54)) * (1 - ease(t, p.two, p.pair - p.two));
  c.save();
  c.translate(58, 66); c.scale(zoom, zoom); c.translate(-58, -66);
  hillside(c, false);
  const dawn = ease(t, p.never, p.stop - p.never);
  evening(c, during(t, p.real, p.rule + .8, 1.12), ease(t, p.many, p.never - p.many) - dawn, dawn);
  let dropSize = t < p.result ? 1.76 : 2.05;
  if (t < p.two) first(c, t, p, f);
  if (t < p.real) {
    faded(c, ease(t, p.lines, .95), () => circuit(c, f, ease(t, p.real - .5, .5)));
    if (run) {
      record(c, t, p, run);
      if (run.u < 8) dropSize = 1.55;
    }
    faded(c, ease(f.inside, .42, .58) * (1 - ease(t, p.real - .5, .5)), () => {
      measure(c, shared, ease(t, p.gain, .85), ease(t, p.bothLines, .62));
    });
  } else dropSize = real(c, t, p, f);

  c.save();
  c.translate(680 - open * 196, 208 + 71 * open);
  c.scale(1 + .52 * open, 1 + .52 * open);
  c.translate(-680, -208);
  const lip = lab(c, t, {
    down: rest, listen: (f.sources[0].on + f.sources[1].on) * (run ? .33 : .68),
    nod: f.sources[2].on * (run ? .24 : .46) + .04 * Math.sin(t * 1.62),
  });
  c.restore();
  hillside(c, true);
  if (t < p.two) {
    const food = during(t, p.food, p.first, .38) + during(t, p.meal, p.test, .34);
    const active = f.sources[2].on;
    faded(c, food, () => bowl(c, 555, 418 + 18 * (1 - food), 1.27 + .13 * active, active));
  }
  // The paired flashes replay the first meal. Show its drop just once.
  if (t < p.both || t >= p.again) {
    const radius = dropSize * f.fires;
    faded(c, f.fires, () => drop(c, lip[0], lip[1] + 20 * radius, radius));
  }
  c.restore();
  say(c, tr("简单的模型", "A simple model"), 387, 42,
    { size: 21, weight: 600, alpha: during(t, p.model, p.real) });
}
