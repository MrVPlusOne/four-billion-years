// One letter, first in the coding strand, then on a card for each copy
// of the gene. Keep the two red cards visible beside the blocked vessel.
import { tr } from "../../i18n";
import { brushRandom, dot, fill, line, type Pen } from "../../sims/illustration";
import { nucleus, redBloodCell } from "../cells";
import { oval, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dna } from "../molecules";
import { fork, glide, globin } from "../origami/sickle-art";
import { blood, parasite } from "../symbiosis/relic-art";
import { card, child, evening, knife, pair, red, shield } from "./sickle-art";
import { count } from "./sickle-map";

const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("sicklecount", zh, en);
  const a = (zh: string, en: string) => m("shield", zh, en);
  return {
    begin: m("sicklecount"), bad: q("坏的基因", "bad genes"), look: q("来看一个", "Here's one"),
    name: q("血红蛋白", "Hemoglobin"), oxygen: q("氧气", "oxygen"),
    gene: q("造它的一个基因", "One of the genes"), typo: q("写错了一个字母", "version with one letter"),
    kids: q("孩子要是", "In children"), both: q("两份都是错的", "two copies of it"),
    vessel: q("血管会", "blood vessels"), jam: q("堵住", "getting blocked"),
    treatment: q("得不到治疗", "without treatment"), loss: q("很多孩子长不大", "many of them"),
    africa: q("在非洲", "In some parts of Africa"),
    less: a("少了大约九成", "about ninety percent lower"),
    possible: a("可能是", "It may be"), enter: a("一钻进疟原虫", "the parasite gets in"),
    bend: a("就容易变形", "bends out of shape"), clear: a("被身体清走了", "the body clears"),
    gone: a("虫子也跟着没了", "parasite and all"), so: a("所以", "So the worse"),
    malaria: a("疟疾越凶", "the worse the malaria"), persist: a("这个坏基因", "the harder it is"),
    one: a("带一份，是一面", "One copy is"), shield: a("一面盾牌", "a shield"),
    two: a("带两份", "Two copies"), knife: a("是一把刀", "are a knife"),
  };
}
type Plan = ReturnType<typeof plan>;

// Dissolve whole paintings. A cell's rim and its dimples should never
// show through a second opaque cell as the magnification changes.
function dissolve(c: Pen, k: number, paint: (p: Pen) => void) {
  if (k === 1) return paint(c);
  const canvas = cached("change", () => {
    const el = document.createElement("canvas");
    el.width = c.canvas.width;
    el.height = c.canvas.height;
    return el;
  });
  const next = canvas.getContext("2d")!;
  next.setTransform(c.getTransform());
  next.lineCap = next.lineJoin = "round";
  next.clearRect(0, 0, 960, 540);
  paint(next);
  faded(c, k, () => c.drawImage(canvas, 0, 0, 960, 540));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const lens = ease(t, p.look, .89), map = ease(t, p.africa, .81);
  const slide = ease(t, Math.max(p.possible, p.less + 2), .59), family = ease(t, p.so, .84);
  if (lens < 1) {
    evening(c, t);
    const age = t - p.begin;
    dna(c, u => [-123 + u * 1206, 257 + 44 * sin(u * 5.4 + 1.76)], {
      seq: "ACTCCTGAGGAGAAG", t: .43 * (age - 1.42), twist: 1,
    });
    ring(c, 480, 213, 117, 174, ease(t, p.bad, 1.25), red);
  }
  if (lens && map < 1) dissolve(c, lens, ctx => origin(ctx, t, p));
  if (map && slide < 1) dissolve(c, map, ctx => {
    evening(ctx, t);
    count(ctx, t, m, p.less);
  });
  if (slide && family < 1) dissolve(c, slide, ctx => clearance(ctx, t, p));
  if (family) dissolve(c, family, ctx => children(ctx, t, p));
}

function origin(c: Pen, t: number, p: Plan) {
  const age = t - p.look, spelling = ease(t, p.gene, 1.01);
  const change = ease(t, p.typo, .59), kid = ease(t, Math.max(p.kids, p.typo + 2.2), .79);
  const two = ease(t, p.both, .65);
  const magnify = ease(t, p.vessel + .09, .67);
  const pan = 298 * glide(t, p.both - .32, p.vessel + .4);
  if (kid) evening(c, t, pan);
  if (kid < 1) {
    faded(c, 1 - kid, () => {
      c.drawImage(ground("water"), 0, 0, 960, 540);
      const size = 376 - 161 * spelling;
      const x = 480 + 8 * sin(age * .96), y = 255 - spelling * 113 + 5 * cos(age);
      const angle = -.32 + .065 * sin(age * 1.15);
      const oxygen = glide(t, p.oxygen, p.oxygen + 1.12);
      globin(c, x, y, size, angle, { spot: 0, release: 1 - oxygen });
      faded(c, ease(t, p.name, .5) * (1 - spelling), () => {
        line(c, "M355 336L258 389H163", C.inkSoft, 1.6);
        say(c, tr("血红蛋白", "Hemoglobin"), 159, 418, { size: 33, weight: 660 });
      });
      faded(c, ease(t, p.oxygen + .72, .5), () => {
        const sx = x + .25 * size * cos(angle), sy = y + .25 * size * sin(angle);
        const v = 110 + 24 * spelling;
        const d = `M${sx + size * .08} ${sy - 12}L722 ${v}H759`;
        line(c, d, C.paper, 5); line(c, d, C.ink, 1.7);
        say(c, tr("氧气", "Oxygen"), 827, v, { size: 29, weight: 640, color: red });
      });
      if (!spelling) return;
      const pitch = 98, y0 = 365 + 47 * (1 - spelling);
      faded(c, spelling, () => {
        // The central triplet of beta globin is GAG, changing to GTG.
        dna(c, [[39, y0 + .59 * pitch], [921, y0 + .59 * pitch]], { seq: "CCTG-GGAG", strands: ["old", null] });
        // The very card lifted out of this strand goes to the child.
        card(c, 480, y0, 92, change < .5 ? "A" : "T", Math.abs(cos(PI * change)));
      });
    });
  }
  if (!kid) return;
  const x = 460 - pan;
  const sky = glide(t, p.treatment, p.africa);
  faded(c, kid, () => {
    child(c, 3, x, 202, pan);
    card(c, lerp(480, x - 50 * two, kid), lerp(365, 153, kid), 92, "T");
    faded(c, two, () => card(c, x + 50 * two, 153, 92, "T"));
    faded(c, magnify, () => {
      const point = oval(x, 339, 7);
      const glass = oval(607, 255, 316, 195);
      line(c, `M${x} 339L248 339L367 296`, C.ink, 1.65);
      fill(c, point, red); line(c, point, C.paper, 2.2);
      c.save();
      c.clip(glass);
      c.translate(607, 255);
      c.scale(.755, .755);
      c.translate(-427, -270);
      fork(c, age, glide(t, p.jam, p.treatment + .06), glide(t, p.treatment, p.loss + .63), false);
      c.restore();
      line(c, glass, C.paper, 10);
      line(c, glass, C.ink, 2.3);
    });
    faded(c, .38 * sky, () => c.drawImage(ground("night"), 0, 0, 960, 540));
  });
}

function germ(c: Pen, t: number, x: number, y: number, w: number, inside: number) {
  c.save();
  c.translate(x, y);
  c.scale(w / 370, w / 370);
  c.rotate(.39 * (1 - inside) + .09 * sin(t));
  parasite(c, t, inside);
  c.restore();
}

// A macrophage closes around the bent cell. The two lips follow the
// outline of the pocket, which narrows as it is drawn into the cell.
function engulf(c: Pen, t: number, x: number, y: number, k: number, close: number, removed: number) {
  const colour = mix(C.membrane, C.ok, .43);
  const radius = 341 - 143 * k;
  // A cubic with both control points 48 units ahead projects 36 units
  // beyond its ends. Close that last gap as the two membranes fuse.
  const tip = 48 * (1 - close);
  const a = PI * .44;
  const extent = lerp(a, PI - Math.asin(.75 * tip / (radius + 34)), k);
  const pocket = new Path2D();
  c.save();
  c.translate(x, y);
  c.scale(1, .79);
  const u = cos(extent), v = sin(extent), outer = radius + 68;
  const rx = radius * u - tip * v, ry = radius * v + tip * u;
  const ox = outer * u - tip * v, oy = outer * v + tip * u;
  if (close < 1) {
    pocket.arc(0, 0, radius, -extent, extent);
    pocket.bezierCurveTo(rx, ry, ox, oy, outer * u, outer * v);
  }
  pocket.arc(0, 0, outer, extent, a, true);
  pocket.bezierCurveTo(outer * cos(a) + 90 * sin(a), outer * sin(a) - 90 * cos(a), 124, 348, 531, 370);
  pocket.lineTo(670, -389);
  pocket.bezierCurveTo(98, -341, outer * cos(a) + 90 * sin(a), -outer * sin(a) + 90 * cos(a), outer * cos(a), -outer * sin(a));
  pocket.arc(0, 0, outer, -a, -extent, true);
  if (close < 1) pocket.bezierCurveTo(ox, -oy, rx, -ry, radius * u, -radius * v);
  const cell = mix(C.water, colour, .38);
  surface(c, pocket, 680, 460, cell);
  rim(c, pocket, colour, 5);
  c.save();
  c.clip(pocket);
  const random = brushRandom(344);
  for (let i = 0; i < 104; i++) {
    const theta = random() * 2 * PI, d = 225 + random() * 270;
    const q = d * cos(theta) + 3 * cos(t + i), r = d * sin(theta) + 4 * sin(t + i);
    const size = 4 + 15 * random() ** 2;
    dot(c, q, r, size, wash(colour, .35));
    line(c, oval(q, r, size), wash(C.ink, .48), 1.3);
    dot(c, q - .26 * size, r + .25 * size, .46 * size, wash(C.card, .48));
  }
  nucleus(c, radius + 201, -157, 307, { t, angle: -.4 });
  c.restore();
  faded(c, close * (1 - ease(removed, .84, .16)), () => {
    const vacuole = oval(0, 0, radius * (1 - .88 * removed));
    surface(c, vacuole, radius, radius, mix(C.paper, C.membrane, .18), false);
    rim(c, vacuole, colour, 5);
  });
  c.restore();
}

function clearance(c: Pen, t: number, p: Plan) {
  const age = t - p.possible;
  blood(c, age);
  const enter = glide(t, p.enter, p.enter + .69 * (p.bend - p.enter));
  const bent = glide(t, p.bend, Math.min(p.bend + 1.04, p.clear + .08));
  // Hold the parasite in view inside the closed pocket through the
  // last phrase. Both disappear together as the next picture arrives.
  const captured = Math.min(p.gone - .24, p.clear + 1.08);
  const engulfing = glide(t, p.clear, captured);
  const close = ease(t, captured - .31, .42);
  const removed = ease(t, captured + 1.63, .7);
  const x = 515 + 9 * sin(age) - 42 * engulfing;
  const y = 271 + 7 * cos(age);
  const w = (476 - 231 * engulfing) * (1 - .88 * removed);
  const side = 1 - enter, angle = -.18 + .036 * cos(age);
  const px = w * (-.03 - .67 * side);
  const py = w * (-.01 - .36 * side - .225 * bent);
  const macrophage = ease(t, p.clear, .56);
  faded(c, macrophage, () => engulf(c, age, x, y, engulfing, close, removed));
  faded(c, 1 - removed, () => {
    c.translate(x, y);
    c.rotate(angle);
    const cell = () => redBloodCell(c, 0, 0, w, { t: age, sickle: bent });
    cell();
    const show = ease(t, p.possible + .56, .5);
    faded(c, show, () => germ(c, age, px, py, w * (.227 - .05 * enter), enter));
    // The near face crosses in front as the parasite slips under the rim.
    // Its wash and the fibre lines keep moving over the ring as the disc bends.
    faded(c, .25 * ease(enter, .15, .41), cell);
  });
  const label = ease(t, p.enter, .4) * (1 - ease(t, p.enter + 1.9, .44));
  faded(c, label, () => {
    const u = x + px * cos(angle) - py * sin(angle), v = y + px * sin(angle) + py * cos(angle);
    const d = `M152 269L${u - 36 * enter} ${v + 47 - 26 * enter}`;
    line(c, d, C.paper, 5); line(c, d, C.ink, 1.6);
    say(c, tr("疟原虫", "Malaria parasite"), 152, 291, { size: 25, weight: 660 });
  });
}

function children(c: Pen, t: number, p: Plan) {
  evening(c, t);
  const start = ease(t, p.so, .79);
  const draw = ease(t, p.persist, .84);
  const middle = ease(t, p.one, .65), end = ease(t, p.two, .6);
  const xs = [147, 368, 592, 813];
  const height = [124, 132, 159, 151];
  const age = t - p.so;
  faded(c, start * (1 - middle), () => {
    pair(c, 366, 78, 53, "A", "T");
    pair(c, 594, 78, 53, "A", "T");
    line(c, "M431 78H529", C.inkSoft, 1.8);
    drawn(c, "M480 78V144H147V174M480 144H813V174M368 144V174M592 144V174", 900, draw, C.inkSoft, 1.8);
  });
  const protect = ease(t, p.shield, .52), cut = ease(t, p.knife, .46);
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i], single = i === 1 || i === 2;
    const lit = single ? middle : i === 3 ? end : 0;
    child(c, i, x, height[i]);
    faded(c, draw, () => pair(c, x, 229, 63 + 14 * lit, i < 2 ? "A" : "T", i % 2 ? "T" : "A"));
    if (single) faded(c, protect, () => shield(c, x, 100, 79 + 10 * protect));
  }
  faded(c, ease(t, p.malaria, .66), () => {
    germ(c, age, xs[0] + 6 * sin(age), 100 + 5 * cos(1.2 * age), 104, 0);
  });
  faded(c, cut, () => knife(c, xs[3], 98, 78 + 12 * cut));
}
