// Keep the tassel high and the seed low, from the field to the two
// paths out of the nucleus. Only one of those paths can be lost.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { umber } from "../replicators/corn-art";
import { blue, field, loop, pollen, seed, spark, stalk } from "./corn-art";
import { blight } from "./corn-blight";
import { country, detassel } from "./corn-fields";

const { sin, PI } = Math;
const name = { weight: 630, size: 24 };

export function paint(c: Pen, t: number, m: Moments) {
  const rows = ease(t, m("corn", "本来", "So they used"), .74);
  const map = ease(t, m("corn", "到了一九七〇年", "By nineteen seventy"), .74);
  const fork = ease(t, m("tug"), .77);
  const disease = ease(t, m("blight"), .86);
  const losses = ease(t, m("blight", "从南到北", "and field after field"), .64);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - rows, () => july(c, t, m));
  faded(c, rows * (1 - map), () => detassel(c, t, m));
  faded(c, map * (1 - fork), () => country(c, t, m));
  faded(c, fork * (1 - disease), () => tug(c, t, m));
  faded(c, disease * (1 - losses), () => blight(c, t, m));
  faded(c, losses, () => country(c, t, m, true));
}

// The most distant plants dissolve into the paper behind the enlargements.
function reserve(c: Pen, alpha: number) {
  faded(c, alpha, () => c.drawImage(cached("margin", () => plate(960, 540, q => {
    for (let i = 0; i < 4; i++) {
      bloom(q, 735, 137 * i + 64, 387, 184, C.paper, .86, 774 + i);
      bloom(q, 726, 150 * i + 86, 324, 166, C.paper, .85, 519 + i);
    }
  })), 0, 0, 960, 540));
}

function july(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("corn", zh, en);
  const top = at("顶上的穗子", "The tassel");
  const release = at("是放花粉的", "makes pollen");
  const dna = ease(t, at("细胞核里的 DNA", "DNA of the nucleus"));
  const ride = at("线粒体搭不上", "Mitochondria can't");
  const kernel = at("只能跟着种子走", "only travel in the seed");
  const gene = ease(t, at("就带着一个基因", "carry a gene"));
  const bad = ease(t, at("让花粉长不好", "spoils the pollen"), .81);
  const growers = at("种玉米的人", "Corn growers");
  const other = at("得让它只收到", "a plant must get");
  const wide = ease(t, growers, other - growers);
  const focus = ease(t, at("看玉米", "Look at corn") - 1.8, 2.96);
  const size = lerp(.89 + .21 * focus, .94, wide);
  const x = lerp(429 - 157 * focus, 674, wide), y = lerp(69 - 69 * focus, 42, wide);
  const wind = .014 * sin(t * 1.8) + .007 * sin(2.7 * t);
  field(c);
  faded(c, 1 - focus, () => {
    c.save(); c.translate(84 - 93 * focus, 0); c.scale(-1, 1);
    stalk(c, 0, 181, .84, -.06 - wind, 0, true);
    c.restore();
    stalk(c, 863 + 88 * focus, 108, .85, -.027 + wind, 0, true);
  });
  reserve(c, focus * (1 - wide));
  stalk(c, x, y, size, wind, bad);
  const tasselX = x + 428 * wind;
  const label = during(t, top, ride + .25);
  faded(c, label, () => {
    line(c, "M144 89L184 103", C.inkSoft, 1.6);
    say(c, tr("雄穗", "Tassel"), 98, 80, name);
  });
  const gust = ease(t, release) * (1 - bad);
  faded(c, gust, () => windfall(c, t - release, tasselX, 119, 657, 141, dna));
  const enlarge = ease(t, release, 1.54), windward = ease(t, at("随风飘走", "off on the wind"), 1.6);
  const px = lerp(tasselX + 56, 634, enlarge) + 91 * windward, py = 116 + 4 * sin(1.5 * t);
  const inset = 1 - ease(t, growers, .87);
  faded(c, inset, () => {
    faded(c, ease(t, release), () => {
      pollen(c, px, py, 6 + enlarge * 66, t, dna, bad);
      say(c, tr("花粉", "Pollen"), px + 92, 93, { ...name, align: "left", alpha: enlarge });
      say(c, tr("细胞核的 DNA", "Nuclear DNA"), px, 219,
        { ...name, color: blue, alpha: dna * (1 - bad) });
    });
    const cost = at("一点也不亏", "costs them nothing");
    const power = ease(t, ride);
    const grain = ease(t, kernel, .67);
    faded(c, power, () => {
      mitochondrion(c, 565, 322, 209, { t });
      loop(c, 495, 317, 13, gene);
      bloom(c, 565, 405, 121, 24, C.paper, .93, 17);
      say(c, tr("线粒体", "Mitochondrion"), 565, 406, name);
      faded(c, gene, () => {
        line(c, "M504 298L521 266", C.selfish, 2);
        say(c, tr("基因", "Gene"), 529, 244, { ...name, color: C.selfish });
      });
    });
    faded(c, grain, () => {
      const trace = `M${x + 65} 390C414 466 586 515 748 403`;
      line(c, trace, C.paper, 4.6);
      line(c, trace, umber, 1.55);
      seed(c, 794, 343, 118, 0, 0);
      say(c, tr("种子", "Seed"), 794, 440, name);
      const step = .5 - .5 * Math.cos(PI * clamp((t - kernel - .22) / 1.46));
      const boost = during(t, cost, cost + 1.48, .55);
      loop(c, lerp(495, 794, step), lerp(317, 363, step) - 50 * sin(PI * step), 13 + 6 * step + 4 * boost, gene);
    });
  });
  // Follow pollen from a different variety to the silks, not the tassel.
  faded(c, wide, () => {
    const donor = x - 489;
    c.save(); c.translate(donor, 0); c.scale(-1, 1);
    stalk(c, 0, 33, 1.03, -wind - .027, 0, true);
    c.restore();
    const cross = ease(t, other, .67);
    faded(c, cross, () => {
      say(c, tr("另一个品种", "Another variety"), 392, 72, name);
      line(c, "M321 93L291 114", C.inkSoft, 1.7);
      const silk = x + 74 + 240 * wind;
      windfall(c, t - other, donor + 66, 134, silk, 313, 1);
      // The first grains stick to the silks while the rest are still in flight.
      for (let i = 0; i < 12; i++) {
        faded(c, ease(t, other + 1.51 + i * .068, .34), () => {
          const a = silk - 12 + 17 * sin(4 * i), b = 311 + 11 * sin(i);
          dot(c, a, b, 4.1, umber); dot(c, a, b, 3.1, C.energy);
        });
      }
    });
  });
}

function windfall(c: Pen, time: number, x0: number, y0: number, x1: number, y1: number, dna: number) {
  const rng = brushRandom(9515);
  for (let i = 0; i < 132; i++) {
    const phase = i % 22 ? rng() * 2 : (i / 22) * .34;
    const ran = time - phase;
    const u = (ran * .49) % 1;
    const spread = rng() - .5, wave = rng() * PI, r = rng() * 1.98 + 1;
    if (ran <= 0) continue;
    const x = lerp(x0, x1, u);
    const y = lerp(y0 + spread * 73, y1 + spread * 30, u) - (18 + 23 * sin(wave)) * sin(u * PI) + sin(8 * u + wave) * 9;
    faded(c, clamp(ran * 6) * clamp((1 - u) * 6), () => {
      if (i % 22 === 0) pollen(c, x, y, 14.8, time + i, dna);
      else {
        dot(c, x, y, r, umber);
        dot(c, x, y, r * .76, C.energy);
      }
    });
  }
}

function tug(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("tug", zh, en);
  const ways = b("它有两条出路", "It has two ways");
  const top = b("跟着花粉走", "in the pollen");
  const bottom = b("或者跟着种子走", "or in the seed");
  const spoiled = b("花粉一坏", "with the pollen spoiled");
  const closed = b("它就断了一条", "one of them is gone");
  const genes = b("新的基因", "genes of its own");
  const save = b("专门把花粉救回来", "rescue the pollen");
  const snap = b("这边拆", "One side breaks it");
  const mend = b("那边修", "the other side mends it");
  const quiet = b("一株安安静静", "Inside a perfectly quiet");
  const pull = b("两家人", "two families");
  const dusk = ease(t, quiet, pull - quiet);
  const upper = ease(t, top), lower = ease(t, bottom);
  const repair = ease(t, save, .59);
  const second = ease(t, snap, .48) - ease(t, mend, .5);
  const bad = ease(t, spoiled) - repair + second;
  const gap = ease(t, closed) - repair + second;
  const gene = ease(t, genes, .51);
  const chart = 1 - ease(t, quiet, .74);
  const tension = ease(t, pull) * sin((t - pull) * 3.66);
  const split = ease(t, ways - 1, 1.83);
  const x = lerp(637 - 166 * split, 205, dusk) + tension * 9, y = lerp(258 - 17 * split, 264, dusk);
  const mx = lerp(490, 768, dusk) + tension * 9, my = lerp(415, 264, dusk);
  field(c, true);
  reserve(c, chart);
  stalk(c, lerp(176, 474, dusk), 37 - 24 * dusk, 1, .006, bad);
  faded(c, chart, () => {
    const start = ease(t, ways, .91);
    for (const up of [true, false]) {
      const end = up ? 127 : 363;
      const show = up ? upper : lower;
      const k = up ? gap : 0;
      const path = `M525 241Q652 ${end} 724 ${end}`;
      const length = 252;
      faded(c, start, () => {
        drawn(c, path, length, start, C.paper, 10);
        drawn(c, path, length, start, mix(blue, C.dead, k), 4.3);
        faded(c, ease(start, .81, .19), () => line(c, `M711 ${end - 9}l14 9-14 9`, mix(blue, C.dead, k), 4.3));
      });
      faded(c, show, () => {
        if (up) pollen(c, 810, end, 64, t, 1, bad);
        else {
          seed(c, 810, end, 116, 1, 1);
          spark(c, 810, end - 21, 69, t);
        }
        say(c, up ? tr("花粉", "Pollen") : tr("种子", "Seed"), 810, up ? 219 : 455, name);
      });
      if (up) faded(c, gap, () => {
        dot(c, 640, 153, 26, C.paper);
        line(c, "M625 138L655 168M655 138L625 168", C.selfish, 7);
      });
    }
    const wave = during(t, spoiled, closed + .5) + during(t, snap - .32, mend);
    faded(c, wave, () => {
      const u = t < snap - .32 ? ease(t, spoiled, closed - spoiled) : ease(t, snap - .32, .62);
      const d = "M552 389Q639 289 640 153";
      drawn(c, d, 283, u, C.paper, 9);
      drawn(c, d, 283, u, C.selfish, 4);
    });
    faded(c, during(t, save - .19, save + .92) + during(t, mend - .1, quiet), () => {
      const k = t < mend - .1 ? ease(t, save - .19, .71) : ease(t, mend - .1, .51);
      const path = "M525 241Q652 127 724 127";
      drawn(c, path, 237, k, C.paper, 12);
      drawn(c, path, 237, k, C.membrane, 7);
    });
    // Restart the moving copy at the nucleus on each rescue. The seed
    // route never stops, even while the other path is being redrawn.
    const reopened = t >= mend ? mend : save;
    const pollenStart = t >= save ? reopened + .32 : top;
    delivery(c, t, pollenStart, 127, upper * (1 - bad));
    delivery(c, t, bottom, 363, lower);
  });
  // A fixed plant frames the two ends of the moving rope.
  faded(c, ease(t, pull - .27), () => {
    const knot = (x + mx) / 2;
    const path = `M${x} 264H${mx}`;
    line(c, path, umber, 15); line(c, path, C.energy, 12);
    for (let i = -17; i < 18; i++) {
      const u = knot + i * 15;
      line(c, `M${u - 5} 269q6 0 9-10`, wash(umber, .88), 2.7);
      line(c, `M${u - 1} 268q5-2 7-8`, C.paper, 3);
    }
    line(c, `M${knot - 1} 264l-7 24m9-24 6 22`, C.selfish, 6);
    line(c, `M${knot} 257v14`, umber, 15);
    line(c, `M${knot} 257v14`, C.selfish, 11);
  });
  const width = 167 + 25 * dusk + 122 * (1 - split);
  nucleus(c, x, y, width, { t });
  spark(c, x, y, width * .73, t);
  faded(c, gene, () => {
    const mark = new Path2D();
    mark.ellipse(x + 3, y, 21, 33, -.12, 0, 2 * PI);
    line(c, mark, C.paper, 9);
    line(c, mark, C.membrane, 5);
  });
  const newGene = during(t, genes, quiet);
  const caption = 1 - ease(t, genes - .38, .38) + ease(dusk, .65, .34);
  say(c, tr("细胞核", "Nucleus"), x - tension * 9, y - width * .65, { ...name, color: blue, alpha: caption });
  faded(c, newGene, () => {
    line(c, `M${x + 5} ${y - 91}v57`, C.paper, 5);
    line(c, `M${x + 5} ${y - 91}v57`, C.membrane, 2.6);
  });
  say(c, tr("新基因", "New gene"), x, y - 109, { ...name, color: blue, alpha: newGene });
  faded(c, ease(t, spoiled - .52, .57), () => {
    mitochondrion(c, mx, my, 190 + 60 * dusk, { t });
    loop(c, mx - 63 - 20 * dusk, my - 4, 11 + 3 * dusk, 1);
    say(c, tr("线粒体", "Mitochondrion"), mx - tension * 9, my - 85, { ...name, alpha: dusk });
  });
}

function delivery(c: Pen, t: number, start: number, end: number, visible: number) {
  if (t < start) return;
  const u = ((t - start) * .76) % 1;
  const sx = 525 + 254 * u - 55 * u ** 2;
  const sy = 241 + (end - 241) * (2 * u - u ** 2);
  faded(c, visible * clamp(6 * u) * clamp(6 * (1 - u)), () => spark(c, sx, sy, 43, t));
}
