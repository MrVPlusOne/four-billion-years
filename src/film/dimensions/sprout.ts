// Follow one call out and the blood back. Then revisit the instant before
// the connection. The blind branch stays still until blood has a way out.
import { lang, tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, ground, lerp, ring, say, through, wash } from "../kit";
import { oxygen } from "../membrane";
import { MUSCLE, person } from "../soup/oxygen-art";
import { branch, bridge, driftingBlood, gold, receive, river, tissue, vessel } from "./sprout-art";
import { circulation, network } from "./sprout-bed";
import { tumour } from "./sprout-tumour";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("sprout", zh, en);
  const b = (zh: string, en: string) => m("deadend", zh, en);
  return {
    start: m("sprout"), plan: a("没有图纸", "Nobody"),
    cell: a("哪里的细胞", "When a cell"), low: a("憋得慌", "short of oxygen"),
    call: a("就喊一声", "it calls out"), send: a("放出一种信号", "It sends off a signal"),
    catch: a("收到了", "picks it up"), grow: a("就朝它长出", "and grows"),
    meet: a("新芽跟别的血管", "The shoot joins"), flow: a("血流过来", "blood flows through"),
    breathe: a("它就不憋了", "the cell can breathe"),
    again: m("deadend"), look: b("你看", "Look."),
    still: b("里面却", "not one red cell"), blind: b("前面是条死路", "It's a dead end"),
    go: b("得等它再往前", "The sprout has to go on"),
    join: b("跟另一根血管接上", "it meets another vessel"), pressure: b("两头的压力", "the pressure"),
    high: b("一头高", "high at one"), lowEnd: b("一头低", "low at the other"),
    run: b("血才会流起来", "or nothing will flow"),
    many: b("所以", "So a lot"), search: b("一根一根地去试", "feel their way around"),
    connect: b("接通了", "The ones that connect"), stay: b("留下", "stay."),
    shrink: b("自己缩回去了", "the others shrink back"),
    cancer: m("tumour"),
  };
}
type Plan = ReturnType<typeof plan>;

function breath(c: Pen, t: number, on: number, off: number) {
  for (let i = 0; i < 18; i++) {
    const age = t - on - .32 * i;
    if (age < 0 || age >= 1.24 || t - age > off) continue;
    const u = age / 1.24;
    const x = 480 + 35 * (i * 3 % 5 - 2) + 12 * Math.sin(6 * u + i);
    const y = bridge((x - 127) / 706)[1] - 13 - 112 * u;
    faded(c, during(age, 0, 1.24, .2), () => oxygen(c, x, y, 8.4, { angle: t + i }));
  }
}

function pressures(c: Pen, t: number, p: Plan) {
  const inset = lang() === "en" ? 320 : 280;
  for (const right of [false, true]) {
    const x = right ? 960 - inset : inset;
    const name = right ? tr("低压", "Low pressure") : tr("高压", "High pressure");
    faded(c, during(t, p.pressure, p.many + .16, .38), () => {
      line(c, `M${x} 405v-14L${right ? "741 361" : "219 375"}`, wash(C.paper, .9), 1.9);
      say(c, name, x, 432, { size: 27, weight: 660, color: C.paper, halo: false, alpha: ease(t, right ? p.lowEnd : p.high, .38) });
    });
  }
}

function single(c: Pen, t: number, p: Plan, replay: boolean) {
  const model = circulation();
  const flow = replay ? p.run : p.flow;
  const feed = replay ? flow + .61 : p.breathe;
  const light = 1 - during(t, p.low, feed + .7, .7);
  const join = replay ? p.join : p.meet;
  const reach = replay ? .5 + .5 * ease(t, p.go, join + .88 - p.go)
    : through(t, [p.grow, 0], [p.meet, .5], [p.flow - .08, 1]);
  const pressure = replay ? ease(t, p.high, p.lowEnd + .47 - p.high) : 0;
  // Pause both parent streams too when we equalise the pressures.
  const stop = replay ? join + .88 : flow;
  const clock = Math.min(t, stop) + Math.max(0, t - flow);
  const speed = t >= flow ? model.joined : reach < 1 ? model.blind : model.level;
  const running = speed > 0 ? Math.max(0, t - flow) : 0;
  // The initial rush settles smoothly into the slower capillary stream.
  const pulse = clamp(running / 3);
  const distance = running * 1.02 + 2.4 * pulse * (2 - pulse);
  const close = replay ? during(t, p.look - 1.53, p.go + .58, 1.92) : during(t, p.plan - .84, p.catch, 2.3);
  const zoom = 1 + (replay ? .29 : .46) * close;
  const search = replay ? 60 * ease(t, p.look, p.still - p.look) : 0;
  camera(c, 480 - (replay ? 53 + search : 0) * close, 270 + (replay ? 11 : -48) * close, zoom, () => {
    tissue(c);
    for (const right of [false, true]) vessel(c, right, pressure);
    animalCell(c, 480, 191, 289, { t: .8 * t, alpha: .5 + .5 * light });
    if (!replay) {
      receive(c, t, p.call, p.catch + .09, p.grow, 339, 225);
      say(c, tr("信号", "Signal"), 288, 142, {
        color: gold, weight: 630, size: 21, halo: false, alpha: during(t, p.send, p.grow + .18),
      });
    }
    if (replay && reach < .94) {
      // Leave the future path in the same place as the earlier connection.
      faded(c, 1 - ease(reach, .81, .13), () => {
        c.setLineDash([2, 9]);
        c.lineCap = "round";
        for (const side of [-1, 1]) {
          const trace = new Path2D();
          for (let u = reach; u <= .94; u += .005) {
            const [x, y] = bridge(u);
            trace.lineTo(x, y + side * 34);
          }
          line(c, trace, wash(C.paper, .53), 2.8);
        }
      });
    }
    branch(c, t, bridge, reach, true, pressure);
    for (const right of [false, true]) river(c, clock, right, true);
    // The first three enter behind the growing tip and come to rest.
    const entry = replay ? 2.95 : t < p.grow ? (t - p.grow) * 82 / 88.25 : 2.95 * Math.min(1, 2 * reach);
    driftingBlood(c, entry + distance);
    if (replay) {
      faded(c, during(t, p.blind, p.go + .14), () => {
        line(c, "M505 377L543 410H565", C.paper, 1.65);
        say(c, tr("死路", "Dead end"), 573, 411, {
          align: "left", color: C.paper, weight: 650, size: 27, halo: false,
        });
      });
      pressures(c, t, p);
    } else {
      say(c, tr("缺氧", "Low oxygen"), 480, 343, {
        size: 21, color: C.paper, weight: 630, halo: false, alpha: during(t, p.low, p.send + .6),
      });
    }
    if (speed) breath(c, t, feed - .29, replay ? p.many : p.again);
  });
}

function field(c: Pen, t: number, p: Plan) {
  const expand = ease(t, p.many + .12, 2.21);
  const part = (from: number, to: number) => clamp((t - from) / (to - from));
  const growth = 2 * part(p.many + .62, p.search) + 2 * part(p.search, p.connect)
    + 7 * Math.max(0, (t - p.connect) / (p.stay + .41 - p.connect));
  const retreat = part(p.shrink, Math.min(p.shrink + 1.4, p.cancer - .43));
  camera(c, 480, 254, 1.03 + 1.37 * (1 - expand), () => network(c, t, growth, retreat));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const zoom = ease(t, p.start + 1.36, p.cell - p.start - 1.36);
  const detail = ease(t, p.plan, Math.min(.92, p.cell - p.plan));
  const replay = ease(t, p.again + .18, .82);
  const wide = ease(t, p.many + .38, .85);
  const end = ease(t, p.cancer, 1.15);
  if (detail < 1) {
    c.drawImage(ground(), 0, 0, 960, 540);
    camera(c, lerp(306, MUSCLE[0], zoom), lerp(272, MUSCLE[1], zoom), .94 * 9 ** zoom, () => {
      // The original plate finishes at the left forearm. Reflect the
      // complete arm beyond the shoulder so both hands stay in view.
      for (const mirror of [false, true]) {
        c.save();
        c.beginPath();
        c.rect(mirror ? -200 : 155, -10, mirror ? 355 : 800, 580); c.clip();
        if (mirror) { c.translate(600, 0); c.scale(-1, 1); }
        person(c, 1, t * 1.07);
        c.restore();
      }
      ring(c, ...MUSCLE, 15, 15, ease(t, p.start + .9), C.ink);
    });
  }
  if (wide < 1 && detail > 0) {
    if (replay < 1) faded(c, detail, () => single(c, t, p, false));
    faded(c, replay, () => single(c, t, p, true));
    say(c, tr("接通前", "Before connection"), 307 + 39 * ease(t, p.look, p.still - p.look), 54, {
      color: C.paper, halo: false, size: 24, weight: 600, alpha: during(t, p.again + .43, p.go, .56),
    });
  }
  if (end < 1) faded(c, wide, () => field(c, t, p));
  faded(c, end, () => tumour(c, t, m));
}
