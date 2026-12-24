// The same dose crosses the same piece of tissue twice. The surviving family
// keeps its colour and double rim through the first wash and every division.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { LESION } from "../../sims/tissue-patch";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { crumbs } from "./patrol-art";
import { cell, dead, ordinary, sites, survivor } from "./neighbours-art";

const seeds = [[-4.4, -.6], [-2.5, -2.6], [-1, -.5], [-2.4, 1.9], [1.9, -2.6], [3.3, .88], [.2, 2.4], [5, 0]];
const patch = sites.map(({ x, y, i }) => {
  const a = Math.atan2(y, x);
  const radius = Math.hypot(x / 6, y / 3.85) + .057 * Math.sin(5 * a) + .048 * Math.cos(7 * a + .8);
  const distance = Math.hypot(x - 1.25, y + .43);
  const scores = seeds.map(([u, v]) => Math.hypot(x - u, y - v));
  const family = scores.indexOf(Math.min(...scores));
  const kind = distance < 1 ? survivor : [6, 7, 8, 5, 5, 6, 7, 8][family];
  return { x, y, i, radius, kind, family, offset: Math.min(...scores) };
});
const mass = patch.filter(s => s.radius <= 1);
const surround = patch.filter(s => s.radius > 1);
const blue = mix(C.membrane, C.ink, .4);

// Start from the cells still in the field. Each wave of daughters can
// reach only the cells touching the previous wave, including on regrowth.
function spread(origins: typeof mass) {
  const reached = new Map(origins.map(s => [s.i, { parent: s.i, wave: 0 }]));
  let last = 0;
  for (const [i, { wave }] of reached) {
    for (const j of sites[i].adjacent) {
      if (patch[j].radius > 1 || reached.has(j)) continue;
      reached.set(j, { parent: i, wave: wave + 1 });
      last = wave + 1;
    }
  }
  return mass.map(({ i, x, y }) => {
    const { parent, wave } = reached.get(i)!;
    const delay = wave - 1 + .19 * (1 + Math.sin(2.13 * i));
    return (k: number) => {
      const r = wave ? ease(k * (last + .84), delay, 1.45) : 1;
      return { r, x: lerp(sites[parent].x, x, .28 + .72 * r), y: lerp(sites[parent].y, y, .28 + .72 * r) };
    };
  });
}
const regrow = spread(mass.filter(s => s.kind === survivor));

function plan(m: Moments) {
  const d = (zh: string, en: string) => m("drug", zh, en);
  return {
    start: m("drug"), inside: d("里面", "it isn't all one thing"),
    miscopy: d("它们一路抄错过来", "It has been making copying mistakes"),
    families: d("早就分成了许多家", "so by now it's many families"),
    different: d("每家都不太一样", "all a bit different"),
    first: d("用上药", "Give it a drug"), die: d("绝大多数都死了", "and most of them die"),
    shrink: d("肿瘤小了下去", "and the tumor shrinks"),
    one: d("可要是碰巧有一家", "But what if one family"),
    resistant: d("本来就不怕这种药", "not to mind that drug"),
    space: d("空出来的地方", "All that empty space"),
    theirs: d("全归它了", "is now theirs"), later: d("过一阵", "After a while"),
    back: d("肿瘤又长了回来", "the tumor is back"),
    repeat: d("这一回", "and this time"), again: d("药不灵了", "the drug doesn't work"),
    evolution: d("这还是进化", "That's evolution again"),
    choice: d("这回挑它们的", "we're the ones doing the selecting"),
  };
}
type Plan = ReturnType<typeof plan>;

// A front of dissolved drug with a ragged wet edge. The little bent
// molecules and their direction stay identical on the second pass.
function dose(c: Pen, t: number, at: number, hits: number, last: number) {
  if (t < at || t > last + 1.1) return;
  const front = lerp(-190, 170, clamp((t - at) / (hits - at)))
    + 985 * clamp((t - hits) / (last - hits));
  const fluid = cached("drug wash", () => plate(981, 600, p => {
    const random = brushRandom(527);
    const ripple = (y: number) => 820 - .31 * (y - 300) + 20 * Math.sin(.026 * y) + 7 * Math.cos(.09 * y);
    const edge = new Path2D();
    for (let y = 0; y <= 600; y += 2) edge.lineTo(ripple(y), y);
    const water = new Path2D(edge);
    water.lineTo(0, 600);
    water.lineTo(0, 0);
    water.closePath();
    p.save();
    p.clip(water);
    const liquid = mix(C.membrane, C.reporterA, .35);
    p.fillStyle = wash(liquid, .23);
    p.fill(water);
    for (let j = 0; j < 33; j++) {
      const y = 610 * random();
      bloom(p, ripple(y) - 360 * random() ** 2, y, 140, 95, liquid, .1, j + 1);
    }
    line(p, edge, wash(C.membrane, .59), 6);
    grain(p, water, .41);
    const drops: [number, number][] = [];
    for (let j = 0; j < 83; j++) {
      const y = 600 * random(), x = ripple(y) - 15 - 450 * random();
      if (drops.some(([u, v]) => Math.hypot(u - x, v - y) < 33)) continue;
      drops.push([x, y]);
      p.save();
      p.translate(x, y);
      p.rotate(random() * Math.PI * 2);
      p.globalAlpha = .5 + random() * .5;
      const molecule = "M-8 -4L0 3L8 -4";
      line(p, molecule, C.water, 7);
      line(p, molecule, blue, 3.6);
      dot(p, 0, 3, 3.5, blue);
      p.restore();
    }
    p.restore();
    // Only the leading band is concentrated enough to see.
    const tail = p.createLinearGradient(60, 0, 490, 0);
    tail.addColorStop(0, wash(C.water, 0));
    tail.addColorStop(1, C.water);
    p.globalCompositeOperation = "destination-in";
    p.fillStyle = tail;
    p.fillRect(0, 0, 981, 600);
  }));
  const k = ease(t, at, .35) * (1 - ease(t, last, .91));
  faded(c, k, () => c.drawImage(fluid, front - 820 + 255 * ease(t, last, .95), -30, 981, 600));
  faded(c, k, () => {
    const paper = cached("dose label", () => plate(174, 105, p => {
      bloom(p, 87, 52, 66, 32, C.paper, 1, 193);
      bloom(p, 88, 53, 57, 29, C.paper, 1, 100);
    }));
    c.drawImage(paper, 8, 8, 174, 105);
    say(c, tr("药", "Drug"), 95, 60, { color: blue, weight: 680, size: 31 });
  });
}

function colony(c: Pen, t: number, p: Plan, expand: ReturnType<typeof spread>, split: number) {
  const enter = ease(t, p.start, Math.max(1.82, p.inside - p.start + .44));
  const reveal = ease(t, p.one, 1.55) * (1 - ease(t, Math.max(p.space, p.resistant + 1.82), 1.53));
  const pitch = 48 + 2 * enter - 9 * Math.sin(enter * Math.PI) + 54 * reveal;
  const grow = .31 * clamp((t - p.theirs) / (p.later - p.theirs))
    + .69 * clamp((t - p.later) / (Math.min(p.back + .92, p.repeat - .4) - p.later));
  const mixed = .44 * clamp((t - p.miscopy) / (p.families - p.miscopy))
    + .56 * clamp((t - p.families) / (p.different - p.families));
  const label = during(t, p.resistant, Math.max(p.space + .48, p.resistant + 2.42), .42);
  faded(c, 1, () => {
    c.translate(250 + 230 * enter - 130 * reveal, 309 - 43 * enter + 40 * reveal);
    c.scale(pitch, pitch);
    const tissue = .48 * ease(t, p.start + .25, .97) * (1 - split);
    for (const { x, y, radius, i } of surround) {
      const alpha = tissue * (1 - ease(radius, 1, .69));
      faded(c, alpha, () => cell(c, x, y, 1, ordinary, i, t));
    }
    const progress = clamp((t - p.start - 1.02) / Math.max(.93, p.miscopy - p.start - .9));
    for (const [j, { i, x, y, family, kind, offset }] of mass.entries()) {
      const hit = lerp(p.die, p.shrink, .42 + (x + .31 * y) * .056);
      const die = kind === survivor ? 0 : ease(t, hit, .67);
      const shrink = kind === survivor ? 0 : ease(t, hit + .4, .84);
      const add = expand[j](progress);
      faded(c, tissue * (1 - add.r), () => cell(c, x, y, 1, ordinary, i, t));
      const dark = ease(mixed, family * .08 + offset * .046, .28);
      const alive = (1 - shrink) * clamp(add.r * 4);
      if (alive > 0) faded(c, alive, () => {
        const r = add.r * (1 - .62 * shrink);
        if (dark < 1) cell(c, add.x, add.y, r, LESION, i, t);
        faded(c, dark, () => cell(c, x, y, r, kind, i, t));
        faded(c, die, () => cell(c, x, y, r, dead, i, t));
      });
      if (t < p.first || kind === survivor) continue;
      const birth = regrow[j](grow);
      if (shrink > 0) crumbs(c, x, y, 1.03, ease(t, hit + .62, .94));
      cell(c, birth.x, birth.y, birth.r, survivor, i, t);
    }
  });
  say(c, tr("不怕这种药", "Resistant to this drug"), 480, 101, { size: 28, weight: 650, alpha: label });
}

function compare(c: Pen, t: number, p: Plan) {
  const alpha = ease(t, p.evolution + 1.46, .55);
  faded(c, alpha, () => {
    c.translate(245, 264);
    const focus = ease(t, p.choice, .68);
    for (const { x, y, kind, i } of mass) {
      faded(c, kind === survivor ? 1 : 1 - .42 * focus, () => cell(c, x * 33, y * 33, 33, kind, i, t));
    }
    ring(c, 41, -15, 60, 50, focus, C.ink);
  });
  say(c, tr("用药前", "Before treatment"), 245, 69, { size: 26, weight: 630, alpha });
  say(c, tr("长回来后", "After regrowth"), 715, 69, { size: 26, weight: 630, alpha });
}

export function growTumour(original: Uint8Array) {
  const expand = spread(mass.filter(s => original[s.i] === LESION));
  return (c: Pen, t: number, m: Moments) => {
    const p = plan(m);
    const k = ease(t, p.evolution + .36, 1.54);
    c.save();
    c.translate(480 + 235 * k, 266 - 2 * k);
    c.scale(1 - .34 * k, 1 - .34 * k);
    c.translate(-480, -266);
    colony(c, t, p, expand, k);
    c.restore();
    dose(c, t, p.first, p.die, p.shrink);
    dose(c, t, p.repeat, p.again, p.evolution);
    if (k) compare(c, t, p);
  };
}
