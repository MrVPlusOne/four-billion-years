// One light keeps waking after all the others have gone out.
import "./questions.css";
import "./laststar.css";
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, mix, say, wash } from "../kit";
import { measure, sky, sunlight, thought, valley } from "./laststar-art";
import { forever, tear } from "./laststar-paper";

function plan(m: Moments) {
  const d = (zh: string, en: string) => m("dyson", zh, en);
  const p = (zh: string, en: string) => m("pencil", zh, en);
  return {
    out: d("等星星都灭了", "when the stars"), cold: d("到处都冷下来", "everything has grown cold"),
    once: d("想一次", "thinking be cheap"), year: d("一九七九年", "nineteen seventy-nine"),
    dyson: d("戴森", "Freeman Dyson"), suppose: d("假如宇宙", "Suppose the universe"),
    think: d("那就想一会儿", "Then think"), sleep: d("睡一大觉", "sleep for a long time"),
    longer: d("越睡越久", "make each sleep"), ask: d("得备多少能量", "How much energy"),
    sun: p("太阳几个小时", "the sun gives off"), hours: p("几个小时发出的光", "a few hours"),
    colder: p("周围越冷", "The colder it gets"), cheaper: p("想一次，花的", "the cheaper each thought"),
    sheet: p("就像一张纸", "It's like tearing"), half: p("撕掉一半", "paper in half"),
    again: p("再撕掉剩下", "then tearing"), more: p("怎么撕", "However often"),
    but: p("可是", "But about"),
    expand: p("宇宙在越来越快", "the universe is growing"),
    fixed: p("永远不变", "never changes"), cool: p("那它冷到", "then it will cool"),
    floor: p("就不会再往下冷了", "and no further"), price: p("想一次的价钱", "thinking won't"),
    stays: p("也就不会再往下降", "get any cheaper"), page: p("永远这两个字", "maybe write the word"),
    write: p("永远这两个字", "write the word"), next: m("lastsinger"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  c.canvas.classList.add("duet-question", "dyson-question");
  const p = plan(m);
  const paper = ease(t, p.sheet, .67), space = ease(t, p.but, .89);
  if (paper < 1) night(c, t, p);
  faded(c, paper, () => c.drawImage(ground("night"), 0, 0, W, H));
  faded(c, paper * (1 - space), () => {
    tear(c, t, [p.half, p.again, p.more]);
  });
  if (space <= 0) return;
  const last = ease(t, p.page, .57);
  if (last < 1) cosmos(c, t, p, space * (1 - last));
  const start = Math.max(p.page + .41, p.write);
  const end = Math.min(start + 2.04, p.next - 1.55);
  faded(c, last, () => forever(c, clamp((t - start) / Math.max(.62, end - start))));
}

function night(c: Pen, t: number, p: Plan) {
  const dark = clamp((t - p.out) / (p.once - p.out));
  // The stage moves the whole frame 212 units left at the question.
  const push = ease(t, p.cold, 3.8), room = ease(t, p.ask - 2.27, 2.14);
  const jar = ease(t, p.ask, .73), light = ease(t, p.sun, .66);
  // Fixed-length thoughts, with more and more darkness between them.
  const interval = p.sun - p.longer;
  const span = Math.max(1.6, p.ask - p.longer - 1.02);
  const wake = [p.longer, p.longer + span * .32, p.longer + span, p.ask + 3, p.ask + 9];
  const awake = Math.max(
    during(t, p.once, p.year + .21, .61),
    during(t, p.think, p.sleep + .47, .48),
    ...wake.map(at => during(t, at, at + Math.min(1.18, .11 * interval), .46)),
    .92 * during(t, p.colder, p.cheaper + .09, .42),
    .59 * during(t, p.cheaper + .19, p.sheet, .44),
  );
  const zoom = 1 + .52 * push;
  camera(c, 480 - 58 * push + 111 * room, 270 + 21 * push - 47 * room, zoom, () => {
    sky(c, t, dark, ease(t, p.cold, p.once - p.cold + .89));
    valley(c, t);
    c.fillStyle = wash("#071324", .71 * dark);
    c.fillRect(-250, -150, 1550, 940);
    faded(c, ease(t, p.once), () => thought(c, t, awake));
  });
  // Each short pulse leaves its lamp on the time line. The gaps grow.
  faded(c, during(t, p.think, p.ask + .36, .46), () => {
    const marks = [94, 207, 420, 815];
    const starts = [p.think, ...wake];
    line(c, "M74 164H878", wash(C.water, .62), 3);
    for (const [i, x] of marks.entries()) {
      const on = ease(t, starts[i], .37);
      faded(c, on, () => {
        c.translate(x, 122);
        dot(c, 0, 42, 6, C.energy);
        c.scale(.86, .86); c.translate(-422, -315);
        thought(c, t, .62 + .38 * during(t, starts[i], starts[i] + .94, .36));
      });
    }
  });
  const credit = 1 - ease(t, p.think - .74, .64);
  say(c, "1979", 480, 79, { size: 62, weight: 670, color: C.paper, halo: false, alpha: credit * ease(t, p.year) });
  say(c, tr("弗里曼·戴森", "Freeman Dyson"), 480, 156, {
    size: 46, weight: 620, color: C.water, halo: false, alpha: credit * ease(t, p.dyson),
  });
  const pour = 1 - ease(t, p.colder - .51, .55);
  const level = ease(t, p.sun, 1.2) * (.84 - .4 * ease(t, p.colder, p.sheet - p.colder + .28));
  faded(c, jar, () => measure(c, t, level, light * pour));
  faded(c, light, () => {
    sunlight(c, t, pour);
    const type = { color: C.paper, weight: 650, size: 32, halo: false, alpha: ease(t, p.hours, .42) };
    say(c, tr("太阳几个小时", "All the light the sun"), 245, 53, type);
    say(c, tr("发出的全部光", "gives off in a few hours"), 245, 94, type);
  });
}

// In the plane of a disc the arms are logarithmic spirals, with a
// narrow dust lane, clouds of young stars, and an older yellow centre.
function spiral(arms: number) {
  return cached("arms-" + arms, () => plate(360, 360, c => {
    c.translate(180, 180);
    const rand = brushRandom(632 + arms);
    const frost = mix(C.reporterA, C.water, .71), gold = mix(C.energy, C.paper, .68);
    for (let i = 0; i < 8200; i++) {
      const d = rand(), a = (i % arms) * 2 * Math.PI / arms + (arms === 2 ? 3.7 : -2.9) * Math.log(.14 + d);
      const theta = a + (rand() + rand() - 1) * (i % 5 ? .55 : 1.8);
      const x = 152 * d * Math.cos(theta), y = 152 * d * Math.sin(theta);
      const hue = d < .23 ? gold : i % 6 ? frost : C.paper, alpha = clamp((1 - d) * 3);
      if (i < 290) {
        const r = 5 + rand() * 18;
        bloom(c, x, y, r, r, i < 108 ? C.membrane : theta < a ? C.ink : hue, .31 * alpha, 72 + i);
      } else dot(c, x, y, .34 + 1.49 * rand() ** 6, wash(hue, (.25 + .72 * rand()) * alpha));
    }
    for (let i = 0; i < 10; i++) {
      const r = 38 * .76 ** i;
      bloom(c, 0, 0, r, r, i < 3 ? C.energy : i < 6 ? gold : C.card, .53, 37 + i);
    }
    grain(c, oval(0, 0, 154), .24);
  }));
}

// Keep individual galaxies bound. Only the distances between them grow.
function expansion(c: Pen, t: number, p: Plan) {
  const elapsed = Math.max(0, t - p.expand);
  const age = elapsed / Math.max(p.fixed - p.expand, 2);
  const scale = 1 + .36 * age + 1.45 * age ** 2;
  const rand = brushRandom(366);
  for (let i = 0; i < 750; i++) {
    const x = 386 + (rand() - .5) * W * 1.22 * scale, y = 265 + (rand() - .5) * H * 1.22 * scale;
    const r = 1 + rand() ** 3 * 4, angle = 6 * rand(), alpha = .11 + .49 * rand();
    if (x < -5 || x > W + 5 || y < -5 || y > H + 5) continue;
    fill(c, oval(x, y, r, 1.2, angle), wash(C.water, alpha));
  }
  const group = [[715, 24, 121, .63, .18], [885, 368, 91, -.58, .67], [226, 419, 139, .95, .55],
    [60, 114, 154, .54, .37], [355, 51, 119, .43, .97], [565, 448, 219, .37, .36],
    [128, 286, 218, -.82, .82], [711, 189, 380, .34, .63], [386, 265, 518, -.51, .55]];
  group.forEach(([x, y, size, angle, tilt], i) => {
    c.save();
    c.translate(386 + (x - 386) * scale, 265 + (y - 265) * scale);
    c.rotate(angle);
    c.scale(1, tilt);
    c.rotate(i * 4.24 + elapsed * .025);
    c.drawImage(spiral(i % 2 ? 3 : 2), -size / 2, -size / 2, size, size);
    c.restore();
  });
}

function cosmos(c: Pen, t: number, p: Plan, visibility: number) {
  const settle = ease(t, p.floor, .5), cost = ease(t, p.price, .43);
  const y = 304 - 216 * (1 - clamp((t - p.cool) / (p.floor - p.cool + .54))) ** 2;
  faded(c, visibility * (1 - .59 * settle), () => expansion(c, t, p));
  faded(c, visibility * ease(t, p.fixed, .76), () => {
    c.save(); c.translate(67, 0);
    thermometer(c, y, settle);
    c.restore();
    faded(c, settle, () => {
      line(c, `M138 ${y}H740`, C.energy, 4.3);
      say(c, tr("不再往下", "No colder than this"), 500, 352, { size: 32, weight: 640, halo: false, color: C.paper });
    });
    faded(c, cost, () => {
      say(c, tr("想一次的价钱", "Cost of one thought"), 325, 123, { size: 35, color: C.paper, weight: 640, halo: false });
      for (let i = 0; i < 3; i++) faded(c, ease(t, p.price + i * .49, .47), () => {
        const x = 183 + 148 * i;
        c.translate(x - 422, y - 362);
        thought(c, t, 1);
      });
    });
  });
}

function thermometer(c: Pen, y: number, settled: number) {
  const stem = new Path2D("M640 361V68A32 32 0 0 1 704 68V361A58 58 0 1 1 640 361Z");
  fill(c, stem, C.water);
  c.save();
  c.clip(stem);
  bloom(c, 704, 227, 16, 248, C.machine, .43, 19);
  bloom(c, 682, 428, 77, 62, C.membrane, .34, 17);
  c.restore();
  line(c, stem, C.ink, 3.2);
  line(c, "M648 357V68Q648 44 672 44", C.card, 5);
  line(c, "M672 71V404", mix(C.machine, C.water, .47), 25);
  line(c, `M672 ${y+9}V404`, C.proton, 19);
  dot(c, 672, 410, 43, C.proton);
  c.save();
  c.clip(oval(672, 410, 43));
  bloom(c, 693, 432, 54, 41, C.selfish, .58, 122);
  bloom(c, 645, 392, 32, 33, C.energy, .45, 13);
  c.restore();
  line(c, "M649 385Q631 404 645 428", wash(C.paper, .73), 3.6);
  for (let i = 0; i <= 24; i++) {
    line(c, `M691 ${352 - 12 * i}h${i % 4 ? 8 : 20}`, C.ink, i % 4 ? 1.5 : 2.8);
  }
  line(c, "M672 352H704", C.ink, 2.5);
  bloom(c, 780, 353, 62, 28, C.ink, .46, 9);
  line(c, "M705 352H742", C.paper, 2.5);
  say(c, "0 K", 754, 352, { size: 30, weight: 650, align: "left", color: C.paper, halo: false });
  faded(c, settled, () => {
    line(c, `M686 ${y}H741`, C.energy, 3.7);

  });
}
