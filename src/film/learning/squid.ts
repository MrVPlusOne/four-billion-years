// The mantle contracts in one stroke. Follow one of the fibres running
// back from the stellate ganglion, then look down its cut end.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { squid } from "../development/grip-art";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { notebook, sweep } from "./squid-lab";
import { wrapped } from "./squid-wrap";

const sea = mix(C.membrane, C.reporterA, .71);
const blue = mix(sea, C.ink, .52);
const silver = mix(C.paper, C.machine, .34);

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("squid", zh, en);
  return {
    start: m("squid"), flee: s("乌贼要逃命", "When a squid"), push: s("全身得一起使劲", "its whole body"),
    nerve: s("所以它有一根", "So it has one"), size: s("有的粗到", "as much as"),
    wire: s("里面插得进", "wide enough to slide"), pair: s("英国人", "Two Englishmen"),
    names: s("霍奇金", "Alan Hodgkin"), measure: s("一样一样地量", "measured everything"),
    page: s("写成了几条方程", "and boiled it down"),
  };
}
type Plan = ReturnType<typeof plan>;

function water(c: Pen, t: number, jump: number) {
  c.drawImage(cached("cove", () => plate(W, H, q => {
    q.drawImage(ground("deep"), 0, 0, W, H);
    const rng = brushRandom(331);
    for (let i = 0; i < 17; i++) {
      const x = rng() * W;
      bloom(q, x, 420 + rng() * 180, 180 + rng() * 180, 122 + rng() * 154, i % 3 ? sea : blue, .16, 12 + i);
      bloom(q, x, 78 - rng() * 192, 153 + rng() * 96, 140, i % 4 ? C.paper : sea, .14, 357 + i);
    }
    for (let i = 0; i < 24; i++) {
      const x = rng() * 1400 - 250;
      line(q, `M${x} -40l-310 640`, wash(C.water, .014 + .04 * rng()), 8 + rng() * 73);
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .24);
  })), 0, 0, W, H);
  const rng = brushRandom(78);
  for (let i = 0; i < 123; i++) {
    const r = rng() ** 2;
    const x = (rng() * 1060 + (r + .1) * (9 * t + 75 * jump)) % 1060 - 40;
    const y = 556 * rng() + 5 * Math.sin(i + t * .68);
    dot(c, x, y, .55 + r * 2.45, wash(i % 5 ? C.paper : blue, .11 + .47 * rng()));
  }
}

function jet(c: Pen, u: number) {
  c.save(); c.translate(-49, 35); c.rotate(.81);
  faded(c, during(u, 0, 1.88, .23), () => {
    // The water fans out downstream, with small curls at its edges.
    // Streamlines shorten as the mantle empties.
    faded(c, 1 - ease(u, .79, .52), () => {
      for (const side of [-1, 1]) {
        drawn(c, `M4 ${4 * side}q76 ${9 * side} 167 ${16 * side}`, 176, clamp(u * 2.4), wash(C.water, .57), 2.4);
      }
      drawn(c, "M2 0Q64 1 169-2", 179, clamp(u * 2.6), wash(C.water, .27), 9);
    });
    const rng = brushRandom(721);
    for (let i = 0; i < 92; i++) {
      const v = clamp((u - rng() * .71) * (.57 + .27 * rng()));
      const l = 476 * v, side = (rng() - .5) * (10 + .44 * l);
      const tail = .15 + .56 * rng();
      const d = `M${l} ${side}q${-l * tail * .57} ${-.47 * tail * side + 8 * Math.sin(i)} ${-l * tail} ${-side * tail}`;
      line(c, d, wash(i % 6 ? C.water : sea, .03 + .22 * rng()), .86 + 5 * rng());
      dot(c, l, side, .74 + 2.7 * rng(), wash(C.paper, .42));
    }
    for (const side of [-1, 1]) {
      c.save(); c.scale(1, side);
      for (let i = 0; i < 3; i++) {
        const v = clamp((u - .18 * i) * .76);
        const x = 390 * v, y = 9 + x * (.17 + .027 * Math.sin(i));
        c.save(); c.translate(x, y); c.scale(v, v);
        const w = 1 + Math.cos(7 * v + i);
        line(c, "M-184-32C-72-24 7-18 19 5C32 30-20 42-13 18Q-10 11-4 20", wash(C.water, .46), 2.1 + w);
        line(c, "M-109-26Q8-17 12 4Q17 17 6 25", wash(C.paper, .55), 2);
        c.restore();
      }
      c.restore();
    }
  });
  const tube = "M-36-15Q-11-4 4-8Q11 1 2 8Q-14 13-43 7Z";
  fill(c, tube, mix(sea, C.water, .47)); line(c, tube, blue, 1.3);
  line(c, "M-27 4Q-10 7 2 4", C.water, 1.4);
  fill(c, "M3-7Q-2 0 2 7Q10 1 3-7", blue);
  c.restore();
}

function escape(c: Pen, t: number, p: Plan) {
  const u = t - p.push, load = ease(t, p.flee, p.push - p.flee);
  const jump = 1 - (1 - clamp(u / 1.89)) ** 3;
  const into = ease(t, p.nerve + .2, p.size - p.nerve - .16);
  const lit = ease(t, p.nerve, .72);
  water(c, t - p.start, jump);
  c.save();
  c.globalAlpha *= ease(t, p.start + .32, .5);
  const x = 590 + 19 * load - 119 * jump + 10 * Math.sin((t - p.start) * .69);
  const y = 202 + 11 * load - 42 * jump + 7 * Math.cos(t - p.start);
  // End the zoom on the long, upper fibre. Rotate it onto the axis of the probe.
  c.save();
  c.translate(lerp(x, 480, into), lerp(y, 256, into));
  c.rotate(-.08 - .23 * into);
  const s = 1.17 + .027 * load + 3.1 * into;
  c.scale(s, s);
  c.translate(169 * into, 41 * into);
  jet(c, u);
  c.save(); c.rotate(.22);
  c.scale(1 + jump * .022, 1 + .08 * load - .19 * jump + .1 * ease(u, .86, 1.2));
  c.rotate(-.22);
  squid(c, 0, 0, 1, t - p.start);
  c.restore();
  faded(c, lit, () => {
    const fan = "M-107-22Q-157-24-201-24M-107-22Q-182-14-230-53M-107-22Q-162-56-169-84M-107-22Q-178-71-243-91";
    line(c, fan, wash(C.paper, .76), 2);
    const fibre = "M-67 0Q-87-10-107-22L-267-73";
    drawn(c, fibre, 222, lit, blue, 11);
    drawn(c, fibre, 222, lit, C.water, 8);
    drawn(c, fibre, 222, lit, sea, 3);
    dot(c, -107, -22, 6, blue); dot(c, -107, -22, 4, C.water);
  });
  c.restore();
  c.restore();
}

// A transverse face and a translucent longitudinal wall. The part of
// the silver wire past the lip can still be seen through the wall.
function fibre(c: Pen, size: number, insertion: number, lab: number) {
  c.save();
  c.translate(lerp(301, 430, lab), 256);
  const s = size * (1 - .24 * lab);
  c.scale(s, s);
  c.drawImage(cached("axon", () => plate(1000, 242, q => {
    q.translate(72, 121);
    const skin = new Path2D("M0-103C171-108 475-95 935-105V104Q568 99 283 104Q159 108 0 103Z");
    fill(q, skin, mix(C.water, C.membrane, .22));
    q.save(); q.clip(skin);
    const rng = brushRandom(501);
    for (let i = 0; i < 18; i++) {
      const x = 870 * rng();
      bloom(q, x, 87, 142, 45 + rng() * 56, i % 3 ? sea : blue, .26, 622 + i);
      bloom(q, x, -53, 168, 27 + rng() * 38, C.paper, .51, 74 + i);
    }
    for (let i = 0; i < 446; i++) {
      const x = rng() * 922, y = rng() * 209 - 103;
      line(q, `M${x} ${y}q-40 -3 -${56 + 84 * rng()} ${2 + 5 * rng()}`, wash(i % 3 ? sea : C.card, .19), .45 + 2 * rng());
    }
    grain(q, skin, .66); q.restore();
    line(q, skin, blue, 3);
    line(q, "M0-97C171-102 475-89 935-99M0 97Q159 102 283 98Q568 93 935 98", C.membrane, 4);
    for (const r of [103, 96, 91]) {
      const end = new Path2D();
      end.ellipse(0, 0, r * .48, r, 0, 0, 7);
      fill(q, end, r === 103 ? C.membrane : r === 96 ? C.paper : C.water);
      line(q, end, blue, 1.8);
    }
    q.clip(new Path2D("M0-90C-58-90-58 90 0 90S58-90 0-90"));
    bloom(q, 28, -41, 66, 87, sea, .31, 9);
  })), -72, -121, 1000, 242);
  c.restore();
  if (!insertion) return;
  const tip = lerp(-18, 735, insertion);
  const tail = 312 - scopeOffset * (1 - lab);
  const d = `M${tail} 256H${tip}`;
  line(c, d, C.ink, 11); line(c, d, C.machine, 8);
  line(c, `M${tail} 254H${tip}`, silver, 3);
  dot(c, tip, 256, 5, silver);
  faded(c, insertion, () => {
    c.fillStyle = wash(sea, .46);
    const lip = 301 + lab * 129 + 44 * s;
    c.fillRect(lip, 250, Math.max(0, tip - lip + 5), 12);
  });
}

// A recorded voltage pulse, on the same axes as the later comparison.
const scopeOffset = 346;

function scope(c: Pen, k: number) {
  c.drawImage(cached("scope", () => plate(304, 260, q => {
    const casework = new Path2D();
    casework.roundRect(6, 6, 290, 248, 19);
    fill(q, casework, C.machine); line(q, casework, C.ink, 3);
    q.clip(casework);
    bloom(q, 100, 15, 176, 88, silver, .63, 11);
    bloom(q, 189, 216, 211, 97, C.ink, .7, 2);
    grain(q, casework, .59);
    dot(q, 124, 130, 106, C.ink);
    dot(q, 124, 130, 101, silver);
    dot(q, 124, 130, 97, C.ink);
    for (let i = -3; i <= 3; i++) {
      const v = i * 24, h = Math.sqrt(92 ** 2 - v ** 2);
      line(q, `M${124 - h} ${130 + v}h${2 * h}M${124 + v} ${130 - h}v${2 * h}`, wash(C.water, .25), 1);
    }
    for (const y of [52, 129, 206]) {
      dot(q, 260, y, 20, silver); dot(q, 260, y, 18, C.ink);
      dot(q, 260, y, 11, C.inkSoft);
      line(q, `M260 ${y}l-4 -15`, C.card, 2);
    }
  })), 24, 126, 304, 260);
  sweep(c, k);
}

function experiment(c: Pen, t: number, p: Plan, emerge: number) {
  const slide = ease(t, p.wire, 1.34), lab = ease(t, p.pair, 1.32);
  const read = clamp((t - p.measure) / (p.page - p.measure));
  c.save();
  c.translate(0, 24 * lab);
  fibre(c, .22 + .78 * emerge, slide, lab);
  faded(c, ease(t, p.size - .22, .44) * (1 - ease(t, p.wire + .32, .33)), () => {
    line(c, "M226 153H214V359H226", C.ink, 2.5);
    say(c, tr("1 毫米", "1 mm"), 127, 181, { size: 34, weight: 670, halo: false, alpha: ease(t, p.size, .34) });
  });
  // The wire stays behind the case as the instrument comes into view.
  c.save();
  c.translate(-scopeOffset * (1 - lab), 0);
  scope(c, read);
  c.restore();
  const label = during(t, p.wire + 1.02, p.page + .32);
  faded(c, label, () => {
    line(c, "M650 265L611 385H559", C.ink, 1.7);
    say(c, tr("银丝电极", "Silver electrode"), 557, 412, { size: 24, weight: 600 });
  });
  c.restore();
  say(c, tr("霍奇金  ·  赫胥黎", "Alan Hodgkin  ·  Andrew Huxley"), 480, 69,
    { size: 32, weight: 610, halo: false, alpha: ease(t, p.names) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const wrap = ease(t, m("wrap"), .54);
  if (wrap === 1) return wrapped(c, t, m);
  const p = plan(m);
  const page = ease(t, p.page, .83);
  if (page < 1) {
    const emerge = ease(t, p.size - .87, 1.09);
    if (emerge < 1) escape(c, t, p);
    faded(c, emerge, () => {
      c.drawImage(ground("water"), 0, 0, W, H);
      experiment(c, t, p, emerge);
    });
  }
  faded(c, page, () => notebook(c, t, m));
  faded(c, wrap, () => wrapped(c, t, m));
}
