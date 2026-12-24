import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mouse } from "../development/address-art";
import { animal } from "../dimensions/hearts-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { arctic, bowhead } from "./whale-arctic";
import { lock, shop } from "./whale-balance";
import { meadow } from "./whale-meadow";

function plan(m: Moments) {
  const w = (zh: string, en: string) => m("whale", zh, en);
  const b = (zh: string, en: string) => m("mouseprice", zh, en);
  const more = w("得再加上三把", "it takes three more");
  const down = w("才压得下来", "to bring the risk down");
  const step = clamp((down - more) / 2, .44, .66);
  const drop = Math.max(down, more + step * 2.5);
  // Hold both results together before returning to the water.
  const leave = Math.max(w("鲸到底", "What whales really do"), drop + 2.73);
  return {
    start: m("whale"), whale: w("弓头鲸", "A bowhead whale"), compare: w("比大象", "far heavier"),
    age: w("能活到", "can live for"), model: w("在一个简单的模型", "Try it in a simple model"),
    locks: w("要是它的锁", "If a whale"), ours: w("跟我们一样多", "as many locks as we do"),
    risk: w("那几乎每一头", "it would be almost sure"), again: w("在这个模型里", "In this model"),
    more, step, drop, leave, deep: w("我们知道的", "we're only beginning"),
    field: m("mouseprice"), lock: b("多一道锁", "one more lock"), price: b("因为锁", "Because locks"),
    hurt: b("稍微有点坏", "If a cell"), die: b("就让细胞去死", "has to die"),
    loss: b("那些本来修得好的", "you lose a lot"), pay: b("还得再花力气", "and you have to pay"),
    wild: b("老鼠在野外", "In the wild"), year: b("多半活不过一年", "most mice never see"),
    high: b("花大价钱", "Paying a high price"), late: b("防一个等不到的病", "to be protected"),
    bad: b("不划算", "is a bad deal"), so: b("所以", "So every kind"),
    span: b("都是按自己", "buys about as much"), end: m.end("mouseprice"),
  };
}
type Plan = ReturnType<typeof plan>;

// sims/peto.ts keeps the calculation inside mount. Use its 80-tonne,
// 200-year bowhead, with the same per-lock hazard and human calibration.
const risks = [4, 5, 6, 7].map(locks => {
  let hazard = .29;
  for (let j = 5; j <= locks; j++) hazard *= .06 / j;
  return 1 - Math.exp(-(80000 / 70) * (200 / 80) ** locks * hazard);
});
const red = mix(C.selfish, C.ink, .18);

function model(c: Pen, t: number, p: Plan) {
  say(c, tr("简化模型", "Simplified model"), 480, 48, { size: 35, weight: 680 });
  const dark = mix(C.energy, C.ink, .56);
  for (const extra of [false, true]) {
    const x = extra ? 704 : 254;
    const appear = ease(t, extra ? p.more : p.locks, .45);
    const n = extra ? 7 : 4;
    faded(c, appear, () => {
      for (let i = 0; i < n; i++) {
        const added = i >= 4;
        const k = ease(t, added ? p.more + (i - 4) * p.step : extra ? p.more : p.locks + .1 * i, .42);
        faded(c, k, () => lock(c, x + 51 * (i - (n - 1) / 2), 264 - (1 - k) * 13, 39, added));
      }
      const text = extra ? tr("多三把", "Three more locks") : tr("锁跟人一样多", "As many locks as we have");
      say(c, text, x, 321, { size: 30, weight: 650, alpha: extra ? 1 : ease(t, p.ours) });
      const show = ease(t, extra ? p.drop : p.risk, .46);
      const risk = risks[n - 4];
      const ink = extra ? dark : red;
      faded(c, show, () => {
        const bar = new Path2D(); bar.rect(x - 172, 361, 344, 24);
        fill(c, bar, C.line);
        c.fillStyle = extra ? C.energy : C.selfish;
        c.fillRect(x - 172, 361, 344 * risk, 24);
        for (let j = 1; j < 5; j++) line(c, `M${x - 172 + j * 68.8} 361v24`, C.paper, 2);
        line(c, bar, C.inkSoft, 1.6);
        say(c, extra ? tr("约五分之一", "About 1 in 5") : tr("几乎 100%", "Almost 100%"),
          x, 433, { size: 46, weight: 710, color: ink });
      });
    });
  }
}

function scaleElephant(c: Pen) {
  // Pale silhouette, like a scale drawing in the margin, out of the water.
  c.drawImage(cached("size reference", () => plate(256, 162, q => {
    animal(q, false, 128, 80, 208);
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = wash(C.paper, .68); q.fillRect(0, 0, 256, 162);
  })), 101, 302, 256, 162);
  line(c, "M98 460H352", wash(C.water, .89), 1.7);
}

function bow(c: Pen, t: number, p: Plan) {
  const wide = ease(t, p.start, p.compare - p.start + 1.13);
  const lift = ease(t, p.model, 2.08);
  const { leave } = p;
  const leaveModel = ease(t, leave, 1.42), chart = lift * (1 - leaveModel);
  const sink = ease(t, leave, p.field - leave + .39);
  const pass = clamp((t - p.start) / (p.field - p.start));
  if (chart < 1) arctic(c, t, pass, .8 * sink);
  faded(c, chart, () => c.drawImage(ground(), 0, 0, 960, 540));
  const width = lerp(lerp(1260, 828, wide), 411, chart) - 147 * sink;
  const x = lerp(lerp(192, 460, wide) + 44 * pass, 477 + 9 * Math.sin(t * .4), chart) + 170 * sink;
  const y = lerp(lerp(261, 227, wide), 145, chart) + 4 * Math.sin(t * .85) + 127 * sink;
  bowhead(c, t, x, y, width, .018 * Math.sin(t * 1.24) + .2 * sink);
  faded(c, .72 * ease(t, p.deep, p.field - p.deep), () => c.drawImage(ground("night"), 0, 0, 960, 540));
  const visible = 1 - ease(t, Math.max(p.model + .14, p.age + 2.12), .65);
  faded(c, visible * ease(t, p.compare), () => scaleElephant(c));
  const name = { color: C.paper, weight: 610, halo: false, align: "left" } as const;
  say(c, tr("弓头鲸", "Bowhead whale"), 606, 378,
    { ...name, size: 29, alpha: visible * ease(t, p.whale) });
  say(c, tr("200 岁", "200 years"), 604, 436,
    { ...name, size: 53, weight: 720, alpha: visible * ease(t, p.age, .52) });
  faded(c, ease(lift, .56, .44) * (1 - ease(t, leave, .71)), () => model(c, t, p));
}

// A narrow painted strip follows the locks out of the grass and into the sea.
function habitats(c: Pen) {
  const r = brushRandom(216);
  const land = new Path2D("M-5 282Q141 306 240 287Q267 286 284 268Q294 249 348 245Q502 257 604 220L611 225L615 214Q758 214 966 183V402H-5Z");
  c.save(); c.clip(land);
  for (let j = 0; j < 3; j++) {
    const tint = [C.ok, C.energy, C.reporterA][j];
    for (let i = 0; i < 6; i++)
      bloom(c, j * 320 + i * 63, 310 - j * 59, 109, 30 + 23 * r(), tint, .31, i + j * 26 + 1);
  }
  for (let i = 0; i < 127; i++) {
    const x = r() * 945, y = 318 - x * .145 + r() * 37;
    if (x > 611) line(c, `M${x} ${y}h${15 + 39 * r()}`, wash(C.paper, .64), .65 + r() * 2.5);
    else line(c, `M${x} ${y}l${4 + 9 * r()} ${-r() * 9}`, wash(C.ink, .19), .6 + r());
  }
  bloom(c, 168, 301, 102, 8, C.ink, .35, 61);
  bloom(c, 438, 250, 115, 11, C.ink, .33, 79);
  grain(c, land, .13); c.restore();
  for (let i = 0; i < 91; i++) {
    const x = i % 2 ? 268 + 42 * r() : 66 * r(), y = 289 - 26 * (x / 303) ** 3;
    line(c, `M${x} ${y + 9}q1 -20 ${r() * 31 - 16} ${-23 - r() * 35}`, wash(C.ok, .65), 1.8);
  }
}

function path(c: Pen, t: number, p: Plan, start: number) {
  const reveal = clamp((t - start) / Math.max(1.8, p.end - start - 1.07));
  c.drawImage(ground(), 0, 0, 960, 540);
  c.drawImage(cached("habitats", () => plate(960, 400, habitats)), 0, 0, 960, 400);
  c.save(); c.translate(182, 265); c.scale(-1, 1); mouse(c, t, 0, 0, .55, 0); c.restore();
  animal(c, false, 439, 172, 254);
  const sea = new Path2D("M592 134Q652 114 698 122T787 119T877 111L966 100V259Q824 229 617 226L607 197L612 174Z");
  fill(c, sea, wash(C.water, .85));
  c.save(); c.clip(sea);
  bloom(c, 800, 192, 231, 97, C.membrane, .46, 63);
  grain(c, sea, .41);
  c.restore();
  bowhead(c, t, 778 + 4 * Math.sin(t), 161, 307, -.085);
  for (let i = 0; i < 24; i++) {
    const x = 615 + (i * 83) % 308 + 5 * Math.sin(t + i);
    const y = 175 + i * 31 % 47;
    line(c, `M${x} ${y}q21 -3 39 0`, wash(C.paper, .56), 1.8);
  }
  // Examples of protection in the toy model, not measured lock counts.
  for (const [j, x] of [166, 439, 756].entries()) {
    const n = 3 + 2 * j;
    faded(c, ease(reveal, .17 + j * .25, .24), () => {
      for (let i = 0; i < n; i++) lock(c, x + 42 * (i - (n - 1) / 2), 367 - j * 51, 32, false);
    });
  }
  const d = "M86 423Q461 420 877 335";
  drawn(c, d, 815, reveal, C.inkSoft, 3);
  faded(c, ease(reveal, .9, .1), () => line(c, "M854 325L877 335L860 353", C.inkSoft, 3));
  say(c, tr("简化模型 · 寿命", "Simplified model · Lifespan"), 480, 447, { size: 30, weight: 600 });
}

function price(c: Pen, t: number, p: Plan) {
  const market = ease(t, p.price, .79) * (1 - ease(t, p.wild, .68));
  const flight = clamp((t - p.wild - .23) / (p.high - p.wild + .29));
  const weigh = ease(t, p.high, 1.43);
  if (market < 1 && weigh < 1) meadow(c, t, flight);
  faded(c, Math.max(market, weigh), () => c.drawImage(ground(), 0, 0, 960, 540));
  if (t < p.wild + .7) {
    const damaged = ease(t, p.hurt, .59);
    const loss = through(t, [p.die, 0], [p.loss, .48], [p.pay - .31, 1]);
    const paid = ease(t, p.pay, clamp(p.wild - p.pay - 1.06, .89, 1.35));
    const tilt = -31 * loss + 62 * paid;
    const place = ease(t, p.price, .53);
    const scales = ease(market, .33, .67);
    faded(c, (1 - scales) * ease(t, p.lock) * (1 - ease(t, p.price + .5)), () => {
      lock(c, lerp(219, 241, place), lerp(117 + 2 * Math.sin(t), 188, place), lerp(104, 118, place));
    });
    faded(c, scales, () => shop(c, t, tilt, 118, { tagOn: ease(t, p.price + .39), hurt: damaged, loss, paid }));
  }
  const elephant = ease(t, p.so, .72);
  const under = tr("不到 1 年", "Under 1 year");
  say(c, under, 253, 114, { size: 38, weight: 690, color: C.paper, halo: false,
    alpha: ease(t, p.year) * (1 - ease(t, p.high + .12, .49)) });
  faded(c, weigh, () => {
    const tooMuch = through(t, [p.high, 0], [p.late, .23], [p.bad + .2, 1]);
    const tilt = lerp(43 * tooMuch, -46, elephant);
    c.save(); c.translate(280, 73); c.scale(.69, .69);
    shop(c, t, tilt, lerp(106, 218, elephant), { elephant });
    c.restore();
    faded(c, 1 - elephant, () => {
      c.save(); c.translate(173, 278); c.scale(-1, 1); mouse(c, t, 0, 0, .6, 0); c.restore();
      say(c, under, 156, 373, { size: 30, weight: 680, alpha: ease(t, p.high + .76, .55) });
    });
    faded(c, elephant, () => animal(c, false, 161, 234, 276));
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const start = Math.max(p.span, p.so + 2.15);
  const night = ease(t, p.field, .8), trail = ease(t, start, .7);
  if (night < 1) bow(c, t, p);
  if (trail < 1) faded(c, night, () => price(c, t, p));
  faded(c, trail, () => path(c, t, p, start));
}
