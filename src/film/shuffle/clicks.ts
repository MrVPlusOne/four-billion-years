// Two samples of the same size. Keep the cleanest near the middle of each
// pond so the eye can stay there even when a whole generation is replaced.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { damagePositions, makePond, pondGeneration } from "../../sims/ratchet-model";
import { seeded } from "../../sims/random";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread } from "../molecules";
import { closed, waterline } from "../replicators/soup-art";

function moments(m: Moments) {
  const at = (zh: string, en: string) => m("clicks", zh, en);
  const three = at("又有了三条干净的", "there are three clean ones");
  return {
    ponds: at("两个池塘", "Each pond starts"),
    strands: at("开头各有六十四条", "sixty-four strands"),
    clean: at("都干干净净", "all perfectly clean"),
    run: at("跑到第三十一代", "By generation thirty-one"),
    two: at("左边只剩两条", "the left pond has just two"),
    none: at("右边，一条也没有了", "The right one has none"),
    next: at("再过一代", "One more generation"),
    loss: at("左边最后那两条", "On the left, neither"),
    // At the clause boundary the clock still includes the preceding
    // pause. Step back one character from inside the spoken word.
    click: 2 * at("哒，", "lick.") - at("，再也回", "ick."),
    right: at("右边呢", "And on the right"),
    damaged: at("有毛病的和有毛病的", "Damaged ones"),
    swap: at("换一换", "trade halves"),
    child: at("下一代里", "and in the next generation"),
    three,
    fast: Math.max(three + 2.1, at("到了第一百二十代", "By generation one hundred and twenty")),
    best: at("左边最好的一条", "even the best strand"),
    five: at("五处毛病", "five flaws"),
    perfect: at("右边，还找得到", "On the right, you can"),
  };
}
type When = ReturnType<typeof moments>;

// Sample the fast passages. The close-ups use the actual sites on these
// strands. In the shuffle, parents 4 and 55 give rise to clean child 15.
const stops = [0, 2, 9, 31, 32, 57, 96, 120];
function run(shuffle: boolean) {
  const pond = makePond(shuffle), random = seeded(shuffle ? 2749 : 73120);
  return stops.map(gen => {
    while (pond.generation < gen) pondGeneration(pond, random);
    const strips = pond.genomes.map(damagePositions);
    if (shuffle && gen === 31) {
      const parents = [strips[4], strips[55]];
      return parents.concat(strips.filter(s => !parents.includes(s)).sort((a, b) => a.length - b.length));
    }
    return strips.sort((a, b) => a.length - b.length);
  });
}
const ponds = [run(false), run(true)];

const sea = mix(C.membrane, C.ok, .48), straw = mix(C.ok, C.energy, .47);
const bank = mix(C.ink, C.energy, .29), rim = mix(C.ink, C.membrane, .42);
const centre = 248;

function banks() {
  return cached("banks", () => plate(960, 540, c => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const rand = brushRandom(203);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(480 + side * 233, centre);
      c.scale(-side * .636, .775);
      c.rotate(side === 1 ? -.056 : .015);
      const pond = closed(waterline());
      for (const k of [1.08, 1.05, 1.026]) fill(c, closed(waterline(k)), wash(straw, .07));
      fill(c, pond, mix(sea, C.water, .71));
      c.save();
      c.clip(pond);
      bloom(c, 67 * side, -156, 261, 135, C.water, .46, 21);
      bloom(c, -132, 144, 219, 118, sea, .15, 75 + side);
      for (let j = 0; j < 16; j++) {
        const a = j * .39;
        bloom(c, Math.cos(a) * 292, Math.sin(a) * 205, 106 + rand() * 71, 55 + rand() * 111, j % 3 ? sea : rim, .105, 28 + j);
      }
      for (let j = 0; j < 280; j++) {
        const a = rand() * Math.PI * 2, d = .89 + rand() * .14;
        dot(c, 324 * d * Math.cos(a), 216 * d * Math.sin(a), .43 + rand() * 1.62, wash(C.water, .32));
      }
      grain(c, pond, .24);
      c.setLineDash([106, 18, 47, 9, 18, 97, 32, 166]);
      line(c, closed(waterline(.964)), wash(C.water, .44), 1.55);
      c.lineDashOffset = -14;
      line(c, closed(waterline(.949)), wash(C.water, .32), 1);
      c.restore();
      line(c, pond, wash(rim, .65), 1.8);
      c.restore();
    }
    for (const [x, y, size, angle] of lilies) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size * .71);
      const pad = new Path2D("M-2 0Q18 5 30 4C33 -8 24 -25 6 -26C-11 -30 -30 -21 -31 -2C-31 21 -12 30 6 28Q17 26 21 21Z");
      fill(c, pad, mix(straw, C.water, .4));
      c.clip(pad);
      bloom(c, -12, 15, 33, 28, C.ok, .58, 42);
      bloom(c, 11, -15, 37, 23, C.energy, .29, 51);
      grain(c, pad, .65);
      for (let i = 0; i < 11; i++) {
        const a = .83 + i * .54;
        line(c, `M0 1l${25 * Math.cos(a)} ${22 * Math.sin(a)}`, wash(bank, .46), .86);
      }
      line(c, pad, bank, 2.25);
      c.restore();
    }
    // Rushes seen almost edge on at the near bank.
    for (const [x, y, scale] of [[-9, 548, 1], [90, 545, .49], [971, 550, -.92], [889, 551, -.54]]) {
      c.save();
      c.translate(x, y);
      c.scale(scale, Math.abs(scale));
      for (let i = 0; i < 14; i++) {
        const tip = -19 + 168 * rand(), h = 76 + (196 - Math.max(0, tip)) * rand();
        const lean = .23 * tip - 37 * rand(), w = 3 + rand() * 10;
        const blade = new Path2D(`M0 0Q${lean - w} ${-h} ${tip} ${-h}Q${lean + w} ${-h + 13} ${w} 0Z`);
        const hue = mix(straw, bank, rand() * .6);
        fill(c, blade, wash(hue, .8));
        grain(c, blade, .55);
        line(c, blade, wash(bank, .75), .94);
        line(c, `M${w / 2} 0Q${lean} ${-h + 4} ${tip} ${-h}`, wash(C.paper, .45), 1);
      }
      c.restore();
    }
  }));
}

const lilies = [[77, 171, .58, .8], [92, 147, .47, 1.4], [881, 320, .54, 2.62], [896, 304, .42, 2.1]];

function ripples(c: Pen, t: number) {
  for (const [x, y, scale] of lilies) {
    const side = x < 480 ? 1 : -1;
    for (let i = 0; i < 2; i++) {
      const u = (t / 4 + i * .5 + scale) % 1;
      const arc = new Path2D(), r = scale * (32 + u * 21), a = side === 1 ? .72 : 3.69;
      arc.ellipse(x, y, r, r * .76, 0, a - .66, a + .73);
      line(c, arc, wash(C.water, .67 * Math.sin(u * Math.PI)), 1.65);
    }
  }
}

// A little water between the rows. The order is spatial, independent of
// the order in which the model chooses parents.
const places = [2, 3, 4, 4, 5, 6, 5, 5, 5, 6, 5, 5, 4, 3, 2].flatMap((count, row) =>
  Array.from({ length: count }, (_, j) => {
    const x = (j - (count - 1) / 2) * 62, y = (row - 7) * 19.8;
    return { x, y, rank: x ** 2 + (y + 13) ** 2 };
  })).sort((a, b) => a.rank - b.rank);

const cleanInk = mix(C.ok, C.ink, .31), steel = mix(C.machine, C.water, .31);
const small = 41;
function ribbon(c: Pen, width: number, marks: number[], bend: number, large: number, ink = steel) {
  const half = width / 2, h = lerp(7.6, 25, large);
  const path = new Path2D(`M${-half} 0Q0 ${bend * 2} ${half} 0`);
  const clean = !marks.length;
  if (clean) {
    line(c, path, wash(C.card, .34), h * 1.61);
    line(c, path, cleanInk, h + 3.4);
  } else if (large) line(c, path, wash(C.paper, large), h + 4);
  dnaThread(c, path, clean ? h + 1 : h, { ink: clean ? C.card : ink });
  if (clean) line(c, path, C.card, h * .8);
  else if (large) line(c, path, wash(mix(ink, C.paper, .51), large * .88), h * .79);
  if (large) {
    // Anchor the rungs to the middle so they stay still as the strand grows.
    const rungs = new Path2D();
    for (let x = 6; x < half; x += 12) {
      const y = bend * (1 - (x / half) ** 2);
      rungs.moveTo(x, y - .31 * h); rungs.lineTo(x, y + .31 * h);
      rungs.moveTo(-x, y - .31 * h); rungs.lineTo(-x, y + .31 * h);
    }
    line(c, rungs, wash(clean ? cleanInk : C.ink, .31 * large), 1.4);
  }
  for (const f of marks) {
    const x = (f - .5) * width, y = bend * 4 * f * (1 - f);
    const r = lerp(1.45, 7, large), cross = new Path2D();
    cross.moveTo(x - r, y + h * .56); cross.lineTo(x + r, y - h * .56);
    cross.moveTo(x - r * large, y - h * .56 * large); cross.lineTo(x + r * large, y + h * .56 * large);
    line(c, cross, C.paper, 4.3 + large * 5);
    line(c, cross, C.selfish, 3.3 + large * 2.4);
  }
}

// One exchange magnified. Each parent has one mark, on opposite sides of
// the break. Follow the unmarked product back into the next generation.
function exchange(c: Pen, marks: number[], i: number, t: number, w: When, lift: number) {
  const move = Math.min(1, w.child - w.swap + .04);
  const swap = .5 - .5 * Math.cos(Math.PI * clamp((t - w.swap) / move));
  const split = during(t, w.swap - .36, w.swap + move + .16, .39);
  const settle = ease(t, Math.max(w.swap + move + .25, w.child), .58);
  for (const side of [-1, 1]) {
    c.save();
    const down = side > 0 ? 1 - i : i;
    const travel = side > 0 ? (i ? -92 : 92) * swap : 0;
    const drift = side > 0 ? (i ? 2 : 26) * Math.sin(swap * Math.PI) : 0;
    c.translate(side * 12 * split + drift, travel + (down ? 16 : 46) * settle);
    c.beginPath(); c.rect(side < 0 ? -190 : 0, -60, 190, 120); c.clip();
    if (down) c.globalAlpha *= 1 - settle;
    const width = lerp(small, 282, lift) - 102 * settle;
    const ink = mix(steel, i ? C.energy : C.membrane, lift);
    ribbon(c, width, marks, 4 * settle, lift, ink);
    if (!down) faded(c, settle, () => ribbon(c, width, [], 4 * settle, lift));
    c.restore();
  }
}

// The pawl rides the long slope of one brass tooth and falls behind
// its straight edge. The step ends on the spoken click.
const tooth = Math.PI / 6;
function ratchet(c: Pen, t: number, click: number) {
  const gear = cached("ratchet", () => plate(240, 240, p => {
    p.translate(120, 120);
    const wheel = new Path2D();
    for (let j = 0; j < 12; j++) {
      const a = j * tooth;
      for (const r of [91, 113]) wheel.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    wheel.closePath();
    fill(p, wheel, mix(C.energy, C.paper, .39));
    p.save(); p.clip(wheel);
    bloom(p, 38, 62, 111, 79, C.energy, .76, 7);
    bloom(p, -48, 75, 106, 58, bank, .37, 5);
    grain(p, wheel, .66);
    p.restore();
    line(p, wheel, bank, 2.6);
    for (let j = 0; j < 12; j++) {
      p.rotate(tooth);
      for (let k = 0; k < 5; k++) line(p, `M${91 + k * 4} 3l-8 ${13 - 2 * k}`, wash(bank, .68), .84);
      if (j % 2) continue;
      const gap = new Path2D("M31 7H67Q76 7 74 17A77 77 0 0 1 51 57Q45 63 40 55L23 25Q17 11 31 7Z");
      p.globalCompositeOperation = "destination-out";
      fill(p, gap, C.paper);
      p.globalCompositeOperation = "source-over";
      line(p, gap, bank, 2.1);
    }
    dot(p, 0, 0, 18, bank); dot(p, 0, 0, 15, C.machine); dot(p, 0, 0, 7, C.ink);
    line(p, "M-3 3L3 -3", C.paper, 1.4);
  }));
  const turn = ease(t, click - .85, .93), drop = ease(t, click - .07, .19);
  c.save();
  c.translate(-25, 6);
  c.scale(1.09, 1.09);
  c.save(); c.rotate(tooth * turn); c.drawImage(gear, -120, -120, 240, 240); c.restore();
  c.save();
  c.translate(98, -115); c.rotate(-.21 * (turn - drop)); c.translate(-98, 115);
  const pawl = new Path2D("M92 0H120Q148 -67 112 -123C101 -140 74 -122 88 -101Q126 -51 92 0Z");
  fill(c, pawl, mix(C.machine, C.paper, .28));
  line(c, pawl, C.ink, 2.6);
  line(c, "M115 -81Q135 -40 114 -6H103", C.machine, 5);
  c.restore();
  dot(c, 98, -115, 8, C.ink); dot(c, 98, -115, 4, C.paper);
  faded(c, during(t, click, click + .65, .18), () => {
    line(c, "M131 5L162 8M126 18L149 34M113 27L124 48", C.ink, 4);
  });
  c.restore();
}

function population(c: Pen, side: number, k: number, t: number, w: When) {
  const gen = stops[k], strips = ponds[side][k];
  const pair = gen === 31 && side === 1;
  const count = gen === 31 ? 2 : gen === 32 && side === 1 ? 3 : gen === 120 ? 1 : 0;
  const gear = side ? 0 : during(t, w.click - 1.6, w.right + .55, .56);
  let lift = 0;
  if (gen === 31) lift = ease(t, side ? w.right + .32 : w.two, .91);
  if (gen === 32 && side) lift = 1 - ease(t, w.fast, .5);
  if (gen === 120) lift = ease(t, side ? w.perfect : w.best, .93);

  // Draw the little ribbons first. Lift out the few being counted with
  // the voice, leaving their places vacant in the background.
  for (let i = strips.length - 1; i >= 0; i--) {
    const { x, y } = places[i], a = i * 5.31 + side * 17;
    const raise = i < count ? lift : 0;
    const entrance = ease(t, w.strands + Math.hypot(x, y) * .0036, .58);
    const focus = Math.max(gear, lift);
    const haze = i < count ? 1 : 1 - focus * lerp(.97, .56, clamp((Math.abs(y) - 55) / 78));
    const vanish = gen === 31 && !side && i < count ? ease(t, w.loss - .82 + i * .16, .66) : 0;
    const bright = strips[i].length ? .91 + .09 * raise : 1;
    faded(c, entrance * haze * bright * (1 - vanish), () => {
      const dx = 2 * Math.sin(a + t * .69), dy = 1.35 * Math.cos(a * 7 + t * .96);
      const gap = count === 3 ? 47 : pair ? 92 : 57;
      c.translate((x + dx) * (1 - raise), lerp(y + dy, (i - (count - 1) / 2) * gap, raise));
      c.rotate((.065 * Math.sin(a * 5 + t * .56) + .06 * Math.sin(a)) * (1 - raise));
      if (pair && i < 2) return exchange(c, strips[i], i, t, w, raise);
      const width = lerp(small, count === 1 ? 321 : 180, raise);
      ribbon(c, width, strips[i], lerp(2.2 * Math.sin(t * .76 + a), 4, raise), raise);
    });
  }
  if (pair) faded(c, during(t, w.damaged, w.swap + .26), () => {
    c.setLineDash([5, 6]);
    line(c, "M0 -76V76", C.ink, 2);
  });
  faded(c, gear, () => ratchet(c, t, w.click));
}

function reading(c: Pen, side: number, frame: number, t: number, w: When) {
  const k = Math.round(frame), strips = ponds[side][k], gen = stops[k], final = gen === 120;
  if (![0, 31, 32, 120].includes(gen)) return;
  const amount = final ? strips[0].length : strips.filter(s => s.length === 0).length;
  let alpha = during(t, w.strands, w.run + .16);
  if (gen === 31) alpha = during(t, side ? w.none : w.two, side ? w.swap : w.loss - .5);
  if (gen === 32) alpha = during(t, side ? w.three + .2 : w.loss, w.fast + .4);
  if (final) alpha = ease(t, side ? w.perfect + .45 : w.five, .42);
  const text = final ? tr("处毛病", "flaws") : tr("条干净的", "clean");
  const color = (final ? !amount : amount) ? cleanInk : C.selfish;
  const label = ease(t, w.clean, .53);
  const gap = label * (lang() === "zh" ? (final ? 44 : 56) : 38);
  const width = say(c, String(amount), -gap, 203, { alpha, size: 50, weight: 700, color, halo: false });
  say(c, text, -gap + width / 2 + 10, 205, { alpha: alpha * label, size: 25, weight: 600, align: "left", halo: false });
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m);
  c.drawImage(banks(), 0, 0, 960, 540);
  ripples(c, t);
  const advance = clamp((t - w.run) / (w.two - w.run + .14));
  const race = clamp((t - w.fast - .32) / Math.max(1.24, w.best - w.fast - .14));
  const change = during(t, w.next, w.three + .6, .55);
  const gen = stops[Math.round(3 * advance + ease(t, w.three, .4) + 3 * race)];
  const caption = change < .5 ? tr(`第 ${gen} 代`, `Generation ${gen}`) : "31 → 32";
  say(c, caption, 480, 50, { size: 31, weight: 700, alpha: ease(t, w.run, .4) * Math.abs(1 - 2 * change) });

  for (const side of [0, 1]) {
    c.save();
    c.translate(side ? 713 : 247, centre);
    const name = side ? tr("洗牌", "Shuffling") : tr("照抄", "Copying");
    say(c, name, 0, -200, { size: 26, weight: 600, alpha: ease(t, w.ponds, .6) });
    const step = side ? clamp((t - w.three) / .4) : clamp((t - w.loss + .45) / .7);
    const frame = 3 * advance + step + 3 * race;
    const k = Math.floor(frame), u = ease(frame, k, 1);
    const quiet = side
      ? during(t, w.two, w.none + .2) + during(t, w.click - 1.6, w.right + .32) + during(t, w.best, w.perfect + .3)
      : during(t, w.damaged, w.fast + .3);
    faded(c, 1 - .52 * quiet, () => {
      faded(c, 1 - u, () => population(c, side, k, t, w));
      faded(c, u, () => population(c, side, k + 1, t, w));
    });
    reading(c, side, frame, t, w);
    c.restore();
  }
}
