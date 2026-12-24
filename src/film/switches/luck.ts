// Two daughters in one drop of water. Later, two colours in a single cell.
import { helix } from "../../sims/cell-illustration";
import { brushRandom, dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { blue, chromosome, field, fluorescent, light, pool, radiance, rod, subject, suspended, yellow } from "./luck-art";
import { copying, gene, machine } from "./luck-copy";

const white = { color: C.paper, halo: false, weight: 650 };
const halo = mix(C.water, light, .55);

// Both daughters show the same short stretch. The wash runs along both
// lines of type together, then stays on the gene the narrator picks out.
function sequence(c: Pen, read: number, pick: number) {
  for (const sign of [-1, 1]) helix(c, sign < 0 ? -169 : 115, 0, 54, 10, C.water);
  const letters = "ACGTAGCT";
  for (let i = 0; i < letters.length; i++) {
    const x = 28 * (i - 3.5);
    const box = new Path2D();
    box.roundRect(x - 13, -20, 26, 40, 4);
    const pass = .35 * clamp(1.3 - Math.abs(i + 2 - read * 11));
    const on = i >= 2 && i <= 5 ? Math.max(pick, pass) : pass;
    fill(c, box, mix(C.water, C.membrane, on));
    say(c, letters[i], x, 1, { size: 25, weight: 700, color: on > .61 ? C.paper : C.ink, halo: false });
  }
}

// One protein and then a whole cluster, shown once, outside both twins.
function cluster(c: Pen, x: number, y: number, t: number, build: number) {
  radiance(c, x, y, 78 + 145 * build, 78 + 132 * build, light, .42 + .52 * build);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4 + .023 * t, r = Math.sqrt(i) * 26;
    const u = i ? ease(build, i / 28, .27) : 1;
    const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
    radiance(c, px, py, 39, 39, light, .61 * u);
    dot(c, px, py, 14 * u, halo);
  }
}

function twins(c: Pen, t: number, m: Moments) {
  const together = m("twins", "它们是同胞", "They're twins");
  const split = m("twins", "前不久才分开", "that split");
  const dna = m("twins", "DNA 一样", "Same DNA");
  const food = m("twins", "吃的一样", "same food");
  const one = m("twins", "它们都有一个基因", "Both have a gene");
  const glow = m("twins", "蛋白质会发光", "a protein that glows");
  const more = m("twins", "攒得越多", "the more of it builds up");
  const ask = m("twins", "它们会一样亮吗", "Will they be");
  const result = m("noise"), bright = m("noise", "多半不一样", "one is brighter");
  const inside = m("noise", "细胞里", "Nobody in a cell");
  const zoom = ease(t, Math.max(inside, bright + 2.12), 1.54);
  const neck = ease(t, together, split - together + .23);
  const open = ease(t, split + .22, 1.4);
  const stack = ease(t, split + .72, 2.3);
  const aside = ease(t, one, 1.16) * (1 - ease(t, ask - .71, 1.05));
  const question = during(t, ask - 1, result + .8, .91);
  const back = ease(t, result, 1.38);
  const read = ease(t, dna, 1.75);
  const letters = during(t, dna, result + .68, .53);
  const lit = ease(t, bright, .7);

  faded(c, 1 - zoom, () => {
    // A few identical sugars in the liquid around them.
    const rand = brushRandom(741);
    faded(c, during(t, food, result + .56, .51), () => {
      for (let i = 0; i < 32; i++) {
        const x = 1020 * rand() - 30 + 20 * Math.cos(i + t), y = 540 * rand() + 15 * Math.sin(2 * i + t);
        c.save();
        c.globalAlpha *= (1 - clamp((x - 480) / 129) * aside) * (1 - clamp((x - 630) / 45) * question);
        const size = 6 + rand() * 6, sugar = new Path2D();
        for (let j = 0; j < 6; j++) {
          const angle = j * Math.PI / 3 + t * .46 + i;
          sugar.lineTo(x + size * Math.cos(angle), y + size * Math.sin(angle));
        }
        sugar.closePath();
        fill(c, sugar, wash(C.energy, .76));
        line(c, sugar, mix(C.energy, C.paper, .48), 1.4);
        c.restore();
      }
    });
    c.save();
    c.translate(480, 258);
    c.rotate(.24 * (1 - open));
    c.translate(-480, -258);
    for (const sign of [-1, 1]) {
      // Once the question is answered the upper sister takes the left lens.
      const span = lerp(200 + open * 28, 47 - 43 * question, stack);
      const x = 480 - 170 * aside - 6 * question + sign * lerp(span, 240, back);
      const y = 258 + sign * 114 * open * (1 - ease(t, result + .49, 1.19));
      const strength = lit * (sign === -1 ? 1 : .25);
      c.save();
      c.translate(x, y + open * Math.sin(sign + t * .72) * 3.8);
      c.rotate(.045 * Math.sin(t * .44 + sign) * open * (1 - letters));
      c.scale(1 + zoom * .12 - .065 * question, 1 + zoom * 1.52 - .065 * question);
      c.save();
      c.scale(-sign, 1);
      rod(c, strength, neck);
      c.restore();
      faded(c, (1 - .84 * letters) * (1 - .71 * lit), () => chromosome(c, t));
      faded(c, letters, () => sequence(c, read, ease(t, one)));
      c.restore();
    }
    c.restore();
    faded(c, during(t, glow, ask + .23, .48), () => cluster(c, 755, 251, t, ease(t, more, .75)));
  });
  faded(c, zoom, () => copying(c, t, m, zoom));
}

// A slightly irregular hexagonal packing. Reserve the central place for
// protein 2,001 so that every old dot stays exactly where it was.
function proteins() {
  const rand = brushRandom(241);
  const all = [];
  for (let j = -17; j <= 17; j++) {
    for (let i = -40; i <= 40; i++) {
      const x = 5.4 * (i + (j % 2) * .5 + .16 * (rand() - .5));
      const y = 4.68 * (j + .16 * (rand() - .5));
      const d = Math.hypot(Math.max(0, Math.abs(x) - 110), y);
      if (i || j) all.push({ x, y, d });
    }
  }
  return all.sort((a, b) => a.d - b.d).slice(0, 2000);
}
const many = proteins();

function numbers(c: Pen, t: number, m: Moments) {
  const large = m("noise", "两千个", "two thousand");
  const extra = m("noise", "多一个，看不出来", "one more makes");
  const unseen = m("noise", "看不出来", "makes no difference");
  const few = m("noise", "可要是一共才两个", "But if there are only two");
  const third = m("noise", "多一个，就多了", "a third makes");
  const half = m("noise", "就多了一半", "a big one");
  const pair = ease(t, few, 1.08);
  for (const small of [false, true]) {
    const plus = ease(t, small ? third : extra, .44);
    const show = ease(t, small ? half : unseen, .4);
    const y = small ? 373 : lerp(257, 141, pair);
    faded(c, small ? ease(t, few + .48, .6) : 1 - .18 * pair, () => {
      c.save();
      c.translate(304, y);
      c.scale(1.17, 1.1);
      rod(c);
      if (small) {
        radiance(c, 0, 0, 192, 93, light, .45 + plus * .22);
        for (const x of [-80, 0, 80]) faded(c, x > 0 ? plus : 1, () => {
          radiance(c, x, 0, 60, 60, light, .78);
          dot(c, x, 0, 24, halo);
        });
      } else faded(c, ease(t, large, .45), () => {
        radiance(c, 0, 0, 243, 119, light, .76);
        for (const p of many) dot(c, p.x, p.y, 1.95, halo);
        dot(c, 0, 0, 1.95 * plus, halo);
      });
      c.restore();
      const style = { ...white, size: 52 };
      say(c, small ? "2" : "2,000", small ? 734 : 775, y - 25, { ...style, align: "right", alpha: small ? 1 : ease(t, large, .42) });
      say(c, "+ 1", small ? 755 : 796, y - 25, { ...style, align: "left", alpha: plus });
      say(c, small ? "+50%" : "+0.05%", 760, y + 40, { ...style, size: 43, color: halo, alpha: show });
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground("night"), 0, 0, W, H);
  suspended(c, t);
  const count = ease(t, m("noise", "两千个", "two thousand") - .36, .76);
  const experiment = ease(t, m("twocolours"), .72);
  faded(c, 1 - count, () => twins(c, t, m));
  faded(c, count * (1 - experiment), () => numbers(c, t, m));
  faded(c, experiment, () => twoColours(c, t, m));
}

// The very same green daughters. Open the cutaway to try the other
// explanation: the brighter sister may simply have more copying machines.
function sisters(c: Pen, t: number, m: Moments) {
  const condition = m("twocolours", "身体本来就好一点", "in better shape");
  const more = m("twocolours", "机器多一点", "with more machines");
  const open = ease(t, condition, 1.42);
  const inside = ease(t, lerp(condition, more, .45), .69);
  const many = [[-108, -32], [0, -41], [108, -32], [-60, 42], [60, 42]];
  const few = [[-59, 14], [62, -14]];
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(480 + sign * 240, 260 + sign * 5 * Math.sin(t * .72));
    c.rotate(.044 * Math.sin(t * .44 + sign) * (1 - open));
    const scale = 1 + .07 * open;
    c.scale(scale, scale);
    c.save();
    c.scale(1, (1 + .31 * open) / scale);
    rod(c, sign < 0 ? 1 : .25);
    faded(c, .29 * (1 - inside), () => chromosome(c, t));
    c.restore();
    c.scale(.43, .43);
    faded(c, inside, () => {
      for (const [i, [x, y]] of (sign < 0 ? many : few).entries()) {
        const a = t * 1.4 + i * 3.7 + sign;
        machine(c, x / .43 + 6 * Math.cos(a), y / .43 + 7 * Math.sin(a), .14 * Math.cos(a), 0);
      }
    });
    c.restore();
  }
}

// Lamp area represents the amount of protein. In the final close-up each
// point in a pool of light is one arrival in the lesson's two-colour model.
function lamp(c: Pen, x: number, y: number, ink: string, r: number, count = 0, show = 0) {
  const power = clamp(r / 38, .26);
  radiance(c, x, y, 58 + 1.6 * r, 45 + 1.5 * r, ink, .24 + .58 * power);
  radiance(c, x, y, 2.2 * r, 2.2 * r, ink, .86 * power);
  pool(c, x, y, r, ink, power);
  faded(c, show, () => {
    for (let i = 0; i < count; i++) {
      const outer = i >= 6;
      const a = i * Math.PI * 2 / (outer ? count - 6 : Math.min(count, 6)) + .32 * show;
      const d = r * (outer ? .76 : count <= 6 ? .5 : .32);
      const px = x + d * Math.cos(a), py = y + d * Math.sin(a);
      dot(c, px, py, 4, wash(C.ink, .39));
      dot(c, px, py, 3.4, C.paper);
    }
  });
}

/** A cutaway shared by the proposed test and the return to one measured cell. */
function switches(c: Pen, installed: number, cyan: number, gold: number, spread = 0) {
  const radius = (n: number) => Math.sqrt(lerp(7, n, spread)) * 9;
  faded(c, cyan, () => lamp(c, -84, 29 * installed, blue, radius(subject.cyan), subject.cyan, spread));
  faded(c, gold, () => lamp(c, 84, 29 * installed, yellow, radius(subject.yellow), subject.yellow, spread));
  faded(c, installed, () => {
    c.scale(.49, .49);
    gene(c, -172, -75, 148, true);
    gene(c, 172, -75, 148, true);
  });
}

function prediction(c: Pen, t: number, m: Moments) {
  const one = m("twocolours", "在同一只细菌里", "In a single bacterium");
  const install = m("twocolours", "装上两个", "they put two identical");
  const cyan = m("twocolours", "一个管蓝光", "one for a blue light");
  const gold = m("twocolours", "一个管黄光", "and one for a yellow light");
  const ifOnly = m("twocolours", "要是全看身体", "If it were all about");
  const bright = m("twocolours", "一起亮", "bright together");
  const dim = m("twocolours", "一起暗", "dim together");
  const focus = ease(t, one - 1.22, 2.36), crowd = ease(t, ifOnly, 1.66);
  const large = ease(t, bright, .62), small = ease(t, dim, .55);
  const zoom = 4.85 ** focus;
  faded(c, 1 - focus, () => camera(c, 0, 0, zoom, () => {
    for (const [i, cell] of field.entries()) {
      if (i === 0) continue;
      c.save();
      c.translate(cell.x + 3 * Math.sin(i * 51 + t * .42), cell.y + 4 * Math.cos(i + t * .33));
      c.rotate(cell.a + .045 * Math.cos(3 * i + .35 * t));
      c.scale(cell.scale, cell.scale);
      rod(c);
      c.restore();
    }
  }));
  // The marked sites recede. All that remains visible in each cell are
  // the two lamps. Both respond to the very same change of condition.
  const size = lerp(zoom * field[0].scale, .77, crowd);
  for (const [dx, dy] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const middle = dx === 0, strong = dx === dy;
    const r = strong ? lerp(24, 48, large) : lerp(24, 15, small);
    faded(c, middle ? 1 : crowd, () => {
      c.translate(480 + dx * 364 * size, 270 + dy * 161 * size - 12 * crowd + 2 * Math.sin(t + dx + dy));
      c.rotate(middle ? field[0].a * (1 - focus) : .024 * Math.sin(t * .4 + dx));
      c.scale(size, size);
      rod(c);
      if (middle) {
        faded(c, 1 - ease(t, install), () => chromosome(c, t));
        if (crowd === 0) {
          switches(c, ease(t, install), ease(t, cyan), ease(t, gold));
          return;
        }
        faded(c, 1 - crowd, () => switches(c, 1, 0, 0));
      }
      const y = middle ? 29 * (1 - crowd) : 0;
      lamp(c, -84, y, blue, r);
      lamp(c, 84, y, yellow, r);
    });
  }
}

function measured(c: Pen, t: number, m: Moments) {
  const yellower = m("twocolours", "有的偏黄", "and some came out yellower");
  const condition = m("twocolours", "身体好坏", "The shape they were in");
  const matters = m("twocolours", "确实有一份", "did matter");
  const one = m("twocolours", "可在同一个身体里", "But even inside the same body");
  const moment = m("twocolours", "同一个时刻", "at the same moment");
  const apart = m("twocolours", "各亮各的", "went their own ways");
  const luck = m("twocolours", "纯粹是运气", "pure luck");
  const compare = during(t, Math.min(lerp(condition, matters, .8), one - 1.47), one + .84, .4);
  const focus = ease(t, one + .33, moment - one + .06);
  const separate = ease(t, apart, Math.min(1.25, luck - apart));
  camera(c, 0, 0, 4.85 ** focus, () => {
    for (const [i, cell] of field.entries()) {
      const { x, y, a, scale, ink, strength, reading } = cell;
      const dx = x + 3 * Math.sin(i * 51 + t * .42), dy = y + 4 * Math.cos(i + t * .33);
      // These two have the same colour but very different totals: 20 + 20
      // and 6 + 6. Leave both at their measured brightness as the rest recede.
      const pair = Math.abs(y) < 200 && reading.cyan === reading.yellow && (reading.cyan === 20 || reading.cyan === 6);
      const stain = reading.cyan >= reading.yellow ? ink : mix(light, ink, ease(t, yellower, .43));
      c.save();
      c.translate(i ? dx : dx * (1 - focus), i ? dy : dy * (1 - focus));
      c.rotate((a + .045 * Math.cos(3 * i + .35 * t)) * (i ? 1 : 1 - focus));
      c.scale(scale, scale);
      faded(c, 1 - focus, () => fluorescent(c, stain, strength, i, pair ? 0 : compare));
      if (pair) faded(c, compare, () => {
        const outline = new Path2D();
        outline.roundRect(-220, -106, 440, 212, 106);
        line(c, outline, C.ink, 13);
        line(c, outline, C.paper, 8);
      });
      if (i === 0) faded(c, focus, () => {
        rod(c);
        switches(c, 1, 1, 1, separate);
      });
      c.restore();
    }
  });
}

function twoColours(c: Pen, t: number, m: Moments) {
  const test = ease(t, m("twocolours", "二〇〇二年", "In two thousand and two"), .7);
  const result = m("twocolours", "有的偏蓝", "But some cells came out bluer");
  faded(c, 1 - test, () => sisters(c, t, m));
  // Cut from the prediction to the microscope. A dissolve would put the
  // expected pairs inside unrelated cells in the measured field.
  if (t < result) faded(c, test, () => prediction(c, t, m));
  else measured(c, t, m);
}
