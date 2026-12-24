// A slip for each battery, one book for the cell. Then do the same sums
// for two cells of equal diameter, as in sims/powergene.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus } from "../cells";
import { blue, edge, oval, pale, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { atp } from "../membrane";
import { dnaThread, protein } from "../molecules";
import { arms } from "./battery-arms";

const { sin, cos, PI } = Math;
const amber = mix(C.energy, C.proton, .38);
const ink = mix(C.proton, C.ink, .54);

export function paint(c: Pen, t: number, m: Moments) {
  const hunt = ease(t, m("arms"), .75);
  if (hunt < 1) {
    const day = m("indoors", "少抄了那么多书", "All that copying");
    const liver = m("indoors", "你肝里的一个细胞", "One cell in your liver");
    const dusk = ease(t, liver, 1.25), dawn = ease(t, day, 1.65);
    if (dusk < 1) indoors(c, t, m, liver);
    if (dusk > 0 && dawn < 1) dissolve(c, dusk, p => city(p, t, m, liver));
    if (dawn > 0) dissolve(c, dawn, p => compare(p, t, m));
  }
  dissolve(c, hunt, p => arms(p, t, m));
}

// Apply opacity to the whole painting once. Individual layers would
// otherwise show up through the paper as the night sky fades away.
function dissolve(c: Pen, k: number, paint: (p: Pen) => void) {
  if (!k) return;
  if (k === 1) return paint(c);
  const frame = cached("dissolve", () => plate(W, H, () => {}));
  const p = frame.getContext("2d")!;
  p.save();
  p.setTransform(frame.width / W, 0, 0, frame.height / H, 0, 0);
  paint(p);
  p.restore();
  faded(c, k, () => c.drawImage(frame, 0, 0, W, H));
}

// One mitochondrion stays broadside for the close-up. The others flow
// in from the edges of the cytoplasm and come to rest around the nucleus.
const places = [
  [154, 0, 101, 0], [-166,-36,77,-1.16], [-103,119,85,.49], [48,-133,79,.38],
  [128,105,74,-.69], [-66,-140,78,-.18], [175,-86,63,.85], [-191,55,64,1.06],
  [34,137,87,-.26], [-220,-16,55,-1.5], [-143,-107,51,-.55], [192,64,62,-.87],
  [89,-77,63,-.28], [-52,169,56,.19], [74,83,59,.92],
];

function indoors(c: Pen, t: number, m: Moments, liver: number) {
  const at = (zh: string, en: string) => m("indoors", zh, en);
  const start = at("电池，搬进了屋里", "The batteries"), each = at("每个电池", "Each one");
  const note = at("只带一张小纸条", "just a slip of paper"), genes = at("三十七个基因", "thirty-seven genes");
  const parts = at("别的零件", "The other parts"), open = at("那本大书", "the big book");
  const share = at("不用每个电池", "so no battery");
  const close = during(t, each - .5, share + 1.95, 1.95);
  const drift = ease(t, liver, 1.32);
  const zoom = 1 + 1.67 * close - .1 * drift;
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, (55 + 11 * (1 - ease(t, parts, 1.7))) * close + 123 * drift, 4, zoom, () => {
    for (const [x,y] of [[-450,-260],[454,237],[-393,331],[437,-338]])
      animalCell(c, x, y, 455, { t: .26 * t + x, alpha: .22 });
    animalCell(c, 0, 0, 540, { cut: 0, t: .35 * t });
    const paper = ease(t, note, .73), detail = ease(t, genes, .48);
    const book = ease(t, open, .78);
    library(c, -26, 0, 162, t, book, 0);
    for (let i = places.length - 1; i >= 0; i--) {
      const [x,y,size,angle] = places[i];
      const arrive = ease(t, start + i * (each - start - .9) / places.length, 1.07);
      const a = angle + .09 * sin(.74 * t + i * 9) - .38 * (1 - arrive);
      const focus = i === 0 ? 1 : 1 - .93 * close;
      const entry = Math.atan2(y, x) + .43;
      const u = lerp(221 * cos(entry), x, arrive) + 2.2 * sin(.72 * t + i * 5);
      const v = lerp(179 * sin(entry), y, arrive) + 2 * cos(.65 * t + i * 4);
      faded(c, arrive * focus, () => {
        mitochondrion(c, u, v, size * (.62 + .38 * arrive), { t: t + i, angle: a });
        faded(c, paper, () => {
          const expand = i ? 0 : close * paper * (1 - ease(t, share, 1));
          // The little loop in cells.ts follows the bend of the matrix.
          const dx = -.3344 * size, dy = .0068 * size * (-3.5 + 1.2 * sin(t + i));
          const px = u + dx * cos(a) - dy * sin(a), py = v + dx * sin(a) + dy * cos(a);
          const sx = px + 25 * expand, sy = lerp(py, v - 55, expand);
          const w = .41 * size + expand * 45;
          if (expand > 0) line(c, `M${px} ${py}L${sx} ${sy}`, C.ink, .72);
          slip(c, sx, sy, w, expand);
          if (expand > .7) say(c, tr("37 个基因", "37 genes"), sx, sy + 2,
            { size: 12.6, weight: 700, alpha: detail * ease(expand, .72, .28), halo: false });
        });
      });
    }
    // The parts arrive from outside the nucleus, at several batteries in turn.
    for (let i = 0; i < 7; i++) {
      const [x,y] = places[[0,0,0,3,4,2,1][i]];
      const a = Math.atan2(y, x + 26), k = clamp((t - open - .43 - i * .39) / 1.24);
      const d = lerp(89, Math.hypot(x + 26, y) - (i < 3 ? 42 : 20), k), bend = (i % 2 ? 1 : -1) * 15 * sin(k * PI);
      protein(c, -26 + d * cos(a) - bend * sin(a), d * sin(a) + bend * cos(a), 17,
        { t, alpha: during(k, 0, 1, .24) });
    }
  });
}

function slip(c: Pen, x: number, y: number, w: number, open: number) {
  c.save();
  c.translate(x, y);
  c.scale(w / 100, w / 100);
  c.rotate(.09 * (open - 1));
  const leaf = new Path2D("M-50-28Q-8-34 33-29L49-14L51 28Q7 23-48 30Z");
  fill(c, leaf, C.paper);
  line(c, leaf, C.ink, 3 - 2 * open);
  fill(c, "M33-29L33-12L49-14Z", C.line);
  line(c, "M33-29L33-12L49-14", C.ink, 1.5);
  faded(c, 1 - open, () => line(c, "M-36-13H19M-36 0H34M-36 13H24", C.inkSoft, 4));
  faded(c, open, () => line(c, "M-40-19Q-9-22 21-20M-38 19Q-2 15 40 18", C.muted, 1.1));
  c.restore();
}

function library(c: Pen, x: number, y: number, size: number, t: number, open: number, thick: number) {
  nucleus(c, x, y, size, { t: .44 * t });
  faded(c, open, () => {
    fill(c, oval(x, y, size * .395), wash(C.water, .84));
    const w = size * (.62 + thick * .085);
    if (thick) for (let j = 4; j > 0; j--)
      c.drawImage(volume(), x - w * .55, y - w * (.39 - .025 * (j - 2) * thick), w * 1.1, w * .78);
    c.drawImage(volume(), x - w * .55, y - w * (.39 + .05 * thick), w * 1.1, w * .78);
  });
}

function volume() {
  return cached("volume", () => plate(280, 200, p => nucleus(p, 140, 100, 255, { book: 1 })));
}

// A thousand lit folds on dark cytoplasm. Stagger the bands of light so
// that neither the grain nor the positions change while the cell lights up.
function city(c: Pen, t: number, m: Moments, liver: number) {
  const light = m("indoors", "有一千多个", "over a thousand");
  c.drawImage(ground("night"), 0, 0, W, H);
  c.save();
  c.translate(346, 264);
  animalCell(c, 0, 0, 535, { shape: "liver", cut: 0, t: t * .28, alpha: .17 });
  for (let band = 0; band < 4; band++) {
    const on = ease(t, liver + .32 + .25 * band, 1);
    faded(c, on * (.86 + .14 * sin(1.9 * t + 1.4 * band)), () => {
      c.drawImage(lights(band), -251, -222, 502, 444);
    });
  }
  library(c, 0, 0, 142, t, 1, 0);
  c.restore();
  const style = { halo: false, color: C.paper, weight: 600 };
  say(c, tr("肝细胞", "Liver cell"), 749, 164, { ...style, size: 31 });
  const count = ease(t, light, .68);
  say(c, "1,000+", 749, 242, { ...style, size: 68, weight: 750, color: pale(C.energy, .44), alpha: count });
  say(c, tr("线粒体", "mitochondria"), 749, 304, { ...style, size: 27, alpha: count });
}

function lights(band: number) {
  return cached(`lights-${band}`, () => plate(502, 444, p => {
    const random = brushRandom(6712);
    const lamp = cached("lamp", () => plate(38, 26, q => {
      bloom(q, 19, 13, 16, 12, C.energy, .18, 7);
      bloom(q, 19, 13, 11, 7, C.proton, .52, 8);
      mitochondrion(q, 19, 13, 13);
      line(q, "M14 14Q15 10 16 13T18 13T20 13T22 13T24 12", pale(C.energy, .92), 1.8);
    }));
    p.translate(251, 222);
    // Narrow darker channels part the pools of light.
    for (let i = 0; i < 1080; i++) {
      const a = 2.399963 * i + .045 * random();
      const r = Math.sqrt(.166 + .77 * i / 1080) + .032 * (random() - .5);
      const x = 212 * r * cos(a), y = 194 * r * sin(a);
      const k = .38 + .8 * random() ** 1.7, tilt = a + 3 * (random() - .5);
      if (i % 4 !== band) continue;
      p.save();
      p.translate(x, y);
      p.rotate(tilt);
      p.globalAlpha = clamp((.57 + .48 * k) * (.72 + .35 * sin(a * 6 + 9 * r)));
      p.drawImage(lamp, -19 * k, -13 * k, 38 * k, 26 * k);
      if (k > .91) dot(p, 1, -.4, 1.6, C.paper);
      p.restore();
    }
  }));
}

// powergene's draw() is private. One complete genome per π µm² of skin.
// Mitochondria occupy 20% of the volume, with five small DNA rings apiece.
// Keep 1× fixed at the 20 µm bacterium in each row as both cells grow.
function budget(diameter: number) {
  const skin = PI * diameter ** 2;
  const count = Math.floor(.2 * PI * diameter ** 3 / 6 / .5);
  return {
    count,
    membrane: [skin / (PI * 400), count * 8 / (PI * 400)],
    genes: [Math.round(skin / PI) / 400, (20000 + count * 5 * 37) / (4000 * 400)],
  };
}

function compare(c: Pen, t: number, m: Moments) {
  const i = (zh: string, en: string) => m("indoors", zh, en);
  const b = (zh: string, en: string) => m("bigcell", zh, en);
  const energy = i("省下来的能量", "may be what pays"), bigger = i("更大的细胞", "a bigger cell");
  const thick = i("更厚的书", "a thicker book"), debate = i("这笔账怎么算", "How to do the sums");
  const pair = b("把两种活法", "Put the two ways"), equal = b("放到一样大", "at the same size");
  const measure = b("二十微米宽", "twenty micrometers");
  const skin = b("电池膜铺在外皮上", "the battery membrane lies"), copies = b("每一块旁边", "every patch of it");
  const inside = b("电池放在屋里", "the batteries are indoors"), total = b("一共一千六百多个", "more than sixteen hundred");
  const area = b("右边的电池膜", "The one on the right"), ten = b("十倍还多", "over ten times");
  const genes = b("可要抄的基因", "But it only has to"), fifth = b("只有左边那个细胞", "about a fifth");
  const grow = b("地方越大", "And the bigger the cell");

  c.drawImage(ground(), 0, 0, W, H);
  const two = ease(t, pair, Math.min(2.25, equal - pair + .85));
  const chart = ease(t, area, 1.55), growth = ease(t, grow, clamp(m("arms") - grow - 1.5, .7, 1.28));
  const r = lerp(lerp(176 + 72 * ease(t, bigger, 1.2), 175, ease(two, 0, .8)), 76 + 38 * growth, chart);
  const x = lerp(346 + 134 * ease(t, energy, 1.86) - 83 * ease(t, debate, 1.82), 706 + 32 * chart, two);
  const y = lerp(259, 142, chart);
  const diameter = 20 + 10 * growth;
  const stats = budget(diameter);
  const together = ease(two, .73, .26);

  faded(c, together, () => {
    c.save();
    c.translate(254 - 32 * chart, y);
    skinCell(c, t, r, ease(t, skin, 1.3), ease(t, copies, 1.42));
    c.restore();
  });
  c.save();
  c.translate(x, y);
  c.scale(r / 175, r / 175);
  const body = oval(0, 0, 175);
  surface(c, body, 178, 178, pale(C.membrane, .82));
  rim(c, body, C.membrane, 3.1);
  const show = 1 - ease(t, pair, 1.36) + ease(t, inside, 1.12);
  const stack = ease(t, inside + .42, Math.max(.75, total - inside - .32));
  const binding = during(t, thick, pair + 1, .93);
  const size = 119 + binding * 33;
  library(c, 0, 0, size, t, 1, binding);
  faded(c, together * (1 - ease(t, inside, .4)), () => parts(c, t, 175));
  stores(c, t, show, stack, binding);
  c.restore();

  for (const sign of [-1, 1]) {
    faded(c, during(t, energy, bigger + 1.15, .54), () => {
      const outward = ease(t, energy, Math.max(1.35, bigger - energy + .8));
      atp(c, x + sign * (r * .6 + 22 * outward), y - sign * 44 * outward, 20);
    });
  }
  say(c, tr("一种猜想", "A hypothesis"), 782, 259,
    { alpha: during(t, debate + 1.14, pair), size: 31, weight: 600 });
  const dimensions = during(t, equal, skin + .18);
  for (const u of [254, x]) {
    faded(c, dimensions, () => {
      for (const side of [-1, 1]) {
        const arm = `M${u + side * r} 69V53H${u + side * 60}`;
        drawn(c, arm, r - 60 + 16, ease(t, equal, measure - equal), C.inkSoft, 1.9);
      }
      say(c, tr("20 微米", "20 µm"), u, 51, { size: 30, weight: 680, alpha: ease(t, measure, .4) });
    });
  }
  const label = { weight: 600, size: 24 };
  say(c, tr("细菌", "Bacterium"), 254, 458, { ...label, alpha: ease(two, .81, .19) * (1 - ease(t, area)) });
  say(c, tr("有核细胞", "Cell with a nucleus"), 706, 458,
    { ...label, alpha: ease(two, .81, .19) * (1 - ease(t, total - .42, .42)) });
  say(c, tr("图中 1 个代表约 20 个", "1 shown ≈ 20 mitochondria"), 706, 49,
    { alpha: during(t, total, area + .8), size: 22, weight: 600, color: ink });
  say(c, tr(`${stats.count.toLocaleString("en")} 个线粒体`, `${stats.count.toLocaleString("en")} mitochondria`), 706, 457,
    { alpha: during(t, total, area + .55), weight: 700, size: 30, color: ink });
  faded(c, ease(t, area + 1.04, .5), () => {
    say(c, tr(`${Math.round(diameter)} 微米`, `${Math.round(diameter)} µm`), 480, 146, { size: 30, weight: 650 });
    pairOfBars(c, 302, stats.membrane, ease(t, ten, .82), true);
    faded(c, ease(t, genes, .56), () => pairOfBars(c, 418, stats.genes, ease(t, fifth, .69), false));
  });
}

// Small proteins drift through the cytoplasm of both cells.
function parts(c: Pen, t: number, r: number) {
  for (let i = 0; i < 10; i++) {
    const a = i * PI / 5 + .13 * sin(t * .59 + i);
    const d = r * (.68 + .14 * cos(i * 7.8 + t * .78));
    protein(c, d * cos(a), d * sin(a), 19 + 5 * sin(9 * i), { t, alpha: .74 });
  }
}

function skinCell(c: Pen, t: number, r: number, lit: number, books: number) {
  const body = oval(0, 0, r);
  surface(c, body, r + 1, r + 1, pale(C.ok, .85));
  rim(c, body, C.membrane, 3.6);
  c.save();
  c.clip(body);
  c.imageSmoothingQuality = "high";
  const random = brushRandom(317);
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4, d = Math.sqrt(random()) * r * .75;
    const x = d * cos(a) + 6 * sin(t * .65 + i), y = d * sin(a) + 8 * cos(t * .49 + i);
    dot(c, x, y, r * (.004 + .007 * random()), wash(i % 3 ? C.machine : C.card, .4));
  }
  faded(c, 1 - ease(lit, 0, .36), () => parts(c, t + 4, r));
  // Carry the chromosome to the first patch as it becomes an instruction book.
  faded(c, 1 - ease(books, 0, .36), () => {
    const move = ease(lit, .24, .76), w = r * (.39 - .22 * move);
    dnaThread(c, oval(0, -.72 * r * move, w, w * .72, .14 * sin(t)), 5, { t });
  });
  const n = 11;
  for (let j = 0; j < n; j++) {
    const a = 2 * PI * j / n - PI / 2;
    const k = clamp(3 * lit - 2 * j / n), open = clamp(3 * books - 2 * j / n);
    const arc = new Path2D();
    arc.arc(0, 0, .955 * r, a - .279, a + .279);
    faded(c, k, () => {
      line(c, arc, wash(amber, .26 + .07 * sin(2 * t + j)), .23 * r);
      line(c, arc, ink, .064 * r);
      line(c, arc, amber, .045 * r);
      line(c, arc, pale(C.energy), .014 * r);
    });
    const w = r * .363, d = r * (.84 - .124 * open);
    faded(c, open, () => {
      c.translate(cos(a) * d, sin(a) * d);
      c.rotate(.09 * sin(3 * a + .49 * t));
      c.drawImage(volume(), -w / 2, -.32 * w, w, w * .72);
      c.drawImage(volume(), -w / 2, -.39 * w, w, w * .72);
    });
  }
  c.restore();
}

// The five rings hold 22 + 19 + 16 + 14 + 11 = 82. At 20 µm, each stands
// for about 20 of the 1,675 mitochondria counted through the whole volume.
function stores(c: Pen, t: number, show: number, stack: number, binding: number) {
  const random = brushRandom(4181);
  // Leave room between neighbours before filling the two intervening rings.
  const packed = ease(stack, 0, .48);
  for (let j = 0; j < 5; j++) {
    const rest = 151 - j * 19;
    const d = rest + j * 4.5 * binding + (4 - j) * 1.75 * packed;
    const n = Math.floor(2 * PI * rest / 42);
    for (let i = 0; i < n; i++) {
      const a = (i + .3 * j) * 2 * PI / n + .012 * sin(t + j);
      const visible = j % 2 ? clamp((stack - .4) / .6) : show;
      const r = d + lerp(2, .65, packed) * sin(1.2 * t + i + j);
      const w = lerp(37, 30, packed) * (.89 + random() * .16);
      const tilt = lerp(.27, .12, packed) * sin(t * .64 + i * 2.12 + j);
      mitochondrion(c, r * cos(a), r * sin(a), w, {
        t: t + i, angle: a + PI / 2 + tilt, alpha: clamp(2 * visible - i / n),
      });
    }
  }
}

function pairOfBars(c: Pen, y: number, amounts: number[], reveal: number, membrane: boolean) {
  const hue = membrane ? amber : C.machine;
  const one = membrane ? 9 : 144;
  const title = membrane ? tr("电池膜面积", "Battery membrane") : tr("要抄的基因", "Genes to copy");
  say(c, title, 480, y, { size: 23, weight: 600 });
  for (const [i, amount] of amounts.entries()) {
    const k = i ? reveal : 1;
    if (k <= 0) continue;
    const x = i ? 738 : 222;
    const length = one * amount;
    const bar = new Path2D();
    bar.roundRect(x - .5 * length, y + 15, length * k, 28, 3);
    fill(c, bar, hue);
    grain(c, bar, .41);
    line(c, bar, edge(hue), 1.6);
    if (!membrane && !i) for (let j = 1; j < 5; j++)
      line(c, `M${x + length * (j / 5 - .5)} ${y + 15}v28`, C.paper, 3);
    say(c, amount === 1 ? "1×" : amount.toFixed(membrane && i ? 1 : 2) + "×", x, y - 17,
      { size: 38, weight: 700, alpha: k, color: membrane ? ink : blue });
  }
}
