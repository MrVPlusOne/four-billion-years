// One meal seen under the microscope, then the same exchange in a
// closed pool. Follow gold food in, pairs of hydrogen atoms out.
import { tr } from "../../i18n";
import { bloom, dot, line, plate, type Pen } from "../../sims/illustration";
import { ARCHAEON_X, FAR, HEIGHT, MID_Y, NEAR, Pool, WIDTH, index } from "../../sims/merger-model";
import { aminoAcid } from "../molecules";
import { microscope } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, simulation, through, wash } from "../kit";
import { archaeon, cloud, food, neighbor, pair, release, transfer } from "./merger-art";
import { culture, deep } from "./merger-depths";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("tentacles", zh, en);
  const p = (zh: string, en: string) => m("pool", zh, en);
  return {
    start: m("tentacles"), mud: a("深海的泥里", "In the mud"), tiny: a("今天还住着", "there still lives"),
    name: a("叫古菌", "called an archaeon"), like: a("看着像细菌", "It looks like a bacterium"),
    branch: a("其实", "but it belongs"), slow: a("它长得太慢了", "It grows so slowly"),
    twelve: a("十二年", "twelve years"), lens: a("显微镜下", "Under the microscope"),
    arms: a("它伸着", "it reaches out"), meal: a("它吃东西", "When it eats"),
    gas: a("会放出氢气", "it gives off hydrogen"), full: a("氢气多了", "Too much hydrogen"),
    choke: a("它就吃不下去", "it can't go on eating"), nearby: a("而旁边的邻居", "But for the neighbor"),
    dinner: a("正好拿氢气当饭", "hydrogen is dinner"), need: a("这样的邻居", "It can't do without"),
    try: p("在电脑里", "Try it on a computer"), water: p("给它一池水", "Give the archaeon"),
    alone: p("让它自己过", "all to itself"), plenty: p("食物还多得很", "There's plenty of food"),
    slower: p("它却越吃越慢", "but it eats slower"), halt: p("最后停下来了", "and then it stops"),
    own: p("被自己放出来的氢气", "It's choking on its own hydrogen"),
    enter: p("把邻居放进来", "Now let the neighbor in"), out: p("氢气刚冒出来", "The hydrogen gets eaten"),
    resume: p("它又动起来了", "the archaeon starts up again"),
    approach: p("让它们再靠近一点", "Move them closer together"), same: p("还是那么多食物", "The food's the same"),
    faster: p("它吃得更快了", "it eats faster still"), off: p("停一停嘴", "stop eating"),
    stay: p("就待在旁边", "but stay right where it is"), again: p("它马上又憋住了", "the archaeon chokes again"),
    enough: p("所以", "So company"), trash: p("一直替你倒垃圾", "keeps taking out the trash"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const lab = ease(t, p.slow, .64), lens = ease(t, Math.max(p.lens, p.twelve + 1.95), .55);
  if (lab < 1) {
    deep(c, t, ease(t, p.start, p.mud - p.start + .92), ease(t, p.tiny, p.name - p.tiny + .34),
      ease(t, p.name), ease(t, p.like, 1.38), ease(t, p.branch, .95));
  }
  if (lens < 1) faded(c, lab, () => {
    const year = clamp((t - p.slow) / (p.lens - p.slow));
    culture(c, t, year, ease(t, p.twelve, .37));
  });
  if (lens <= 0) return;
  const model = ease(t, p.try, p.water - p.try + .36);
  if (model < 1) faded(c, lens, () => closeUp(c, t, p));
  faded(c, model, () => experiment(c, t, p, m));
}

function gasKey(c: Pen, x: number, y: number, a: number) {
  faded(c, a, () => {
    pair(c, x, y, 12, -.33);
    say(c, tr("氢气", "Hydrogen"), x + 34, y, { size: 26, weight: 600, align: "left" });
  });
}

function closeUp(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.lens, p.arms - p.lens + 1.32);
  const look = ease(t, p.meal, 1.83);
  const near = ease(t, p.nearby, p.dinner - p.nearby), drink = ease(t, p.dinner + 1.26, .55);
  const busy = 1 - ease(t, p.full, p.choke - p.full + .38) + ease(t, p.dinner + .28, p.need - p.dinner);
  const x = lerp(476, 331, look), zoom = 1.07 + .87 * (1 - open);
  // Integrate the slowdown instead of changing the speed of a loop
  // that has already run for several seconds.
  const moving = (at: number) => {
    const u = Math.max(0, t - at);
    return u < 1 ? .5 * u * u : u - .5;
  };
  const meal = t - p.meal - moving(p.choke - .7) + moving(p.dinner + .28);
  const distance = 346 + (1 - near) * 341;
  c.drawImage(ground("night"), 0, 0, W, H);
  microscope(c, 480, 270, 886 + 303 * look, { t, inside: () => {
    c.save();
    c.translate(x, 261);
    c.scale(zoom, zoom);
    // As the gas collects each pair first appears right at the surface.
    cloud(c, t, (u, v) => {
      const d = Math.hypot(u - 100, v);
      const pressure = ease(t, p.gas + d / 276, 1.34) * (1 - ease(t, p.dinner + (320 - u) / 472, .88));
      return pressure * clamp(1.73 - d / 242);
    });
    archaeon(c, t, busy);
    faded(c, ease(t, p.meal, .48), () => food(c, t, .47 * meal + 7, busy, .55 * busy));
    if (t >= p.gas && t < p.dinner + 2) accumulated(c, t, p);
    faded(c, drink, () => transfer(c, t, (t - p.dinner) * .46, distance));
    neighbor(c, t, distance, 1);
    c.restore();
  } });
  gasKey(c, 729, 118, during(t, p.gas, p.nearby));
  say(c, tr("邻居", "Neighbor"), 792, 151, { size: 26, weight: 600, alpha: during(t, p.nearby + 1, p.try) });
}

// When eating stops, keep the very same molecules in view until the
// neighbor removes them. Those closest to it disappear first.
const pockets = [[253, -32], [226, 45], [203, -1], [174, -56], [160, 47], [144, -9], [115, 20]];

function accumulated(c: Pen, t: number, p: Plan) {
  for (const [i, [u, v]] of pockets.entries()) {
    const age = t - p.gas - .31 * i;
    if (age <= 0) continue;
    const out = 1 - (1 - clamp(age / (1.58 - .115 * i))) ** 2;
    const eaten = ease(t, p.dinner + .13 * i, .67 + .08 * i);
    const x = lerp(lerp(78, u, out) + 4 * Math.sin(t + i), 296, eaten);
    const y = lerp(v * out + 4 * Math.cos(t * 1.7 + i), v * .42, eaten);
    const visible = ease(out, 0, .12) * (1 - ease(eaten, .74, .26));
    faded(c, visible, () => pair(c, x, y, 10, t * .92 + i * 7));
  }
}

// Real pool ticks, with long tails compressed for the film. As in the
// interactive demonstration, move the sink without moving the water.
const unit = 90 / 5.5, rate = 60;
const solo = 18500, far = solo + 6400, near = far + 4000;
const approach = (t: number, p: Plan) => ease(t, p.approach, p.same - p.approach + .32);

function run(p: Plan) {
  const first = p.alone;
  // The article begins after 650 steps, at a rate the viewer can follow.
  const initial = () => {
    const pool = new Pool();
    pool.water.fill(.08);
    pool.consuming = false;
    pool.advance(650);
    return { pool, ticks: 650, meals: 0, sips: 0, speed: pool.breakdown / 52, intake: 0 };
  };
  const advance = (s: ReturnType<typeof initial>, step: number) => {
    const t = first + (step + 1) / rate, pool = s.pool;
    // Move the sink over a short interval of diffusion time. The water
    // takes a little longer to respond than the move itself.
    const k = approach(t, p);
    const target = Math.round(through(t, [first, 650], [p.slower, 1090],
      [p.halt, 6600], [p.halt + .94, solo], [p.out, solo],
      [p.resume - .45, solo + 830], [p.resume + .69, far],
      [p.approach, far], [p.same + .32, far + 48],
      [p.faster, far + 56], [p.faster + .45, far + 124], [p.faster + .88, far + 650],
      [p.faster + 1.28, near], [p.off, near],
      [lerp(p.stay, p.again, .32), near + 760], [p.again, near + 7200], [p.enough, near + solo]));
    pool.consuming = t >= p.out && t < p.off;
    pool.partnerX = Math.round(lerp(FAR, NEAR, k));
    if (target > s.ticks) {
      // Finish each long tail at the true equilibrium (zero intake).
      if (target === solo || target === near + solo) pool.settle();
      else pool.advance(target - s.ticks);
      s.ticks = target;
    }
    s.meals += s.speed / rate;
    s.sips += s.intake / rate;
    s.speed = pool.breakdown / 52;
    s.intake = Math.min(.84, pool.uptake / 52);
  };
  return simulation(first, rate, 17, initial, advance);
}
let replay: ReturnType<typeof run>, timing: Moments;

function experiment(c: Pen, t: number, p: Plan, m: Moments) {
  if (timing !== m) {
    timing = m;
    replay = run(p);
  }
  const { s: { pool, speed, meals, intake, sips }, part } = replay(t);
  const join = ease(t, p.enter, p.out - p.enter + .14), close = approach(t, p);
  const x = 354 - 139 * join + 124 * close;
  const zoom = 1.19 - .26 * join + .32 * close;
  const distance = unit * (lerp(FAR, NEAR, close) - ARCHAEON_X);
  const off = ease(t, p.off, .65), begin = ease(t, p.water, p.alone - p.water);
  const flow = meals + speed * part / rate;
  // Leave the demonstration for the same two neighbors in open water.
  const sea = ease(t, p.trash, .93), show = 1 - sea;
  const awake = Math.max(sea, clamp(speed * 2.75));
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, .85 * sea, () => c.drawImage(ground("night"), 0, 0, W, H));
  c.save();
  c.translate(x, 265);
  c.scale(zoom, zoom);
  cloud(c, t, (u, v) => {
    const ix = clamp(Math.round(ARCHAEON_X + u / unit), 0, WIDTH - 1);
    const iy = clamp(Math.round(MID_Y + v / unit), 0, HEIGHT - 1);
    return begin * show * pool.water[index(ix, iy)] ** 3;
  });
  archaeon(c, t, awake);
  faded(c, begin * show, () => food(c, t, flow, awake, speed));
  faded(c, begin * (1 - join + off) * speed, () => {
    // When the neighbor stays but no longer takes up gas, follow pairs
    // escaping above the cell so they don't vanish under its body.
    if (off > 0) c.rotate(-1.32);
    release(c, t, flow);
  });
  const clear = ease(t, p.out, p.resume - p.out);
  faded(c, join * (1 - off), () => transfer(c, t, sips + intake * part / rate, distance, clear));
  faded(c, sea, () => transfer(c, t, .34 * (t - p.trash), distance));
  neighbor(c, t, distance + 210 * (1 - join), 1 - off * show);
  c.restore();
  faded(c, ease(t, p.plenty, .53) * show, () => gauge(c, speed));
  gasKey(c, 676, 249, during(t, p.own, p.enter));
  const px = x + distance * zoom;
  say(c, tr("邻居", "Neighbor"), px, 161, { size: 24, weight: 600, alpha: during(t, p.out, p.approach) });
  say(c, tr("停吃", "Not eating"), px + 128, 265, { size: 24, weight: 600, align: "left", alpha: off * show });
}

function gauge(c: Pen, speed: number) {
  const x = 608, y = 84, length = speed * 330;
  const paper = cached("gauge", () => plate(413, 138, p => {
    for (let i = 0; i < 8; i++) {
      bloom(p, 75 + i * 38, 58, 51, 40, C.paper, .92, i + 16);
    }
  }));
  c.drawImage(paper, 545, 6, 413, 138);
  aminoAcid(c, x + 8, 51, 17, { kind: "F" });
  say(c, tr("古菌进食速度", "Archaeon’s eating rate"), x + 34, 51, { size: 23, weight: 600, halo: false, align: "left" });
  line(c, `M${x} ${y}h284`, wash(C.ink, .34), 3);
  for (let i = 0; i <= 8; i++) line(c, `M${x + i * 35.5} 78v12`, C.inkSoft, 1.4);
  line(c, `M${x} ${y}h${length}`, C.energy, 9);
  dot(c, x + length, y, 9, mix(C.ink, C.energy, .17));
  dot(c, x + length, y, 5.8, C.energy);
}
