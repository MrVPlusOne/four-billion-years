// One zipper, weighed. Heavy food makes both old sides dark, light food makes
// every new side pale, and in the spun water each zipper floats at its weight.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { crowd } from "../membrane";
import { centrifuge, dark, strand } from "./bands-lab";

const light = 118, middle = 268, heavy = 416, pale = mix(C.electron, C.paper, .45);
const old = Array(8).fill(true), fresh = Array(8).fill(false);

/** One side of a zipper, `row` 0 above and 1 below. A growing side fills in from the left. */
function side(c: Pen, x: number, y: number, w: number, row: number, heavy: boolean, grown = 1) {
  if (grown <= 0) return;
  c.save();
  if (grown < 1) {
    c.beginPath();
    c.rect(x - w / 2 - 10, y - w, (w + 10) * grown + 5, 2 * w);
    c.clip();
  }
  strand(c, x, y, w, heavy ? old : fresh, row);
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("oldnew", zh, en);
  const spin = at("放进机器", "they spun the DNA"), sink = at("重的沉", "so that heavy sinks");
  const turn = ease(t, spin - .1, .5), settle = ease(t, sink - .45, .6);
  c.drawImage(ground("water"), 0, 0, W, H);
  if (turn < 1) faded(c, 1 - turn, () => feeding(c, t, at));
  faded(c, turn * (1 - settle), () => {
    c.drawImage(ground(), 0, 0, W, H);
    centrifuge(c, t, spin);
  });
  faded(c, settle, () => tank(c, t, at));
}

type At = (zh: string, en: string) => number;
const grains = crowd(319, 120, { x0: -20, x1: 980, y0: -20, y1: 560 });

// Inside one bacterium. What it is fed drifts in through the wall and ends up in its letters.
function feeding(c: Pen, t: number, at: At) {
  const enter = at("一九五八年", "In nineteen fifty-eight"), food = at("他们拿重的", "They fed bacteria");
  const both = at("喂到它的 DNA", "until both sides"), swap = at("换成轻的", "they switched");
  const from = at("从这时候起", "From then on"), added = at("新抄上去的", "every new letter"), round = at("抄完一遍", "After one round");
  const arrive = ease(t, enter + .5, 1.6), fed = ease(t, food + .3, .8), changed = ease(t, swap, .8);
  const zoom = lerp(.7, 1, arrive);
  faded(c, arrive, () => {
    c.translate(480, 270);
    c.scale(zoom, zoom);
    c.translate(-480, -270);
    bacterium(c, 480, 270, 830, { t, cut: 0, width: 372 });
    for (const [i, [x, y]] of grains(t * .55).entries()) {
      const r = 3.4 + i % 4;
      faded(c, .85 * fed * (1 - changed), () => dot(c, x, y, r, dark));
      faded(c, changed, () => { dot(c, x, y, r + 1, dark); dot(c, x, y, r, pale); });
    }
    // The letters fill with the heavy food one after another.
    const stained = clamp((t - both + .5) / 2.2), open = ease(t, from + .2, Math.max(1.1, added - from));
    const grown = clamp((t - added) / Math.max(1.5, round - added - .2));
    const gap = 78 * open, w = 400, y = 270;
    for (const row of [0, 1]) {
      const s = row ? 1 : -1;
      if (stained < 1) side(c, 480, y + s * gap, w, row, false);
      side(c, 480, y + s * gap, w, row, true, stained);
      if (grown) side(c, 480, y + s * gap, w, 1 - row, false, grown);
    }
  });
  const label = { size: 32, weight: 680 };
  say(c, "1958", 480, 46, { size: 48, weight: 600, serif: true, alpha: ease(t, enter + .2, .5) * (1 - ease(t, food - .3, .5)) });
  say(c, tr("重的原料", "heavy food"), 480, 44, { ...label, alpha: fed * (1 - changed) });
  say(c, tr("轻的原料", "light food"), 480, 44, { ...label, color: mix(C.electron, C.ink, .35), alpha: changed });
}

// Deeper water is denser. Everything comes to rest where the water weighs as much as it does.
const depths = () => cached("depths", () => plate(W, H, p => {
  p.drawImage(ground("water"), 0, 0, W, H);
  const shade = p.createLinearGradient(0, 0, 0, H);
  for (let i = 0; i <= 12; i++) shade.addColorStop(i / 12, wash(C.membrane, .34 * (i / 12) ** 1.4));
  p.fillStyle = shade;
  p.fillRect(0, 0, W, H);
  const random = brushRandom(77);
  for (let i = 0; i < 9; i++) bloom(p, W * random(), 200 + 380 * random(), 190, 60, C.membrane, .07, i + 4);
}));

function tank(c: Pen, t: number, at: At) {
  const sink = at("重的沉", "so that heavy sinks"), float = at("轻的浮", "and light floats"), all = at("每一条", "Every zipper");
  const rest = at("正中间", "right in the middle"), was = at("一边旧", "One side old"), is = at("一边新", "one side new");
  const again = at("再抄一遍", "They let them copy"), two = at("有两条", "Two of them");
  const lit = at("全轻了", "all light"), up = at("浮了上去", "and floated up");
  const kept = at("旧的那两边", "The two old sides"), partner = at("各自配了", "each with a new"), end = at("所以，拉链", "So the zipper");
  c.drawImage(depths(), 0, 0, W, H);
  const mark = (y: number, text: string, k: number) => faded(c, k, () => {
    c.setLineDash([5, 9]);
    line(c, `M104 ${y}H912`, wash(C.ink, .3), 1.6);
    c.setLineDash([]);
    say(c, text, 70, y, { size: 34, weight: 680 });
  });
  mark(light, tr("轻", "light"), ease(t, float, .5));
  mark(heavy, tr("重", "heavy"), ease(t, sink, .5));
  const bob = (i: number) => 3 * Math.sin(1.3 * t + 2 * i);
  // All-heavy and all-light DNA show where the two ends of the scale are.
  const w = 292, scale = 1 - ease(t, all + .1, .8);
  faded(c, scale * .8, () => {
    for (const [on, y, isOld, x] of [[sink, heavy, true, 480], [float, light, false, 480]] as const) {
      const k = ease(t, on - .25, 1.1), v = lerp(middle, y, k) + bob(x);
      faded(c, ease(k, 0, .4), () => { side(c, x, v, w, 0, isOld); side(c, x, v, w, 1, isOld); });
    }
  });
  const fall = ease(t, all - .1, Math.max(1.4, rest - all + .5));
  const open = ease(t, again + .1, .8), grown = clamp((t - again - .75) / Math.max(1.1, two - again - .5));
  const back = ease(t, two, .8), rise = ease(t, up - .15, 1.3);
  const glow = during(t, was, is, .3) + during(t, two, lit - .1, .3) + ease(t, kept, .5), new_ = during(t, is, again, .3) + during(t, partner, end + .6, .4);
  // Where the two old sides came from.
  const source = ease(t, kept + .1, .9);
  faded(c, source, () => {
    side(c, 480, heavy + bob(4), w, 0, true);
    side(c, 480, heavy + bob(4), w, 1, true);
    for (const s of [-1, 1]) drawn(c, `M${480 + s * 160} ${heavy - 8}Q${480 + s * 262} ${heavy - 18} ${480 + s * 280} ${middle + 44}`, 190, source, C.energy, 4);
  });
  const tag = (text: string, x: number, y: number, k: number) => faded(c, k, () => say(c, text, x, y, { size: 32, weight: 700 }));
  for (const [i, x] of [288, 672].entries()) {
    // The first kept the lower old side, the second the upper one. They drift in from either side and level.
    const own = i ? 0 : 1, s = i ? -1 : 1;
    // Copied again, each of the four stands in a column of its own, so that nothing is in the way of what floats up.
    const spread = ease(t, again + .1, 1), wide = lerp(w, 172, spread);
    const u = lerp(lerp(i ? 1150 : -190, x, fall), [206, 764][i], spread), v = lerp(x, [392, 578][i], spread), y = lerp(middle - 70 * s, middle, fall) + bob(i), gap = 46 * open;
    const hy = y + s * gap * (1 - back), ly = lerp(y - s * gap * (1 - back), light + bob(i + 2), rise);
    halo(c, u, hy, wide, own, glow, C.energy);
    halo(c, u, hy, wide, 1 - own, new_, C.electron);
    side(c, u, hy, wide, own, true);
    side(c, u, hy, wide, 1 - own, false, open ? grown : 1);
    if (open) {
      halo(c, v, ly, wide, .5, during(t, lit, up + 1.4, .35), C.electron);
      side(c, v, ly, wide, 1 - own, false);
      side(c, v, ly, wide, own, false, grown);
    }
    const beside = u + s * -188;
    tag(tr("新", "new"), beside, hy - s * 21, during(t, is, again));
    tag(tr("旧", "old"), beside, hy + s * 21, during(t, was, again));
  }
}

/** A soft light along one side of a zipper, or behind all of it with row .5. */
function halo(c: Pen, x: number, y: number, w: number, row: number, k: number, ink: string) {
  const v = y + (row - .5) * w * .19;
  faded(c, clamp(k), () => {
    for (const [width, alpha] of [[62, .13], [48, .2], [36, .3]]) line(c, `M${x - w / 2} ${v}H${x + w / 2}`, wash(ink, alpha), row === .5 ? width * 1.7 : width);
  });
}
