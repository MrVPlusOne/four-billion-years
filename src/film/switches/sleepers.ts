// Three survivors. Run the same field backwards, then stay close enough
// to see what the drug does to one growing neighbour and to one sleeper.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import { microscope } from "../cells";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, lerp, ring, say, through, wash } from "../kit";
import { drug, liquid, rod, seam } from "./sleepers-art";
import { LENGTH, daughters, family, founders, growing, neighbours, type Rod } from "./sleepers-colony";

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("survivors", zh, en);
  const a = (zh: string, en: string) => m("asleep", zh, en);
  const i = (zh: string, en: string) => m("insurance", zh, en);
  return {
    start: m("survivors"), crowd: s("一大群细菌", "A crowd of bacteria"),
    same: s("DNA 都一样", "all with the same DNA"),
    wash: s("遇上抗生素", "runs into an antibiotic"),
    die: s("几乎死光了", "Nearly all of them die"),
    few: s("可有几只", "But a few"),
    offspring: s("它们的后代", "Their descendants"),
    genes: s("所以", "so it's not"),
    // Between two marks inside the question, as the stage does: its first character still belongs to the pause.
    ask: 2 * s("们凭什么", "how did these") - s("凭什么活", "did these"),
    answer: m("asleep"), back: a("二〇〇四年", "In two thousand and four"),
    observe: a("一只一只地", "one by one"),
    some: a("有几只活下来的", "Some of the survivors"),
    stopped: a("就已经停下来不长了", "had stopped growing"),
    drug: a("这种药", "This drug"),
    grow: a("细菌长大", "bacteria are growing"),
    wall: a("修墙", "building their walls"),
    safe: a("睡着的", "Against a sleeper"),
    drain: a("等药一过去", "Once the drug is gone"),
    wake: a("它们醒过来", "the sleepers wake up"),
    many: a("又长成一大群", "and grow into a crowd"),
    relapse: a("好了又犯", "and then come back"),
    good: m("insurance"),
    others: i("别人都在长", "Everyone else is growing"),
    bad: i("可大难来的时候", "But when disaster strikes"),
    hope: i("整群的希望", "the whole crowd's hopes"),
    chance: i("都在这几只", "rest on those few"),
    luck: lerp(i("都在这几只", "rest on those few"), i("这点乱", "A little disorder"), .85),
    insured: i("这点乱", "A little disorder"),
    end: m.end("insurance"),
  };
}
type Plan = ReturnType<typeof plan>;

function name(c: Pen, words: string, x: number, y: number, alpha: number, medicine = false) {
  faded(c, alpha, () => {
    const w = say(c, words, x, y, { size: 26, weight: 650, alpha: 0 });
    c.fillStyle = wash(C.paper, .94);
    c.beginPath();
    const extra = medicine ? 35 : 0;
    c.roundRect(x - w / 2 - 16 - extra, y - 23, w + 32 + extra, 46, 14);
    c.fill();
    if (medicine) drug(c, x - w / 2 - 25, y, -.2, 1.65);
    say(c, words, x, y, { size: 26, weight: 650, halo: false });
  });
}

// A look at the next generation, while the three in the original field
// are still in view. Both daughters share the fate of the crowd.
function descendants(c: Pen, t: number, p: Plan) {
  const from = p.offspring, to = p.ask - .1, span = p.genes - from;
  const age = clamp((t - from) / span);
  faded(c, during(t, from, to, .44), () => {
    line(c, "M476 201L620 234", wash(C.paper, .94), 6);
    line(c, "M476 201L620 234", C.ink, 1.8);
    microscope(c, 741, 260, 306, { t, inside: () => {
      c.save();
      c.translate(741, 260);
      c.scale(.59, .59);
      c.translate(-480, -270);
      liquid(c, t, ease(age, .32, .32));
      c.restore();
      const parent = { x: 741, y: 260, angle: -.28, size: LENGTH };
      const split = ease(age, 0, .34);
      c.translate(741, 260);
      c.scale(1.33, 1.33);
      c.translate(-741, -260);
      if (split < 1) rod(c, parent, t, { pinch: split });
      else daughters(parent).forEach((q, j) => rod(c, q, t, { burst: ease(age, .64 + .08 * j, .28) }));
    } });
    name(c, tr("后代", "Descendants"), 741, 444, 1);
  });
}

// Start with individual losses, then the body of the wave catches up.
// A rod bursts into pieces before fading. The order is reversible.
function loss(p: Rod, i: number, wave: number) {
  const u = ((i * 13) % 32) / 31;
  const at = .07 + .33 * (p.x / 1060 + .5) + .27 * (1 - u * u);
  return ease(wave, at, .32);
}

// As the field rewinds, the pairs join up. On the second pass,
// stay with them for a whole generation before the drug arrives.
function crowd(c: Pen, t: number, p: Plan, z: number, wave: number, read: number) {
  const repeat = 1 - ease(t, p.observe - 1.16, 1.24), scene = t - p.start;
  function neighbour(q: Rod, i: number, size: number, pinch = 0, phase = i) {
    if (Math.abs(q.x) > 480 / z + 124 || Math.abs(q.y) > 270 / z + 110) return;
    const move = scene * .78 + 17 * phase;
    const x = q.x + 1.8 * Math.sin(move), y = q.y + 1.8 * Math.cos(move * .79);
    rod(c, { ...q, x, y, size }, scene, { cut: .26 + .74 * read, pinch, burst: loss(q, i, wave) });
  }
  neighbours.singles.forEach((q, i) => {
    const begin = lerp(p.observe, p.stopped, .52 * ((i * 7) % 32) / 31);
    const age = Math.max(repeat, ease(t, begin, p.drug - begin));
    neighbour(q, i, q.size * lerp(.68, 1, age));
  });
  neighbours.pairs.forEach((q, i) => {
    const a = lerp(p.observe - .28, p.stopped, ((i * 7) % 15) / 15);
    const pinch = Math.max(repeat, ease(t, a, 2.38));
    const index = neighbours.singles.length + 2 * i;
    if (pinch < 1) neighbour(q, index, LENGTH, pinch);
    else daughters(q).forEach((d, j) => neighbour(d, index + j, LENGTH, 0, index));
  });
}

function colony(c: Pen, t: number, p: Plan) {
  const reverse = clamp((t - p.back) / (p.observe - p.back));
  const pass = clamp((t - p.wash) / (p.die - p.wash + .43)) * (1 - clamp(1.35 * reverse - .35));
  const first = clamp((t - p.die + .34) / (p.few - p.die + .65)) * (1 - clamp(1.25 * reverse));
  const punch = Math.max(p.wall + 1.52, p.safe - .28);
  const burst = ease(t, punch, .94);
  const tide = Math.max(pass, ease(t, p.drug, 1.12) * (1 - ease(t, p.drain, p.wake - p.drain)));
  liquid(c, t, tide);

  const reveal = ease(t, p.answer + .08, .64);
  const beside = ease(t, p.offspring - 1.42, 1.54) * (1 - ease(t, p.ask, .7));
  const read = during(t, p.same, p.wash + .54, .51);
  const close = ease(t, p.drug - 2.2, 2.36);
  const alone = ease(t, punch + .21, 1.95);
  const zoom = through(t, [p.start + .33, 3.62], [p.crowd + .88, 1], [p.few - .33, 1], [p.offspring, 1.94],
    [p.back, 1.94], [p.observe, 1.04], [p.some - .15, 1.04], [p.stopped + .76, 1.62]);
  const z = lerp(lerp(zoom, 3.62, close), 4.85, alone);
  const sleep = reveal * (1 - ease(t, p.wake, .67));
  const scene = t - p.start;
  camera(c, lerp(0, -6, close) + 173 * beside / z, lerp(25 * close, 62, alone), z, () => {
    faded(c, 1 - close, () => crowd(c, t, p, z, first, read));
    const size = LENGTH + 65 * ease(t, p.drug - .32, p.wall - p.drug + .97);
    const gone = Math.max(loss(growing, 21, first), burst);
    rod(c, { ...growing, size }, scene, { cut: .26 + .74 * read + .34 * close, burst: gone, steady: close });
    faded(c, close * (1 - clamp(burst * 3)), () => {
      c.translate(growing.x, growing.y);
      c.rotate(growing.angle);
      seam(c, ease(t, p.grow, p.wall - p.grow + .44), ease(t, p.wall, punch - p.wall - .37), ease(t, punch - .4, .49));
    });
    founders.forEach((q, i) => {
      const moving = 1 - reveal, drift = scene * .78 + 21 * i;
      const x = q.x + 1.8 * moving * Math.sin(drift), y = q.y + 1.8 * moving * Math.cos(drift * .79);
      faded(c, i === 2 ? 1 : 1 - close, () => {
        rod(c, { ...q, x, y }, scene, { sleep, cut: .26 + .74 * read + .29 * reveal });
      });
      faded(c, during(t, p.some, p.drug - 1, .6), () => {
        c.translate(q.x, q.y);
        c.rotate(q.angle + .12);
        ring(c, 0, 0, 52, 29, ease(t, p.some + .28 * i), C.ink);
      });
    });
    // The same drug brushes the intact wall. There is no fresh seam.
    faded(c, during(t, p.safe + .38, p.drain + .39, .46), () => {
      const u = clamp((t - p.safe - .38) / (p.drain - p.safe));
      c.translate(founders[2].x, founders[2].y);
      c.rotate(founders[2].angle);
      drug(c, lerp(-47, 12, u), -23 - 20 * (1 - ease(u, 0, .56)) - 7 * ease(u, .75, .25), u * 3, .65);
    });
  });

  name(c, tr("抗生素", "Antibiotic"), 174, 65, during(t, p.wash, p.offspring - 1, .42), true);
  descendants(c, t, p);
  name(c, tr("睡着了", "Asleep"), 480, 265, during(t, p.answer + .26, p.back + .66, .41));
  name(c, tr("用药前", "Before the drug"), 164, 61, during(t, p.observe - .16, p.drug - 1, .45));
  const wall = during(t, p.wall, punch + .4, .36);
  faded(c, wall, () => {
    line(c, "M339 54L392 54L422 105", C.paper, 5);
    line(c, "M339 54L392 54L422 105", C.ink, 1.8);
  });
  name(c, tr("修墙", "Building the wall"), 329, 54, wall);
  name(c, tr("睡着的", "Asleep"), 480, 89, during(t, p.safe + .68, p.wake, .45));
}

let tree: ReturnType<typeof family> | undefined;

function regrow(c: Pen, t: number, p: Plan) {
  const { growth, again, next } = tree ??= family();
  const clear = lerp(p.chance, p.luck, .36), wake = lerp(p.chance, p.luck, .6);
  const tide = ease(t, p.bad, p.hope - p.bad) * (1 - ease(t, p.chance, clear - p.chance));
  liquid(c, t, tide);
  const start = p.wake + .67, spread = p.good + .46;
  const split = p.many + 1.26;
  const stage = clamp((t - start) / (split - start))
    + 2 * clamp((t - split) / (p.relapse + 1.54 - split))
    + 2 * clamp((t - spread) / (p.bad - spread));
  const out = ease(t, start, p.many + 1.91 - start);
  const inwards = ease(t, p.hope - .5, 2.18);
  const zoom = through(t, [start, 4.85], [p.many + 1.32, 2.17], [p.relapse + .85, 1.52],
    [p.others, 1.52], [p.bad + .23, 1.04], [p.hope - .5, 1.04], [p.hope + 1.68, 2.56],
    [p.chance + .46, 2.56], [p.insured, 1.96]);
  const x = lerp(-6, 0, out) + inwards * lerp(11, -11, ease(t, p.chance + .46, 2.72));
  const y = lerp(lerp(62, -14, out), -19, inwards);
  // End on a different sleeper, with its growing neighbours still in sight.
  const focus = ease(t, p.insured, p.end - .45 - p.insured);
  camera(c, lerp(x, 4, focus), lerp(y, -48, focus), lerp(zoom, 2.9, focus), () => {
    const gen = Math.min(4, Math.floor(stage));
    const wave = clamp((t - p.bad - .15) / (p.hope - p.bad + .45));
    const kids = t < wake ? growth[gen].at(stage - gen)
      : t < p.luck ? again.at((t - wake) / (p.luck - wake))
      : next.at((t - p.luck) / (p.insured + .67 - p.luck));
    const sleep = {
      early: ease(t, p.good, .63) * (1 - ease(t, clear, wake - clear)),
      late: during(t, p.good, p.luck, .63),
      new: ease(t, p.luck, .64),
    };
    kids.forEach((q, i) => {
      const burst = t < wake && !q.asleep ? loss(q, i, wave) : 0;
      rod(c, q, t - p.start, { sleep: q.asleep ? sleep[q.asleep] : 0, pinch: q.pinch, burst });
    });
  });
}

/** Same microscope field through two visits from the antibiotic. */
export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.wake + .67) colony(c, t, p);
  else regrow(c, t, p);
}
