// One search, from the dark of a blood vessel to a seat in a ribosome.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { redBloodCell } from "../cells";
import { edge, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { chain, dnaThread, porter, ribosome } from "../molecules";
import { drug } from "../switches/sleepers-art";
import { blood, interior, invasion, lamp, parasite, sunlight } from "./relic-art";
import { layers, supplies, type History } from "./relic-history";

const { sin, cos } = Math;

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("malaria", zh, en);
  const a = (zh: string, en: string) => m("relic", zh, en);
  return {
    start: m("malaria"), name: q("疟原虫", "The malaria parasite"),
    enter: q("钻进人的红细胞里", "It gets inside"), sick: q("让人得疟疾", "makes us sick"),
    dark: q("血管里黑漆漆的", "It's dark in there"), sun: q("晒不到太阳", "There's no sun"),
    ask: q("它身上", "Would it have"), think: m.end("malaria"),
    yes: m("relic"), pale: a("不过不绿了", "but not a green one"), small: a("只剩下", "Just a small relic"),
    ancestors: a("它的祖先", "Its ancestors"), algae: a("跟会晒太阳", "of algae"),
    trade: a("后来改了行", "Then they changed trade"), blood: a("钻进了别人的血里", "and moved into"),
    look: a("这个遗迹", "The relic"), make: a("却还替它造着", "but it still makes"),
    wraps: a("它外面裹着", "It's wrapped"), four: a("四层膜", "four membranes"),
    past: a("因为当年", "because long ago"), cell: a("是一个细胞", "a cell that had"),
    first: a("已经吞了", "swallowed a bacterium"), second: a("又整个吞了下去", "was itself swallowed"),
    weak: a("这也成了", "And it's a weak spot"), bacteria: a("细菌的后代", "It comes from"),
    drugs: a("怕治细菌的药", "so drugs against bacteria"), so: a("所以", "That's why"),
    antibiotic: a("有一种抗生素", "an antibiotic"), prevent: a("可以拿来防疟疾", "to prevent malaria"),
  };
}
type Plan = ReturnType<typeof plan>;

function leader(c: Pen, x: number, y: number, a: number, b: number) {
  const d = `M${x} ${y}L${a} ${b}`;
  line(c, d, wash(C.paper, .86), 4.5);
  line(c, d, C.ink, 1.8);
  dot(c, x, y, 3.5, C.ink);
}

// The lamp stops on the ring while the choices are up. Only after
// the answer does it reveal the inconspicuous body on the right.
function search(c: Pen, t: number, p: Plan, past: number) {
  const age = t - p.start;
  const progress = clamp((t - p.enter) / Math.min(2.5, p.sick - p.enter + .43));
  const inCell = .5 - .5 * cos(Math.PI * clamp(progress / .74));
  const shut = ease(inCell, .81, .19);
  const relax = ease(progress, .74, .21);
  const drift = ease(progress, .74, .26);
  const ring = ease(t, p.sick, 1.54);
  const close = ease(t, p.dark, Math.max(1.6, p.ask - p.dark));
  const reveal = ease(t, p.yes, 1.65);
  const pair = during(t, p.ancestors, p.blood + 1.07, 1.34);
  const dive = ease(t, p.look, Math.min(2.25, p.make - p.look + .28));
  const x = 529 + 15 * sin(age * .47) - 21 * close, y = 273 + 8 * sin(age * .72);
  const zoom = 1 + .73 * close + 1.24 * reveal - .9 * pair + dive * 1.7;
  const axis = .43;
  const approach = ease(t, p.start, p.enter - p.start);
  const offset = -268 - 68 - 58 * (1 - approach) + 162 * inCell;
  const px = lerp(x + offset * cos(axis), 481 + 8 * cos(.73 * age), drift)
    - 84 * reveal + 305 * pair - dive * 275;
  const py = lerp(y + offset * sin(axis), 249 + 6 * sin(.69 * age), drift);
  const scale = (.33 + .135 * ring) * zoom;

  if (dive < 1) {
    blood(c, age);
    if (inCell > 0 && relax < 1) {
      c.save();
      c.translate(x, y); c.rotate(axis); c.translate(-268, 0);
      invasion(c, age, 162 * inCell, shut, relax);
      c.restore();
    } else {
      redBloodCell(c, x + (px - 480) * (reveal + dive), y, 536 * zoom,
        { t: age, angle: lerp(axis, -.21 + .07 * sin(age * .53), close) });
    }
    c.save();
    c.translate(px, py);
    c.scale(scale, scale);
    c.rotate(axis * (1 - ring) + .04 * sin(t));
    const pocket = oval(0, 0, 206, 179);
    const inside = shut * (1 - reveal);
    if (shut === 1) faded(c, inside, () => {
      fill(c, pocket, wash(mix(edge(C.selfish), C.water, relax), 1 - .71 * relax));
      line(c, pocket, edge(C.selfish), lerp(24, 12, relax));
      line(c, pocket, C.paper, lerp(9, 5, relax));
    });
    parasite(c, age, ring);
    // A thin wash of the disc stays in front of the enclosed parasite.
    fill(c, pocket, wash(C.selfish, .21 * inside));
    c.restore();

    const lx = through(t, [p.start, 80], [p.name, px], [p.sun, px], [p.ask, px - 47],
      [p.think + 1.1, px + 59], [p.think + 3.8, px - 33], [p.yes, px], [p.small, px + 100]);
    const ly = py + 23 * sin(age * 1.24);
    const r = 108 + 28 * inCell + 23 * close + 126 * reveal + 9 * cos(age * 1.7);
    lamp(c, lx, ly, r, .26 + .68 * close - .27 * reveal);
    sunlight(c, t, pair);
    const name = during(t, p.name, p.yes + .34, .52);
    faded(c, name, () => {
      const left = 1 - inCell;
      const ax = px + left * 8, ay = py + scale * (162 + 24 * shut);
      const ty = lerp(437, 289, left);
      leader(c, ax, ay, ax, ty - 20);
      say(c, tr("疟原虫", "Malaria parasite"), ax, ty, { size: 25, weight: 660 });
    });
  }
  faded(c, dive, () => interior(c, t, past));
  return { x: px + 113 * scale, y: py - 7 * scale, scale, dive };
}

// In the magnified cutaway the slip stays still. A drug occupies the
// incoming porter's place, leaving the unfinished chain on the other side.
function machine(c: Pen, t: number, p: Plan, cut: number) {
  const fit = ease(t, p.drugs, Math.min(p.so - p.drugs, 1.34));
  const touch = lerp(p.so, p.prevent, .49);
  const trySeat = through(t, [p.so, 0], [touch, 1], [p.prevent + .12, .56]);
  const seconds = Math.min(t, p.drugs + 1.34);
  const x = 83, y = 28, w = 99;
  ribosome(c, x, y, w, {
    t: seconds, seq: "AUGGAAGGCUAUGUAAAA", codon: 2, cut,
    inside(c, { pitch, seats, tunnel }) {
      if (!cut) return;
      const [[left, feet], [right]] = seats;
      const tip: [number, number] = [x - pitch * 1.12, feet - pitch * 5.55];
      porter(c, left, feet, pitch, { t: seconds, tip, anticodon: "CCG" });
      chain(c, [tip, tunnel(.67), tunnel(.91)], pitch * .88, { seq: "GEM" });
      const dx = 86 * (1 - fit), dy = -34 * (1 - fit);
      faded(c, ease(t, p.drugs, .38), () =>
        drug(c, right + dx, feet - .99 * pitch + dy, .17 - .9 * (1 - fit), 1.37));
      faded(c, ease(t, p.so, .5), () => {
        const a = 1 - trySeat;
        porter(c, right + a * 44, feet - 19.4 - 6 * a + .6 * sin(t * 3), pitch,
          { t, anticodon: "AUA", right: true, amino: "Y" });
      });
    },
  });
}

function history(t: number, p: Plan): History {
  // Keep each guest inside its envelope as the neighbouring layers
  // pull apart, then bring the envelopes back in the reverse order.
  const start = Math.min(p.past + .56, p.first - 1.65);
  const back = (t - start) / (p.first - start);
  const now = t - Math.max(p.weak + .66, p.second + 2.77);
  // A lip covers most of a cell's width. Ease it over the whole
  // phrase without concentrating too much of the travel in the middle.
  const fold = (u: number) => .5 - .5 * cos(Math.PI * clamp(u));
  // Only the outer host opens. The alga already contains the bacterium.
  const release = clamp((p.cell - start) / (p.first - start), .33, .4);
  return {
    pocket: fold((back - .25) / .52) * (1 - fold(now / .87)),
    alga: fold((back - .1) / .41) * (1 - fold((now - .13) / .88)),
    bacterium: fold(back / .35) * (1 - fold((now - .31) / .89)),
    open: fold((back - release) / .35) * (1 - fold((t - p.second) / 1.25)),
    green: ease(t, lerp(p.first, p.second, .47), Math.min(.9, (p.second - p.first) * .49)),
  };
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const h = history(t, p);
  const view = search(c, t, p, h.pocket);
  if (t <= p.pale) return;
  const count = during(t, p.four, p.four + 2.22, .35);
  const spread = clamp((t - p.wraps) / .98);
  const close = ease(t, p.bacteria, Math.max(1.72, p.drugs - p.bacteria));
  const cut = ease(t, p.bacteria + .65, .83);
  const alive = sin(.83 * t);
  const size = lerp(view.scale * .145, 1.12 - .06 * spread, view.dive) - .06 * h.pocket + close * 2.91;
  const x = lerp(view.x, 402 + 4 * alive, view.dive) + 140 * h.pocket - close * 320;
  const y = lerp(view.y, 263 + 4 * cos(.96 * t), view.dive) - 10 * close;
  const angle = lerp(-.37, -.12, view.dive) * (1 - h.pocket) * (1 - close);
  faded(c, ease(t, p.pale), () => {
    c.translate(x, y);
    c.scale(size, size);
    c.rotate(angle);
    layers(c, t, spread, h, () => {
      dnaThread(c, `M-33 12C-31 ${47 + 10 * alive} -70 69 -102 47S-182 33 -164 -9C-143 -61 -127 -37 -96 -52S-31 -46 -33 12Z`, 6, { t });
      machine(c, t, p, cut);
    });
    for (let i = 0; i < 3; i++) {
      const u = (t - p.make) / (p.wraps - p.make);
      supplies(c, (u - i * .21) * 1.63);
    }
  });

  const named = during(t, p.small, p.ancestors + .18, .38);
  faded(c, named, () => {
    leader(c, x + 39, y - 23, x + 115, y - 92);
    say(c, tr("遗迹", "Relic"), x + 127, y - 92, { size: 27, weight: 660, align: "left" });
  });
  say(c, tr("藻类", "Alga"), 232, 461, { alpha: during(t, p.algae, p.trade + .31), size: 24, weight: 640 });
  faded(c, count, () => {
    say(c, "4", 828, 218, { size: 77, weight: 740, halo: false, color: mix(C.membrane, C.ink, .32) });
    say(c, tr("层膜", "membranes"), 828, 283, { size: 25, weight: 660, halo: false });
  });
  faded(c, ease(t, p.antibiotic, .5), () => {
    const u = x + size * 95, v = y + size * 12;
    leader(c, u + 21, v, 677, v + 17);
    say(c, tr("抗生素", "Antibiotic"), 692, v + 17, { size: 29, weight: 680, align: "left" });
  });
}
