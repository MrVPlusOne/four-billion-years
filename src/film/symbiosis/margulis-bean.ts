// Keep the source of the carbon and the destination of the fixed nitrogen
// in view while a single nodule opens out into a section of its tissue.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, nucleus } from "../cells";
import { edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { glucose } from "../molecules";
import { plant } from "./margulis-plant";

const rose = mix(C.selfish, C.machine, .2), leaf = mix(C.ok, C.ink, .18);
const air = mix(C.membrane, C.machine, .24), gold = mix(C.energy, C.proton, .28);

const walls = [
  "M-114-33Q-119-83-41-114Q-19-123 61-97Q109-83 113-35L98 42Q94 79 49 94Q-38 124-76 78Q-105 45-114-33Z",
  "M-223-15L-125-31Q-104 81-66 97Q-111 143-161 153L-231 63Z",
  "M-219-20L-130-38Q-122-89-63-112Q-64-166-121-184L-201-153Z",
  "M-105-197Q-55-161-55-116Q-27-130 68-101L101-161L82-205Z",
  "M74-100Q105-87 118-38L218-49L217-151L119-192Z",
  "M119-31L224-43L216 59L143 115L94 72Q111 40 119-31Z",
  "M92 77L139 120L55 224L-26 206L-33 111Q42 114 92 77Z",
  "M-60 100L-39 109L-36 210L-126 203L-160 162Q-103 140-60 100Z",
].map(s => new Path2D(s));

// As in Louisa Howard's public-domain TEM, Root-nodule01, each rod lies
// inside its own pale compartment. Fewer are shown so their rims stay clear.
const rods = [
  [-44,-82,.15,49], [20,-73,.44,50], [73,-47,1.16,45],
  [-70,-39,-.41,44], [-11,-29,-1,41], [37,-15,-.16,50],
  [70,22,1.34,42], [17,27,.57,51], [-53,13,-.49,49],
  [-50,61,.86,36], [-4,72,-.25,51],
  [-149,-64,1.43,29],[-119,-96,-.49,42],[-86,-128,-1.13,35],
  [-9,-146,-.58,42],[35,-134,-.8,38],[105,-104,.78,42],
  [138,-71,-.81,33],[145,-9,-.3,38],[132,47,1.53,46],[107,109,.86,33],
  [77,130,.54,47],[16,141,-1.33,38],[-76,138,.44,39],[-142,53,-.62,38],
  [-121,95,.47,39],[-145,4,.51,38],
];

function section(c: Pen, t: number) {
  const circle = oval(0, 0, 177);
  fill(c, circle, pale(rose, .91));
  c.save();
  c.clip(circle);
  c.drawImage(cached("nodule", () => plate(360, 360, q => {
    q.translate(180, 180);
    for (let i = 0; i < walls.length; i++) {
      const wall = walls[i];
      fill(q, wall, pale(rose, i ? .72 : .78));
      q.save();
      q.clip(wall);
      bloom(q, -64, -57, 116, 166, C.paper, .55, 56);
      bloom(q, 60, 54, 103, 122, C.selfish, .29, 36);
      grain(q, wall, .81);
      q.restore();
      line(q, wall, edge(rose), 2.4);
      line(q, wall, pale(rose, .57), 1);
    }
    for (const [x, y, a, size] of rods) {
      const gap = oval(x, y, size * .64, size * .36, a);
      fill(q, gap, pale(rose, .93));
      line(q, gap, wash(edge(rose), .68), 1.1);
    }
  })), -180, -180, 360, 360);
  for (const [x, y, angle, size] of rods) {
    bacterium(c, x + Math.sin(t + x), y + .9 * Math.cos(1.38 * t - y), size, {
      t: t + y, cut: .32, angle: angle + .043 * Math.cos(t + y),
    });
  }
  nucleus(c, 51, 67, 38, { t });
  c.restore();
  line(c, circle, C.paper, 8);
  line(c, circle, edge(rose), 2.3);
}

type Point = [number, number];
function route(c: Pen, t: number, start: number, a: Point, b: Point, d: Point, color: string,
  mark: (x: number, y: number, angle: number) => void) {
  const at = (u: number): Point => {
    const axis = (i: number) => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * b[i] + u * u * d[i];
    return [axis(0), axis(1)];
  };
  const age = t - start;
  faded(c, ease(age, 0, .39), () => {
    const path = new Path2D();
    path.moveTo(...a);
    path.quadraticCurveTo(...b, ...d);
    const angle = Math.atan2(d[1] - b[1], d[0] - b[0]);
    for (const sign of [-1, 1]) {
      path.moveTo(...d);
      path.lineTo(d[0] - 18 * Math.cos(angle + sign * .52), d[1] - 18 * Math.sin(angle + sign * .52));
    }
    line(c, path, wash(C.paper, .93), 9);
    line(c, path, color, 4.3);
    for (let i = Math.floor(age / 1.06); i >= 0; i--) {
      const k = clamp((age - i * 1.06) / 1.11);
      faded(c, Math.min(k * 9, 1, (1 - k) * 8), () => mark(...at(k), k * 2.4 + i));
    }
  });
}

function trade(c: Pen, t: number, m: Moments) {
  const take = m("beans", "空气里的氮", "take nitrogen");
  const give = m("beans", "做成肥料", "make it into fertilizer");
  const feed = m("beans", "豆子管它们吃饭", "And the plant feeds them");
  route(c, t, take, [855, 80], [771, 105], [743, 207], air, (x, y, angle) => {
    for (const s of [-1, 1]) {
      const a = x + 8 * s * Math.cos(angle), b = y + 8 * s * Math.sin(angle);
      dot(c, a, b, 10, edge(air));
      dot(c, a, b, 8, pale(air, .23));
    }
  });
  route(c, t, give, [614, 249], [429, 234], [210, 237], leaf, (x, y, angle) => {
    const seed = oval(x, y, 11, 8, angle);
    fill(c, seed, C.ok);
    line(c, seed, edge(C.ok), 2);
  });
  route(c, t, feed, [355, 58], [521, 38], [645, 189], gold, (x, y) => glucose(c, x, y, 28, { t }));
  const style = { size: 26, weight: 680 };
  say(c, tr("空气里的氮", "Nitrogen in the air"), 769, 49,
    { ...style, color: edge(air), alpha: ease(t, take, .42) });
  say(c, tr("肥料", "Fertilizer"), 420, 204,
    { ...style, color: leaf, alpha: ease(t, give, .42) });
  say(c, tr("糖", "Sugar"), 496, 116,
    { ...style, color: mix(gold, C.ink, .53), alpha: ease(t, feed, .4) });
}

export function bean(c: Pen, t: number, m: Moments) {
  const pull = m("beans", "拔一棵豆子", "Pull up a bean plant");
  const roots = m("beans", "根上有", "and you'll see");
  const lumps = m("beans", "一个一个的小疙瘩", "little lumps");
  const bacteria = m("beans", "里面的细菌", "The bacteria in there");
  const close = ease(t, bacteria - .48, 1.67);
  c.drawImage(ground(), 0, 0, W, H);
  const [x, y] = plant(c, t, pull, roots, close);
  const name = ease(t, lumps, .43);
  ring(c, x, y, 29 - 11 * close, 29 - 11 * close, name, rose);
  // The section expands to the right, so the name stays below it.
  const note = name * (1 - ease(t, bacteria + .77, .4));
  line(c, `M${x + 19} ${y + 19}l74 83`, wash(edge(rose), note), 1.8);
  say(c, tr("根瘤", "Nodule"), x + 115, y + 124, {
    size: 26, weight: 650, color: edge(rose), alpha: note,
  });
  faded(c, ease(t, bacteria, .58), () => {
    const u = ease(t, bacteria, 1.37);
    const cx = lerp(x, 704, u), cy = lerp(y, 289, u);
    line(c, `M${x + 14} ${y + 9}L${cx - 121 * u} ${cy + 118 * u}`, edge(rose), 1.6);
    c.translate(cx, cy);
    c.scale(.09 + .91 * u, .09 + .91 * u);
    section(c, t);
  });
  const label = ease(t, bacteria + 1.12, .41) * (1 - ease(t, m("beans", "做成肥料", "make it into fertilizer"), .42));
  faded(c, label, () => {
    line(c, "M528 129L593 192", leaf, 1.8);
    dot(c, 593, 192, 4.3, leaf);
    say(c, tr("细菌", "Bacteria"), 519, 105, { size: 26, color: leaf, weight: 660 });
  });
  trade(c, t, m);
}
