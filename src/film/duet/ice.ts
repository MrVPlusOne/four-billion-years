// From forty metres of soil to the two sides of one membrane.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { battery, scene } from "../battery/spinach-art";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { leakGap, leakGate, leakSize, membrane, proton, pump, pumpGap, pumpSize } from "../membrane";
import { core, descent, sample, years } from "./ice-ground";
import { alive, buried, crystals, underGlass } from "./ice-worm";

export function paint(c: Pen, t: number, m: Moments) {
  const dish = m("permafrost", "研究者带回去", "Researchers took home");
  const lens = m("permafrost", "里面有小虫子", "In it were");
  const soil = m("awake", "那块土", "The soil had been frozen");
  const normal = m("leak", "平时", "Normally");
  const wall = m("leak", "细胞膜的一边", "On one side");
  const worm = m("leak", "这条小虫", "This little worm");
  if (t >= m("thaw") && t < m("awake") + .6)
    document.querySelector("#film > .question")?.querySelectorAll<HTMLElement>("li, b")
      .forEach(item => { item.style.fontSize = "28px"; });
  const lab = dish + Math.min(2.07, (lens - dish) * .71);
  if (t < dish + .42) descent(c, t, m);
  if (t < lab + .46) scene(c, ease(t, dish, .42), q => core(q, t, ease(t, dish + .46, lab - dish - .65)));
  if (t < lens + 1.13) scene(c, ease(t, lab, .46), q => sample(q, t, ease(t, lab + .31, lens - lab + .71)));
  if (t < soil + 1.24) scene(c, ease(t, lens + .42, .71), q => underGlass(q, t, m));
  if (t < normal + .8) scene(c, ease(t, soil + .38, .86), p => buried(p, t, m));
  if (t < wall + .55) scene(c, ease(t, normal, .8), p => {
    p.drawImage(ground("water"), 0, 0, 960, 540);
    const zoom = ease(t, normal + .9, wall - normal - .36);
    animalCell(p, 480, 256 + 721 * zoom, 441 + 1160 * zoom, { t });
  });
  if (t < worm + .62) scene(c, ease(t, wall - .36, .9), p => patch(p, t, m));
  scene(c, ease(t, worm, .62), p => alive(p, t - worm - .22));
}

const Y = 238, thick = 94, size = pumpSize(thick);
const channel = 399, main = 548, flank = [244, 713, 88, 872];
const gaps = [leakGap(channel, thick), ...[main, ...flank].map(x => pumpGap(x, thick))];

function patch(c: Pen, t: number, m: Moments) {
  const l = (zh: string, en: string) => m("leak", zh, en);
  const more = l("带电的小粒子多", "there are more charged particles");
  const few = l("另一边少", "than on the other");
  const cell = l("就像一节电池", "and that works like a battery");
  const leak = l("粒子老往回漏", "They keep leaking back");
  const work = l("就得老往外泵", "and the cell has to keep pumping");
  const ice = l("冻住了", "When everything's frozen");
  const spend = l("这笔开销", "and there's almost nothing to pay");
  const ages = l("可这几万年里", "But for tens of thousands");
  const neglect = l("也没有谁来修", "nobody was fixing");
  const melt = l("冰一化", "When the ice melts");
  const mend = l("才来得及修好", "so that the rest");
  const cold = during(t, ice, melt + 1.21, 1.21);
  // All the motion shares a clock. Its rate falls to one per cent
  // over the first second of freezing, then rises again on thawing.
  const slow = (u: number) => u < 0 ? 0 : u < 1 ? u * u / 2 : u - .5;
  const clock = t - .99 * (slow(t - ice) - slow(t - melt));
  const stopped = melt - .99 * slow(melt - ice);
  const thaw = Math.max(0, clock - stopped) / 1.65;
  const warm = clamp((clock - work) / (stopped - work));
  const zoom = 1 - ease(t, leak - .42, 1.61);
  const compare = during(t, cell, leak + .44, .39);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, cold, () => {
    fill(c, "M0 0H960V540H0Z", wash(C.reporterA, .22));
    crystals(c, cold);
  });
  camera(c, 480, 270, 1 + .023 * zoom, () => {
    fill(c, `M0 ${Y}H960V540H0Z`, wash(C.membrane, .086));
    // Two loose rows above. Leave the route between channel and pump free.
    for (let i = 0; i < 26; i++) {
      const x = 21 + 73 * (i % 13) + (i < 13 ? 3 : 27) + 11 * Math.sin(1.78 * clock + i * 11);
      const y = (i < 13 ? 65 : 114) + 10 * Math.cos(1.2 * clock + i * 14);
      if (i < 3 || i === 14 || i === 23 || (i >= 17 && i <= 20)) continue;
      faded(c, ease(t, more + .018 * i) * (1 - .48 * cold), () => proton(c, x, y - (i === 21 || i === 22 ? 22 * compare : 0), 14));
    }
    for (const [x, y] of [[169, 350], [615, 369], [801, 354]]) {
      faded(c, ease(t, few), () => proton(c, x + 9 * Math.cos(clock + y), y + 17 * Math.sin(clock + x), 14));
    }
    membrane(c, { x0: -24, x1: 984, y: Y, thick, gaps, t: clock });
    leakGate(c, channel, Y, leakSize(thick), ease(t, leak, .35));
    // First trip is timed to the two verbs. The next ion slows to a
    // near standstill halfway down the channel. It resumes the same trip.
    const first = t < work ? clamp((t - leak) / (work - leak)) : 1 + warm;
    const second = Math.max(0, warm - .66) + thaw;
    const stroke = second < 1 ? warm : second % 1;
    pumping(c, main, stroke);
    const pay = ease(t, work, .46);
    faded(c, pay, () => payment(c, 499, main, stroke, 21));
    for (const [i, x] of flank.entries()) {
      const broken = lerp(ages, neglect, i / 3);
      const start = lerp(melt + .62, mend + .24, i / 3);
      const damage = ease(t, broken, .49);
      const replace = ease(t, start, 1.02);
      const active = t < melt ? clamp((warm - .16) / .8) : Math.max(0, t - start - 1.02) / 1.65;
      const u = active % 1;
      faded(c, replace === 1 ? 1 : 1 - damage, () => {
        pumping(c, x, u);
        if (u > 0) upstroke(c, x, u);
      });
      if (damage && replace < 1) {
        const discard = ease(replace, 0, .39);
        faded(c, damage * (1 - discard), () => {
          c.translate(x + (x === 88 ? 1 : -1) * 54 * discard, Y + discard * 113);
          c.rotate(-.41 * discard);
          c.translate(-x, -Y);
          fracture(c, x, damage);
        });
        const rise = ease(replace, .34, .66);
        faded(c, ease(t, start - .55, .53), () =>
          pumping(c, x, 0, 410 - 172 * rise, .81 + .19 * rise));
      }
      faded(c, pay * (1 - ease(t, spend, .62) + ease(t, start + .91, .36)), () => payment(c, x + 18, x, u, 18));
    }
    pointer(c, channel, 1, during(t, leak, ice + .64, .47));
    pointer(c, main, -1, during(t, work, ice + .79, .43));
    // Once the pump has restarted, the upper and lower halves of
    // the circuit each carry one ion.
    const trips = second < 1 ? [first, second] : [second % 1, 1 + second % 1];
    for (const u of trips) {
      const x = through(u, [0, channel], [.64, channel], [1, main]);
      const y = through(u, [0, 110], [.68, 368], [1, 368], [1.31, Y], [1.47, Y], [1.8, 110]);
      faded(c, during(u, 0, 1.97, .12), () => proton(c, x, y, 12));
    }
    faded(c, compare, () => c.drawImage(battery(), 587, 101, 97, 199));
    say(c, years(), 478, 108, { size: 38, weight: 680, alpha: during(t, ages, melt + .88, .49) });
  });
  const words = { size: 27, weight: 670, color: mix(C.ink, C.membrane, .29) };
  say(c, tr("外面", "Outside"), 126, 51, words);
  say(c, tr("里面", "Inside"), 388, 445, words);
}

function pointer(c: Pen, x: number, dir: number, k: number) {
  faded(c, k, () => {
    c.translate(x, Y);
    c.scale(1, dir);
    for (const [ink, w] of [[C.paper, 11], [mix(C.proton, C.ink, .28), 5]] as const) {
      drawn(c, "M0-88V101M-13 84L0 103L13 84", 245, k, ink, w);
    }
  });
}

// The two doors never open together.
function pumping(c: Pen, x: number, k: number, y = Y, scale = 1) {
  pump(c, x, y, size * scale, { inner: during(k, 0, .39, .1), outer: during(k, .4, .85, .1), station: 2 });
}

function upstroke(c: Pen, x: number, u: number) {
  const y = through(u, [0, 368], [.31, Y], [.47, Y], [.8, 110]);
  faded(c, during(u, 0, .93, .13), () => proton(c, x, y, 11.7));
}

function coin(c: Pen, x: number, y: number, r: number) {
  c.save(); c.translate(x, y); c.scale(r / 20, r / 20);
  dot(c, 0, 0, 21, mix(C.energy, C.ink, .59));
  dot(c, 0, 0, 18.4, C.energy);
  fill(c, "M3-16L-10 2H-2L-6 16L11-4H3Z", C.card);
  c.restore();
}

function payment(c: Pen, home: number, x: number, u: number, r: number) {
  const leaving = ease(u, 0, .38), refill = ease(u, .46, .37);
  faded(c, 1 - ease(u, .27, .12), () => coin(c, lerp(home, x + Math.sign(home - x) * 54, leaving), 438 - 134 * leaving, r));
  faded(c, refill, () => coin(c, home, 486 - 48 * refill, r));
}

// The gap is a split in the machine, not another open channel. Both
// doors stay closed. The two halves fit each other again after repair.
function fracture(c: Pen, x: number, k: number) {
  const jag = "M-60 9L-40-6L-31 11L-12 2L7 12L33-15L42 2L58-8";
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x - side * 11 * k, Y + side * 13 * k);
    c.rotate(-side * .13 * k);
    c.clip(new Path2D(jag + `H128V${side * 138}H-128V7Z`));
    pumping(c, 0, 0, 0);
    c.restore();
  }
  faded(c, k, () => {
    c.translate(x, Y);
    line(c, jag, C.paper, 9);
    line(c, jag, C.selfish, 4);
    for (const [a, b] of [[-63, 23], [53, 12], [4, -14]]) dot(c, a, b, 3, C.selfish);
  });
}
