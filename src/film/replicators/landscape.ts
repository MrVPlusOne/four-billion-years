// Selection as mountaineering: a sheet of paper rises into hills, a crowd climbs
// the near one, and every family that sets off for the higher one dies out in the
// valley between. Two eyes own the two summits, and each was climbed on its own.
import { bloom, brushRandom, disc, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { BOTTOM, CHILD, ELSEWHERE, FOOT, live, way, type Family, type Life, type Story } from "./landscape-crowd";
import { NEAR, PEAK, height, land, type Eye, type Land, type Point, type Weather } from "./landscape-terrain";
import { BALL, R, eye, type Design } from "./landscape-eyes";
import { fish, reef } from "./eye-art";

let story: Story | undefined;
/** The octopus's line, which has nothing to do with ours. */
const OTHER = mix(C.membrane, C.paper, .24);

const SIZE = .033;
/**
 * Everyone alive, from far to near. A child slides out of its parent in `pace` seconds,
 * and the dead shrink and pale. While we `follow` some families the others step back.
 */
function people(c: Pen, g: Land, t: number, lives: Life[], ink: string, { crowd = 1, size = SIZE, pace = .38, follow = 0, families = [] as Family[] }) {
  const full = cached(`climber-${ink}`, () => disc(ink)), grey = cached("climber-dead", () => disc(mix(C.dead, C.paper, .2)));
  const pale = cached(`climber-pale-${ink}`, () => disc(mix(ink, C.paper, .62)));
  const all: { x: number; y: number; r: number; d: number; dead: number; seen: number; kin: boolean }[] = [];
  lives.forEach((l, i) => {
    if (l.born > t || l.gone < t - 1) return;
    const kin = families.some(f => f.members.has(i)), dead = clamp((t - l.gone) / (kin ? 1 : .8 * pace));
    if (dead === 1) return;
    const out = ease(t, l.born, pace), from = lives[l.parent] ?? l;
    const p = g.place(lerp(from.x, l.x, out), lerp(from.z, l.z, out), SIZE * .8);
    // Those whose number we count show through the ridge, or the number would seem wrong.
    const seen = Math.max(kin ? follow : 0, g.seen(g.place(lerp(from.x, l.x, out), lerp(from.z, l.z, out), SIZE * .3)));
    if (seen < .05) return;
    all.push({ x: p.x, y: p.y, d: p.d, r: Math.max(2.6, size * p.k) * (.55 + .45 * out) * (1 - .45 * dead) * (kin ? 1 + .3 * follow : 1), dead, seen, kin });
  });
  all.sort((a, b) => follow && +a.kin - +b.kin || b.d - a.d);
  for (const p of all) faded(c, crowd * Math.min(1, p.seen * 1.4) * (p.dead ? (p.kin ? 1 : .55) * (1 - p.dead) : 1), () => {
    c.drawImage(p.dead > 0 ? grey : full, p.x - p.r, p.y - p.r, 2 * p.r, 2 * p.r);
    if (!p.kin && !p.dead && follow > 0) faded(c, follow, () => c.drawImage(pale, p.x - p.r, p.y - p.r, 2 * p.r, 2 * p.r));
  });
}

/** Where a family is, smoothed so that what points at it glides. */
function whereabouts(lives: Life[], f: Family, t: number) {
  let x = 0, z = 0, n = 0;
  t = Math.min(t, f.end);
  for (const i of f.members) {
    const l = lives[i], w = Math.max(0, Math.min(l.gone, t + .8) - Math.max(l.born, t - .8));
    x += w * l.x; z += w * l.z; n += w;
  }
  return { x: x / n, z: z / n };
}

/** A family's name with a line to where it is, and what became of it, in large type. */
function tally(c: Pen, g: Land, t: number, lives: Life[], f: Family, name: string, x: number, y: number, alpha: number, facts: [words: string, alpha: number][]) {
  const at = whereabouts(lives, f, t), p = g.place(at.x, at.z, SIZE), away = Math.hypot(p.x - x, p.y - y - 34), k = 1 - 24 / away;
  faded(c, alpha, () => {
    faded(c, 1 - ease(t, f.end, .5), () => line(c, `M${lerp(x, p.x, 34 / away)} ${lerp(y + 34, p.y, 34 / away)}L${lerp(x, p.x, k)} ${lerp(y + 34, p.y, k)}`, C.ink, 2.2));
    say(c, name, x, y - 40, { size: 28, weight: 650 });
    for (const [words, alpha] of facts) say(c, words, x, y + 4, { size: 40, weight: 700, color: C.selfish, alpha });
  });
}

/** What a dot is, with a thin line to it. */
function animal(c: Pen, x: number, y: number, dx: number, dy: number, alpha: number) {
  faded(c, alpha, () => {
    line(c, `M${x + 9} ${y + 9 * dy / dx}L${x + dx - 6} ${y + dy}`, C.ink, 1.8);
    say(c, tr("一个小点，一只动物", "each dot is one animal"), x + dx, y + dy, { size: 28, weight: 650, align: "left", color: C.selfish });
  });
}

/** Move between views, settling at each. */
function glide(t: number, ...stops: [number, Eye][]): Eye {
  const go = (key: keyof Eye) => through(t, ...stops.map(([at, e]): [number, number] => [at, e[key]]));
  return { x: go("x"), y: go("y"), z: go("z"), yaw: go("yaw"), horizon: go("horizon") };
}

const SHEET: Eye = { x: .4, y: 6.6, z: -2.9, yaw: 0, horizon: -372 };
const HILLS: Eye = { x: .3, y: 4.3, z: -2.2, yaw: 0, horizon: -8 };
const FIRST: Eye = { x: -1.8, y: 1.5, z: 3, yaw: 0, horizon: -70 };
const CLIMB: Eye = { x: -1.2, y: 1.9, z: 1.7, yaw: 0, horizon: 90 };
/** Both summits left of where the choices will open. */
const BEYOND: Eye = { x: -2.2, y: 2.5, z: -1.5, yaw: .3, horizon: 160 };
const SLOPE: Eye = { x: .55, y: 2.75, z: 2.35, yaw: -.22, horizon: -140 };
const OWNERS: Eye = { x: .3, y: 2.6, z: -.7, yaw: .02, horizon: 200 };
const APART: Eye = { x: .6, y: 2.6, z: -.9, yaw: 0, horizon: 236 };
const LAST: Eye = { x: .8, y: 2.6, z: -.3, yaw: 0, horizon: 240 };
const HOME: Eye = { x: NEAR.x, y: 1.5, z: NEAR.z - 3.2, yaw: 0, horizon: 375 };

/** Possible looks, each at its own place. The two that will own the summits stand there already. */
const PARENT: Design = { open: .46, lens: .55 };
const DESIGNS: (Point & Design)[] = [
  { x: -3.35, z: 6.4, open: 1.2, lens: 0 },
  { x: -2.6, z: 8.5, open: .85, lens: 0 },
  { ...FOOT, ...PARENT },
  { ...NEAR, open: .46, lens: 1, wires: "front" },
  { x: .7, z: 5.1, open: .28, lens: 0 },
  { ...way(BOTTOM), open: .7, lens: .35 },
  { x: -1, z: 9.7, open: .3, lens: .5 },
  { ...PEAK, open: .46, lens: 1, wires: "back" },
  { x: 3.1, z: 5.7, open: 1.1, lens: .4 },
  { x: 4.6, z: 8.1, open: .6, lens: .8 },
];
const OURS = 3, TALL = 7;

/** An eye standing at a place, `size` units of the ground high. */
function stand(c: Pen, g: Land, p: Point, d: Design, size: number, alpha = 1, lean = 0) {
  const s = g.place(p.x, p.z);
  faded(c, alpha, () => {
    c.save();
    c.translate(s.x, s.y);
    c.rotate(lean);
    c.scale(size * s.k / 150, size * s.k / 150);
    eye(c, d);
    c.restore();
  });
  return s;
}

/** The way over, inked along the ground from the near summit. */
function route(c: Pen, g: Land, from: number, to: number, alpha: number) {
  const p = new Path2D();
  for (let i = 0; i <= 80; i++) {
    const at = way(lerp(from, to, i / 80)), s = g.place(at.x, at.z, .02);
    p.lineTo(s.x, s.y);
  }
  faded(c, alpha, () => {
    c.save();
    line(c, p, wash(C.paper, .75), 7);
    c.setLineDash([2, 9]);
    line(c, p, C.ink, 4);
    c.restore();
  });
}

const sky = () => cached("landscape-sky", () => plate(W, 540, c => {
  c.fillStyle = C.paper;
  c.fillRect(0, 0, W, 540);
  const all = new Path2D();
  all.rect(0, 0, W, 540);
  for (const [x, y, rx, ry, a, seed] of [[180, 40, 330, 80, .1, 3], [640, 20, 380, 80, .13, 14], [880, 150, 240, 70, .07, 9], [400, 170, 300, 50, .05, 31]])
    bloom(c, x, y, rx, ry, mix(C.membrane, C.ok, .15), a, seed);
  bloom(c, 420, 120, 190, 34, C.paper, .5, 71);
  grain(c, all, .1);
}));

/** What the eye reports: a blue line with a piece missing, which a brush paints in. */
function seenLine(c: Pen, x: number, y: number, half: number, gap: number, k: number) {
  for (const s of [-1, 1]) {
    const bar = new Path2D(`M${x + s * gap} ${y - 7}Q${x + s * half * .5} ${y - 8} ${x + s * half} ${y - 6.5}V${y + 6.5}Q${x + s * half * .5} ${y + 8} ${x + s * gap} ${y + 7}Z`);
    fill(c, bar, C.membrane);
    grain(c, bar, .5);
  }
  if (k <= 0) return;
  const from = x - gap - 16, to = lerp(from, x + gap + 16, k);
  c.save();
  c.beginPath();
  c.rect(from, y - 20, to - from, 40);
  c.clip();
  const random = brushRandom(17);
  for (let i = 0; i < 15; i++) {
    const v = y + (i - 7) * 1.25;
    line(c, `M${from + 9 * random()} ${v}C${x - 20} ${v + 2 * random()} ${x + 18} ${v - 2 * random()} ${x + gap + 7 + 9 * random()} ${v}`, wash(mix(C.membrane, C.water, .3 * random()), .62), 2.1);
  }
  c.restore();
  faded(c, 1 - ease(k, .9, .1), () => {
    c.save();
    c.translate(to, y);
    c.rotate(.5);
    fill(c, "M-1 7Q-9-8-5-22H7Q10-8-1 7Z", mix(C.membrane, C.ink, .15));
    fill(c, "M-6-22H8L7-42H-5Z", C.machine);
    line(c, "M-6-22H8L7-42H-5ZM-5.500-28H7.500", C.ink, 1);
    fill(c, "M-5-42H7L4-150H-1Z", mix(C.energy, C.ink, .45));
    line(c, "M-5-42H7L4-150H-1Z", C.ink, 1.1);
    c.restore();
  });
}

/** The eye with half its wires moved, brought near from its place in the valley, and beside it what it sees: from second `worse` that goes blurred. */
function halfway(c: Pen, t: number, from: { x: number; y: number; k: number }, start: number, worse: number, end: number) {
  const near = ease(t, start, .8), gone = 1 - ease(t, end - .4, .4);
  if (near * gone <= 0) return;
  faded(c, gone, () => {
    faded(c, near, () => c.drawImage(ground(), 0, 0, W, 540));
    c.save();
    c.translate(lerp(from.x, 260, near), lerp(from.y, 466, near));
    const size = lerp(1.08 * from.k / 150, 2.45, near);
    c.scale(size, size);
    eye(c, { open: .46, lens: 1, wires: "halfway", dim: .5 * ease(t, worse, 1) });
    c.restore();
    say(c, tr("翻到一半", "halfway"), 260, 52, { size: 32, weight: 650, alpha: ease(t, start + .5, .4) });
    faded(c, ease(t, start + .5, .5), () => {
      const view = new Path2D(), blur = 9 * ease(t, worse, 1.1);
      view.roundRect(480, 110, 420, 290, 8);
      c.save();
      c.clip(view);
      // The blur is measured in the frame's own pixels.
      if (blur > .05) c.filter = `blur(${blur * c.getTransform().a}px)`;
      c.drawImage(cached("landscape-reef", reef), 440, 80, 640, 360);
      fish(c, 660, 205, 1.25, 1, t);
      fish(c, 740, 310, 1.15, -1, t + .7);
      c.filter = "none";
      c.fillStyle = wash(C.dead, .3 * ease(t, worse, 1.1));
      c.fillRect(480, 110, 420, 290);
      c.restore();
      line(c, view, C.ink, 2);
      say(c, tr("它看到的", "what it sees"), 690, 80, { size: 28, weight: 650 });
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const that = m("map", "那个洞", "why can't they"), draw = m("map", "我们画一张地图", "Let's draw a map"), places = m("map", "地面上的每一个位置", "Every place on the ground");
  const higher = m("map", "越高", "The higher it is"), like = m("map", "后代跟父母差不多", "Children are almost"), move = m("map", "只能挪一小步", "only move by one small step");
  const crowd = m("landscape"), across = m("landscape", "对面，还有", "Across from it"), valley = m("valley");
  const some = m("valley", "不是没有小点", "Some of them do"), down = m("valley", "就得先下坡", "they first have to go downhill"), fewer = m("valley", "后代就比", "they leave fewer offspring");
  const feel = m("valley", "选择只看得见", "Selection only feels"), blind = m("valley", "看不见对面", "It can't see the taller");
  const stuck = m("stuck"), behind = m("stuck", "全翻到背后", "to the back of the eye"), between = m("stuck", "中间大概", "probably means crossing");
  const half = m("stuck", "翻到一半", "Generations caught halfway"), worse = m("stuck", "很可能看得更差", "might well have had worse");
  const hole = m("stuck", "好在这个洞", "The hole costs little"), learned = m("stuck", "自己补上", "the brain fills it in");
  const other = m("stuck", "那章鱼呢", "And the octopus"), apart = m("stuck", "另外进化出来", "evolved separately"), back = m("stuck", "线本来就在背后", "with the wires already in back");
  story ??= live(m);
  const self = story.lives[story.self];
  const CLOSE: Eye = { x: self.x + .28, y: self.high + .5, z: self.z - 2, yaw: 0, horizon: 105 };
  const ABOVE: Eye = { x: -.3, y: 2.3, z: 1, yaw: .1, horizon: 175 };

  const view = glide(t, [higher - .4, SHEET], [higher + 2.6, HILLS], [like + .1, HILLS], [like + 2.4, FIRST], [crowd + .2, FIRST], [crowd + 2.6, CLIMB], [across - .3, CLIMB], [across + 2.2, BEYOND],
    [valley + .2, BEYOND], [some + 1.4, SLOPE], [feel + .4, SLOPE], [feel + 1.8, CLOSE], [blind + .1, CLOSE], [blind + 2.1, ABOVE], [stuck, ABOVE], [stuck + 1.6, OWNERS], [hole - .5, OWNERS], [hole + 1.3, HOME],
    [other - .1, HOME], [other + 1.6, APART], [apart + .8, APART], [back + 1, LAST]);
  // The ground is never quite still under us.
  const near = clamp((view.z + 1) / 5);
  view.x += lerp(.16, .03, near) * Math.sin(t * .23);
  view.y += lerp(.05, .01, near) * Math.sin(t * .17 + 1);
  const rise = ease(t, higher, 2.4);
  const weather: Weather = {
    rise, soak: clamp((t - higher - .3) / 2.6), sheet: ease(t, draw, .9), grid: ease(t, draw + .2, 1.5),
    mist: .9 * ease(t, higher + 1, 2), fog: through(t, [feel + .6, 0], [feel + 1.8, 1], [stuck + .1, 1], [stuck + 1.5, 0]),
    spot: { x: self.x, z: self.z }, clear: through(t, [feel + .5, 2.4], [feel + 1.8, .95], [blind + .2, .95], [blind + 2, .75]),
    top: through(t, [blind, 6], [blind + 1.6, 1.35]), t,
  };

  c.drawImage(ground(), 0, 0, W, 540);
  faded(c, ease(t, higher, 1.5), () => c.drawImage(sky(), 0, 0, W, 540));
  const g = land(c, view, weather);

  // First our own eye, large. Then it takes its place among the others.
  const settle = ease(t, draw + .2, 1.5), away = 1 - ease(t, like + .1, .7);
  DESIGNS.map((d, i) => ({ d, i })).sort((a, b) => b.d.z - a.d.z).forEach(({ d, i }) => {
    const shown = i === OURS ? 1 : ease(t, places + .16 * i, .5);
    if (shown <= 0 || away <= 0) return;
    const s = g.place(d.x, d.z), size = lerp(1.05, .72, rise) * s.k / 150 * (.6 + .4 * shown);
    const at = i === OURS ? { x: lerp(480, s.x, settle), y: lerp(466, s.y, settle), k: lerp(2.75, size, settle) } : { x: s.x, y: s.y, k: size };
    faded(c, away * shown, () => {
      c.save();
      c.translate(at.x, at.y);
      c.scale(at.k, at.k);
      eye(c, d.wires ? { ...d, pulse: t } : d);
      c.restore();
      // As the ground lifts it, it leaves more offspring. The first dot of all is told what it is.
      const n = Math.max(1, Math.round(height(d.x, d.z) * 3.1)), kids = cached(`climber-${C.selfish}`, () => disc(C.selfish));
      for (let q = 0; q < n; q++) {
        const born = ease(t, higher + .6 + q * .14, .35), row = Math.floor(q / 5), wide = Math.min(5, n - row * 5);
        if (!born) continue;
        const r = 5 * born;
        c.drawImage(kids, at.x + (q % 5 - (wide - 1) / 2) * 12 - r, at.y - 162 * at.k - row * 12 - r, 2 * r, 2 * r);
      }
    });
  });
  // The two that will own the summits are named while the ground is flat, and keep their names as it lifts them.
  const heads = (i: number) => { const s = g.place(DESIGNS[i].x, DESIGNS[i].z); return { x: s.x, y: s.y - lerp(1.05, .72, rise) * s.k * 162 / 150, k: s.k }; };
  const mineAt = heads(OURS), tallAt = heads(TALL), kidsRoom = 22 * ease(t, higher + .5, .5), beside = ease(t, higher + .3, 1.3);
  say(c, tr("我们的眼睛", "Our eye"), mineAt.x + 12 * (1 - beside), mineAt.y - 24 - kidsRoom, { size: 30, weight: 700, alpha: ease(t, draw + 1.5, .4) * away });
  say(c, tr("没有洞的眼睛", "An eye with no hole"), tallAt.x + lerp(tr("zh", "en") === "zh" ? 90 : 135, -46, beside), tallAt.y + lerp(-24, 20, beside), { size: 30, weight: 700, align: "right", alpha: ease(t, places + 1.2, .4) * away });
  const pit = { x: 480, y: 466 + (BALL + R) * 2.75 };
  faded(c, 1 - ease(t, draw, .4), () => ring(c, pit.x, pit.y - 10, 40, 34, ease(t, that, .5)));
  const tall = during(t, higher + .4, like + .6, .5);
  if (tall > 0) {
    const s = g.place(PEAK.x + 1.5, PEAK.z - .6, 0, 0), top = g.place(PEAK.x + 1.5, PEAK.z - .6, 2.6, 0);
    faded(c, tall, () => {
      line(c, `M${s.x} ${s.y}V${top.y}M${s.x - 8} ${top.y + 13}L${s.x} ${top.y}L${s.x + 8} ${top.y + 13}`, C.ink, 2.6);
      say(c, tr("后代更多", "more offspring"), s.x, top.y - 19, { size: 26, weight: 650 });
    });
  }

  // One parent, one child nearly like it, one small step apart.
  const pair = during(t, like + .1, crowd + .7, .4);
  if (pair > 0) {
    const kid = ease(t, Math.min(like + 1.7, move - .6), .9), fold = 1 - ease(t, crowd - .45, .6), red = cached(`climber-${C.selfish}`, () => disc(C.selfish)), at = { x: lerp(FOOT.x, CHILD.x, kid), z: lerp(FOOT.z, CHILD.z, kid) };
    const a = g.place(FOOT.x, FOOT.z, SIZE * .8), b = g.place(at.x, at.z, SIZE * .8), r = SIZE * a.k;
    faded(c, pair, () => {
      if (kid > 0) stand(c, g, at, { open: .52, lens: .75 }, .43 * fold, ease(kid, 0, .5), .4 * kid);
      stand(c, g, FOOT, PARENT, lerp(.72, .43, ease(t, like, 1.6)) * fold, 1, -.36 * ease(t, like + .8, 1.2));
      if (kid > 0) c.drawImage(red, b.x - r, b.y - r, 2 * r, 2 * r);
      c.drawImage(red, a.x - r, a.y - r, 2 * r, 2 * r);
      // The eyes shrink into their dots: from here on a dot stands for one of them.
      animal(c, b.x, b.y, 104, -26, ease(kid, .7, .3) * (1 - ease(t, crowd + .1, .3)));
      faded(c, ease(t, move, .4), () => {
        const dx = (b.x - a.x) * .5, dy = (b.y - a.y) * .5, x = (a.x + b.x) / 2 + r * 1.5, y = (a.y + b.y) / 2 + r * 1.5;
        line(c, `M${x - dx} ${y - dy}L${x + dx} ${y + dy}m-14 1l14-1l-4 13`, C.ink, 3);
        say(c, tr("一小步", "one small step"), (a.x + b.x) / 2 + r * 1.5 + 20, (a.y + b.y) / 2 + r * 1.5 + 12, { size: 26, weight: 600, align: "left" });
      });
    });
  }

  const { lives, others, above, below } = story, follow = during(t, some, feel + 1, .6);
  if (t > crowd - .4) {
    const over = during(t, down - .2, feel + .9, .5);
    if (over > 0) route(c, g, .06, lerp(.06, BOTTOM, ease(t, down - .1, 1.2)), over);
    if (t > apart) people(c, g, t, others, OTHER, { size: 1.6 * SIZE, pace: .14 });
    const start = g.place(ELSEWHERE.x, ELSEWHERE.z, SIZE);
    faded(c, during(t, apart + .3, apart + 1.6, .4), () => ring(c, start.x, start.y, 30, 25, ease(t, apart + .3, .5), C.ink));
    people(c, g, t, lives, C.selfish, { crowd: 1 - during(t, feel + .7, blind + 1.3, .8), follow, families: [above, below] });
  }
  const count = during(t, some + .3, feel + 1.35, .4);
  if (count > 0) {
    // Offspring come in proportion to the height of the ground: this many below for every ten on top.
    const high = (f: Family) => { const at = whereabouts(lives, f, fewer); return height(at.x, at.z); };
    const told = ease(t, fewer, .4), gone = ease(t, below.end, .4), kids = Math.round(10 * high(below) / high(above));
    tally(c, g, t, lives, above, tr("山顶这一家", "On top"), 270, 108, count, [[tr("10 个后代", "10 offspring"), told]]);
    tally(c, g, t, lives, below, tr("下坡这一家", "Heading down"), 560, 190, count, [[tr(`${kids} 个后代`, `${kids} offspring`), told * (1 - gone)], [tr("断了", "died out"), gone]]);
  }

  // One of them, and the few steps it could take. Only the ones that go up are kept.
  const feeling = during(t, feel + 1.1, blind + .7, .4);
  if (feeling > 0) faded(c, feeling, () => {
    const a = g.place(self.x, self.z, SIZE * .8);
    story!.steps.forEach((p, i) => {
      const k = ease(t, feel + 1.2 + i * .06, .4), up = height(p.x, p.z) > self.high;
      const b = g.place(lerp(self.x, p.x, k), lerp(self.z, p.z, k), SIZE * .6), r = SIZE * .7 * b.k;
      line(c, `M${a.x} ${a.y}L${b.x} ${b.y}`, wash(C.ink, up ? .8 : .3), up ? 2.6 : 1.6);
      faded(c, up ? 1 : 1 - .85 * ease(t, feel + 1.9, .5), () => c.drawImage(cached(`climber-${C.selfish}`, () => disc(C.selfish)), b.x - r, b.y - r, 2 * r, 2 * r));
    });
  });
  faded(c, during(t, feel + .7, blind + 1.6, .4), () => {
    const a = g.place(self.x, self.z, SIZE * .8), r = SIZE * a.k;
    c.drawImage(cached(`climber-${C.selfish}`, () => disc(C.selfish)), a.x - r, a.y - r, 2 * r, 2 * r);
  });

  // The two summits and their owners.
  if (t > stuck) {
    // Both are there twice: while the voice asks for the way across, and at the end. Between, only ours.
    const asking = 1 - ease(t, hole - .4, .7), again = ease(t, other + .6, .7), wide = Math.max(asking, again), size = lerp(1.12, 1.4, again);
    const far = stand(c, g, PEAK, { ...DESIGNS[TALL], pulse: t }, size, asking ? ease(t, behind - .2, .6) * asking : again);
    const link = ease(t, between - .1, .4) * asking;
    if (link > 0) route(c, g, .1, lerp(.1, .93, ease(t, between, 1.6)), link);
    const low = way(BOTTOM), mid = stand(c, g, low, { open: .46, lens: 1, wires: "halfway", dim: ease(t, worse, 1) }, 1.08, ease(t, half - .1, .4) * asking);
    const mine = stand(c, g, NEAR, { ...DESIGNS[OURS], pulse: t }, .96, ease(t, stuck + .5, .6));
    const name = (s: { x: number; y: number; k: number }, size: number, words: string, alpha: number) =>
      say(c, words, s.x, s.y - size * s.k - 18, { size: 26, weight: 650, alpha });
    name(mine, .96, tr("我们的眼睛", "our eye"), ease(t, stuck + .8, .4) * wide);
    name(far, size, tr("线全在背后", "all wires in back"), ease(t, behind, .4) * asking);
    name(far, size, tr("章鱼的眼睛", "octopus eye"), again);
    // The taller hill is not a better eye in every way.
    faded(c, ease(t, behind + .2, .5) * wide, () => {
      line(c, "M66 142V62M57 75L66 61L75 75", C.ink, 2.6);
      say(c, tr("只比接线这一件事", "comparing only the wiring"), 90, 102, { size: 25, weight: 600, align: "left" });
    });
    halfway(c, t, mid, half + .15, worse, hole - .1);
    const k = mine.k * .96 / 150, shown = ease(t, hole + 1, .5) * (1 - ease(t, other, .5));
    if (shown > 0) {
      faded(c, shown, () => ring(c, mine.x, mine.y + (BALL + R - 5) * k, 13 * k, 11 * k, ease(t, hole + 1, .5)));
      faded(c, shown, () => seenLine(c, mine.x, 98, 270, 30, clamp((t - learned) / .9)));
      say(c, tr("看到的", "what you see"), mine.x - 270, 66, { size: 26, weight: 600, align: "left", alpha: shown });
    }
    // Its wires leave from behind its sensors.
    const q = far.k * size / 150, wires = { x: far.x + 27 * q, y: far.y + (BALL + R * .87) * q };
    faded(c, ease(t, back, .4), () => {
      line(c, `M${wires.x + 3} ${wires.y + 2}L${wires.x + 44} ${wires.y + 18}`, C.ink, 2.4);
      say(c, tr("线在背后", "wires in back"), wires.x + 52, wires.y + 22, { size: 24, weight: 600, align: "left" });
    });
  }
}
