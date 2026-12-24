// The same reaction, timed hot enough to see. Only the short stretch at
// the hot end of the line comes from the bath.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { testTube } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { paint as pocket } from "./pocket";
import { enzyme, molecule, products } from "./pocket-reaction";

const glass = mix(C.membrane, C.ink, .63);
const bronze = mix(C.oil, C.ink, .54);
const red = mix(C.selfish, C.ink, .15);
const blue = mix(C.membrane, C.ink, .2);

function bath() {
  return plate(W, H, p => {
    const bench = new Path2D("M0 435H960V540H0Z");
    fill(p, bench, mix(C.paper, C.oil, .17));
    bloom(p, 174, 468, 153, 22, bronze, .44, 118);
    const rng = brushRandom(16);
    for (let i = 0; i < 185; i++) {
      const x = 1020 * rng() - 44, y = 437 + 118 * rng();
      line(p, `M${x} ${y}q54 -5 ${97 * rng()} 1`, wash(bronze, .17), .8);
    }
    grain(p, bench, .34);
    line(p, "M0 435H960", bronze, 1.7);

    // A hotplate seen just above its rim.
    const base = new Path2D("M50 427L35 472Q202 496 382 472L365 427Z");
    fill(p, base, mix(C.machine, C.paper, .31));
    p.save();
    p.clip(base);
    bloom(p, 343, 475, 142, 43, C.ink, .52, 13);
    grain(p, base, .54);
    p.restore();
    line(p, base, glass, 2);
    fill(p, oval(207, 427, 158, 15), C.machine);
    line(p, oval(207, 427, 158, 15), glass, 2);
    line(p, "M56 463Q128 471 179 468", glass, 5);
    line(p, "M58 461Q128 469 179 466", C.paper, 1.5);

    const jar = new Path2D("M54 183L61 406Q61 432 209 432T356 406L363 183");
    fill(p, jar, wash(C.water, .7));
    line(p, jar, glass, 2.6);
    const rim = oval(208, 183, 160, 20);
    fill(p, rim, wash(C.paper, .51));
    line(p, rim, glass, 2);
    line(p, oval(208, 183, 155, 16), wash(glass, .61), 1);
    const oil = new Path2D("M61 232L68 405Q68 423 209 424T349 405L356 232Z");
    fill(p, oil, mix(C.paper, C.oil, .46));
    p.save();
    p.clip(oil);
    bloom(p, 276, 401, 114, 92, bronze, .39, 16);
    bloom(p, 66, 315, 104, 109, C.oil, .61, 14);
    bloom(p, 285, 342, 72, 137, C.oil, .42, 145);
    line(p, oil, wash(bronze, .41), 3);
    grain(p, oil, .55);
    p.restore();
    const surface = oval(208, 232, 147, 16);
    fill(p, surface, mix(C.oil, C.paper, .76));
    line(p, surface, bronze, 1.5);
    const cuts = new Path2D();
    for (let i = 0; i < 45; i++) {
      const y = 211 + i * 4.5;
      cuts.moveTo(342 + 6 * Math.sin(i / 7), y);
      cuts.lineTo(365, y - 9);
    }
    hatch(p, jar, cuts, wash(glass, .42));
    line(p, "M66 196L73 394Q73 408 85 410", wash(C.card, .91), 7);
    line(p, "M82 301L84 376M338 285L335 384", wash(C.card, .84), 2);
  });
}

function thermometer(c: Pen, k: number) {
  const glassware = new Path2D("M110 61A17 17 0 0 1 144 61V333A26 26 0 1 1 110 333Z");
  fill(c, glassware, mix(C.water, C.paper, .6));
  line(c, glassware, glass, 2.5);
  line(c, "M127 356V68", mix(C.machine, C.paper, .61), 10);
  line(c, `M127 356V${207 - 123 * k}`, C.selfish, 10);
  dot(c, 127, 353, 19, C.selfish);
  for (let i = 0; i < 27; i++) {
    const y = 72 + 9 * i;
    line(c, `M145 ${y}h${i % 5 ? 8 : 17}`, glass, i % 5 ? 1.2 : 2.7);
  }
}

function apparatus(c: Pen, t: number, heat: number, times: number[]) {
  c.drawImage(cached("hot oil", bath), 0, 0, W, H);
  thermometer(c, heat);
  c.save();
  c.beginPath();
  c.rect(188, 126, 140, 300);
  c.clip();
  testTube(c, 253, 246, 333, { level: .67, t });
  c.restore();
  // The glass is drawn out and fused shut above the water.
  const seal = "M211.4 126Q211 104 231 95Q248 89 246 55Q246 48 253 45Q260 48 260 55Q258 89 275 95Q295 104 294.6 126";
  fill(c, seal, wash(C.water, .68));
  line(c, seal, glass, 2.6);
  line(c, "M226 132Q224 113 242 102Q252 95 252 63", C.card, 5);
  for (const [i, when] of times.entries()) {
    const phase = t * 2.9 + i * 4;
    const split = ease(t, when + .17, .36);
    molecule(c, 256 + 5 * Math.cos(phase), 229 + 29 * i + 3 * Math.sin(phase),
      .27 - .055 * split, .36 * Math.sin(phase), split, split);
  }
  line(c, "M48 183A160 20 0 0 0 368 183", glass, 2.6);
  line(c, "M61 232A147 16 0 0 0 355 232", bronze, 1.5);
  line(c, "M60 399Q72 431 209 431T356 399", wash(glass, .44), 1.4);
  dot(c, 309, 462, 16, C.ink);
  dot(c, 309, 462, 13, C.machine);
  line(c, `M309 462l${lerp(-7, 9, heat)} -9`, C.paper, 3);
  dot(c, 268, 462, 6, C.selfish);
}

const sites = [
  [593, 165], [564, 272], [755, 373], [744, 195], [589, 373], [764, 283],
];

// Magnified water, not the oil around the sealed tube. Once a group has
// come free, follow the ring and gas on separate paths.
function sample(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("measured", zh, en);
  const put = at("他们把这种小分子", "They put the molecule");
  const hot = at("放进很烫的水里", "in very hot water");
  const hotter = at("越烫", "The hotter it is");
  const fast = at("掉得越快", "the faster it falls apart");
  const record = at("在好几个温度下", "They measured the speed");
  const heat = ease(t, hotter, fast - hotter + .17);
  const seen = ease(t, put, hot - put + .18);
  c.drawImage(ground(), 0, 0, W, H);
  const times = [hot, ...[0, .21, .47, .61, .83].map(k => lerp(fast - .16, record - .4, k))];
  apparatus(c, t, heat, times);
  const focus = oval(253, 294, 32);
  const lens = oval(669, 261, 218);
  line(c, "M268 266L564 70M272 320L588 463", glass, 1.6);
  line(c, focus, C.paper, 6);
  line(c, focus, glass, 2.4);
  c.save();
  c.clip(lens);
  c.drawImage(ground("water"), 0, 0, W, H);
  for (const [i, [px, py]] of sites.entries()) {
    const age = t - times[i];
    const angle = .19 * Math.sin(2.6 * t + 5 * i) - .22;
    const x = lerp(682, px, seen) + 5 * Math.sin(2 * t + 43 * i);
    const y = lerp(256, py, seen) + 7 * Math.cos(t * 2.6 + i * 3.2) + 3 * heat * Math.sin(9 * t + i);
    const scale = i ? .9 : lerp(2.46, 1.02, seen);
    const split = ease(age, .17, .36);
    faded(c, i ? ease(seen, .64, .36) : 1, () => {
      if (split < 1) {
        molecule(c, x, y, scale, angle * (1 - split), ease(age, -.07, .24), split);
      } else {
        const drift = ease(age, .53, 1.08);
        products(c, x - (39 + 7 * drift) * scale, y - 14 * scale + 22 * drift,
          x + (71 + 9 * drift) * scale, y - 37 * scale - 8 * drift, scale, .13 + .41 * drift);
      }
    });
  }
  c.restore();
  line(c, lens, C.paper, 10);
  line(c, lens, glass, 2.7);
  say(c, "CO₂", 638, 77, { size: 27, weight: 700, alpha: during(t, hot + .33, fast + .23) });
}

// Qualitative Arrhenius plot. To the right temperature falls (1/T rises),
// down the page the log of the waiting time increases. Illustrative points,
// not the authors' individual readings. Both half-lives are the published estimates.
const hotX = [181, 221, 263, 307], roomX = 796;
const yAt = (x: number, slope: number) => 106 + (x - 240) * lerp(.447, .313, slope);

function plot(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("measured", zh, en);
  const measure = at("在好几个温度下", "They measured the speed");
  const connect = at("连成一条线", "drew a line");
  const follow = at("再顺着这条线", "and followed that line");
  const room = at("室温", "room temperature");
  const off = at("开头差一点点", "a little off");
  const diff = at("结果就差很多", "a big difference");
  const again = at("后来重新测", "Later on");
  const precise = at("分得更清楚了", "more precisely");
  const change = at("数字也就变了", "the number changed");
  const angle = through(t, [off, 0], [diff, .84], [again, 0], [precise, 0], [change, 1]);
  const track = ease(t, connect, follow - connect);
  // Start close on the observations. Pull back around the first point before
  // running the pen across the newly visible distance to room temperature.
  const open = Math.min(1.55, .65 * (room - follow));
  const zoom = lerp(4.65, 1, ease(t, follow - .28, open));
  const extend = follow + .46 * open;
  const extension = ease(t, extend, room - extend + .21);
  const px = (x: number) => 181 + (x - 181) * zoom;
  const py = (y: number) => yAt(181, 0) + (y - yAt(181, 0)) * zoom;
  const end = lerp(px(hotX[3]), roomX, extension);
  const ink = mix(red, blue, ease(t, again, precise - again));

  c.drawImage(ground(), 0, 0, W, H);
  c.drawImage(cached("ochre", () => plate(W, H, p => {
    bloom(p, 194, 104, 144, 102, C.oil, .13, 7);
    bloom(p, 531, 527, 482, 98, C.machine, .11, 16);
  })), 0, 0, W, H);
  line(c, "M137 55V414H876M126 387L137 405L148 387M856 404L876 414L856 424", glass, 2.5);
  const label = { size: 22, weight: 600, halo: false };
  say(c, tr("快", "Faster"), 122, 75, { ...label, align: "right" });
  say(c, tr("慢", "Slower"), 122, 375, { ...label, align: "right" });
  say(c, tr("很烫", "Hot"), 190, 450, label);
  say(c, tr("室温", "Room temperature"), roomX, 450, { ...label, alpha: ease(t, room, .48) });
  const compare = ease(t, off, .73);
  faded(c, compare, () => {
    const fan = `M240 106L${roomX} ${yAt(roomX, 0)}L${roomX} ${yAt(roomX, angle)}Z`;
    fill(c, fan, wash(C.membrane, .13));
    c.setLineDash([7, 8]);
    line(c, `M240 106L${roomX} ${yAt(roomX, 0)}`, red, 2.8);
  });
  const tip = yAt(end, angle);
  const guides = new Path2D();
  for (const [i, x] of hotX.entries()) {
    const shown = ease(t, lerp(measure + .18, connect - .48, i / 3), .47);
    guides.moveTo(px(x), 414);
    guides.lineTo(px(x), lerp(414, py(yAt(x, angle)), shown));
  }
  line(c, guides, wash(bronze, .26), 1.55);
  const pointsEnd = lerp(hotX[0], hotX[3], track);
  if (track > 0) line(c, `M181 ${py(yAt(181, angle))}L${px(pointsEnd)} ${py(yAt(pointsEnd, angle))}`, ink, 4.3);
  if (extension > 0) {
    line(c, `M${px(307)} ${py(yAt(307, angle))}L${end} ${tip}`, ink, 3.5);
    dot(c, end, tip, 9, ink);
  }
  for (const [i, x] of hotX.entries()) {
    const appear = ease(t, lerp(measure + .26, connect - .44, i / 3), .41);
    const scatter = [1.5, -2.5, .5, .5][i] * (1 - .88 * ease(t, precise));
    const y = py(yAt(x, angle) + scatter);
    const r = (10 + (zoom - 1) * 1.84) * appear;
    dot(c, px(x), y, r + 3 * appear, C.paper);
    dot(c, px(x), y, r, ink);
  }
  say(c, tr("实测", "Measured"), px(242), 184 + 44 * (zoom - 1), {
    ...label, size: 23 + 2 * (zoom - 1), halo: true, alpha: ease(t, measure + .62),
  });
  faded(c, ease(t, room, .55), () => {
    c.save();
    c.setLineDash([5, 6]);
    line(c, `M796 414V${tip}`, glass, 1.7);
    c.restore();
    dot(c, roomX, yAt(roomX, 0), 9, red);
    line(c, "M796 355L779 378H761", red, 2.2);
    say(c, tr("7800 万年", "78 million years"), 747, 373, { align: "right", size: 37, color: red, weight: 700 });
  });
  faded(c, ease(t, change, .5), () => {
    line(c, "M796 280L812 258V190", blue, 2.2);
    say(c, tr("650 万年", "6.5 million years"), 872, 161, { align: "right", size: 37, color: blue, weight: 700 });
  });
}

function acceleration(c: Pen, t: number, m: Moments) {
  const start = m("measured", "酶都把它加快了", "the enzyme speeds");
  const one = m("measured", "一后面", "a one with");
  const end = m("pass");
  const drift = (t - start) / 2.4;
  const phase = drift - Math.floor(drift);
  c.drawImage(ground("water"), 0, 0, W, H);
  enzyme(c, 480, 312, 1.71, during(phase, .18, .81, .19));
  const enter = ease(phase, 0, .36), leave = ease(phase, .72, .28);
  const above = 1 - ease(phase, .17, .3) + ease(phase, .61, .23);
  faded(c, during(phase, 0, 1, .17), () => {
    molecule(c, 480 - 248 * (1 - enter) + 223 * leave, 312 - 88 * above,
      1.71, .13 * (1 - enter), ease(phase, .38, .16), ease(phase, .53, .24));
  });
  // Group from the units end so that no printed digit ever has to move.
  const ink = { size: 56, weight: 700, color: blue, halo: false };
  const digits = "100 000 000 000 000 000";
  const text = tr(`≈ ${digits} 倍`, `≈ ${digits}×`);
  const x = (W - say(c, text, 0, 106, { ...ink, alpha: 0 })) / 2;
  const n = 1 + Math.floor(17 * clamp((t - one - .26) / Math.max(.7, end - one - 2.31)));
  const visible = text.indexOf("1") + n + Math.floor(n / 3);
  say(c, text.slice(0, n === 18 ? text.length : visible), x, 106,
    { ...ink, align: "left", alpha: ease(t, one, .32) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const open = ease(t, m("measured") + .16, .69);
  const chart = ease(t, m("measured", "在好几个温度下", "They measured the speed"), .65);
  const speed = ease(t, m("measured", "酶都把它加快了", "the enzyme speeds"), .67);
  if (open < 1) pocket(c, t, m);
  if (chart < 1) faded(c, open, () => sample(c, t, m));
  if (speed < 1) faded(c, chart, () => plot(c, t, m));
  faded(c, speed, () => acceleration(c, t, m));
}
