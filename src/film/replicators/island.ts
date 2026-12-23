// Chance decides who is left: a typhoon empties an atoll, one survivor carries
// a changed gene, and a computed family tree shows how it met itself again.
import { bloom, brushRandom, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { atoll, beach, canoe, cloudBank, copy, drain, dressed, dwellings, fronds, glare, glints, hibiscus, ocean, person, shoreline, tiny, typhoon, type Copies } from "./island-art";

const slate = mix(C.machine, C.ink, .3);

export function paint(c: Pen, t: number, m: Moments) {
  const ashore = m("island", "活下来的人里", "One of the survivors");
  const world = m("pingelap"), answer = m("share");
  if (t < ashore + 1) fromAbove(c, t, m, ashore);
  if (t >= ashore && t < world + .6) faded(c, ease(t, ashore, .8), () => survivors(c, t, m, ashore));
  if (t >= world && t < answer + 1) faded(c, ease(t, world, .6), () => everyone(c, t, m));
  if (t >= answer) faded(c, ease(t, answer, .7), () => descendants(c, t, m));
}

// ---- The atoll from the air ----

const PEOPLE = 1000, LEFT = 20;
let homes: ReturnType<typeof dwellings> | undefined;

/** The islanders still alive. The last of `alive` is fading, and the final twenty grow as they are left alone. */
function islanders(c: Pen, alive: number, size: number) {
  homes ??= dwellings(PEOPLE, LEFT);
  const here = new Path2D(), going = new Path2D(), n = Math.floor(alive), edge = Math.min(PEOPLE, n + Math.ceil((n - LEFT) * .12));
  for (let i = 0; i < edge; i++) tiny(i < n ? here : going, homes[i].x, homes[i].y, i < LEFT ? size : 9.5 * (.85 + .3 * (i * 7 % 10) / 10));
  c.fillStyle = wash(C.ink, .35);
  c.fill(going);
  if (size > 12) line(c, here, wash(C.paper, .9), 3);
  c.fillStyle = C.ink;
  c.fill(here);
}

function fromAbove(c: Pen, t: number, m: Moments, ashore: number) {
  const start = m("storm"), sometimes = m("storm", "有时候", "Sometimes");
  const below = m("island"), name = m("island", "叫平格拉普", "called Pingelap");
  const years = m("island", "相传", "More than two hundred"), storm = m("island", "一场台风", "a typhoon");
  const famine = m("island", "再加上饥荒", "and then a famine"), few = m("island", "只剩下", "left only");

  const zoom = through(t, [start, .6], [sometimes, .5], [sometimes + 2.2, .15], [below, .15], [below + 2.3, .98], [few, .98], [few + 1.4, 1.1], [ashore, 1.1], [ashore + .9, 1.9]);
  const cy = through(t, [below, 268], [below + 2.3, 276], [ashore, 284], [ashore + .9, 390]);
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(1 + .22 * zoom, 1 + .22 * zoom);
  c.drawImage(ocean(), -W / 2, -H / 2, W, H);
  c.restore();
  glints(c, t, 0, H, .8);

  const alive = t < storm + .9 ? PEOPLE : through(t, [famine, 240], [few + .9, LEFT]);
  const struck = t >= storm + .9;
  camera(c, 490, cy, zoom, () => {
    c.drawImage(atoll(struck), 0, 0, W, H);
    islanders(c, alive, lerp(9.5, 27, ease(t, few, .9)));
  });

  // The storm comes in from the east, and its eye stops over the island.
  const dark = through(t, [sometimes, 0], [sometimes + 1.6, .34], [below + .8, .34], [below + 2.2, 0], [years, 0], [storm + .5, .42], [famine + .8, .08]);
  c.fillStyle = wash(slate, dark);
  c.fillRect(0, 0, W, H);
  const off = through(t, [sometimes - .3, 1420], [sometimes + 2.9, 0], [years, 0], [storm + 1.2, -1500]);
  if (t > sometimes - .3 && t < storm + 1.2) {
    // Far off the storm is measured against the frame, close by against the island.
    const x = W / 2 + off, y = H / 2 - .12 * Math.abs(off) + (266 - cy) * zoom;
    faded(c, (1 - .35 * ease(t, below + 1, 1.2)) * (1 - ease(t, storm + .1, .8)), () => typhoon(c, x, y, 4500 * zoom, t));
  }
  // Then the wall of cloud goes over.
  const over = clamp((t - years - .2) / (famine + 1.3 - years - .2));
  if (over > 0 && over < 1) {
    for (const [i, h] of [1.1, 1.34, .95].entries()) {
      const x = lerp(1250 + 190 * i, -2500 - 190 * i, over);
      c.save();
      c.translate(x, -190 + 40 * i);
      c.scale(2.15, 1.9 * h);
      c.drawImage(cloudBank(), 0, 0, 960, 420);
      c.restore();
    }
    c.fillStyle = wash(slate, .36 * Math.sin(Math.PI * over));
    c.fillRect(0, 0, W, H);
    const rain = new Path2D(), rand = brushRandom(17);
    for (let i = 0; i < 150; i++) {
      const y = (rand() * 700 + t * 900) % 700 - 80, x = rand() * 1100 - .35 * y;
      rain.moveTo(x, y);
      rain.lineTo(x - 15, y + 42);
    }
    line(c, rain, wash(C.ink, .5 * Math.sin(Math.PI * over)), 1.4);
  }
  const named = ease(t, name, .5) * (1 - ease(t, years, .5));
  say(c, tr("平格拉普", "Pingelap"), 500, 226, { size: 44, weight: 600, serif: true, alpha: named });
  say(c, tr("约 20 人", "about 20 people"), 500, 226, { size: 40, weight: 600, alpha: ease(t, few + .3, .5) * (1 - ease(t, ashore, .4)) });
}

// ---- On the beach ----

/** The view over the lagoon. The nearest plants move more than the water as the view closes in. */
function shore(c: Pen, t: number, zoom: number, x = 480, y = 260) {
  camera(c, x, y, zoom, () => {
    c.drawImage(beach(), -100, -60, 1160, 660);
    c.drawImage(canoe(), 640 - 4 * Math.sin(t * .13), 190 + 1.4 * Math.sin(t * 1.3), 86, 79);
    glints(c, t, 222, 322, .9);
  });
}

function plants(c: Pen, t: number, zoom: number) {
  camera(c, 480, 260, 1 + 1.5 * (zoom - 1), () => {
    c.save();
    c.translate(1010, -48);
    c.scale(-1.05, 1.05);
    fronds(c, t);
    c.restore();
    c.save();
    c.translate(-14, 608);
    c.rotate(.012 * Math.sin(t * 1.1));
    c.drawImage(hibiscus(), -160, -290, 320, 300);
    c.restore();
  });
}

const CARRIER = 13;
/** From each parent to the child between them. */
const APART = 72;
/** The twenty: two loose rows looking out over the water, a few turned round to us. */
const group = Array.from({ length: LEFT }, (_, i) => {
  const back = i < 9, k = back ? i : i - 9, rand = brushRandom(900 + 37 * i);
  rand();
  return { x: 118 + 72 * k + (back ? 36 : 0) + 12 * (rand() - .5), y: (back ? 408 : 452) + 8 * rand(), h: (back ? 116 : 134) * (.88 + .16 * rand()), look: dressed(Math.floor(3 * rand()), [0, 1, 3, 2, 1, 0, 2, 3, 1, 3, 2, 1, 3, 0, 1, 2, 0, 3, 1, 2][i], [1, 6, 8, 10, 15, 18].includes(i)) };
});
for (const child of [10, 16, 18]) group[child].h *= .66;
group[CARRIER].h = 136;
group[CARRIER].look = 0;

/** A short label on its own piece of paper, clear of the sea behind it. */
function slip(c: Pen, words: string, x: number, y: number, color: string, alpha: number) {
  faded(c, alpha, () => {
    const wide = tr("zh", "en") === "zh" ? words.length * 32 + 26 : words.length * 15.5 + 30, tag = new Path2D();
    tag.roundRect(x - wide / 2, y - 23, wide, 46, 7);
    fill(c, tag, C.paper);
    line(c, tag, color, 1.8);
    say(c, words, x, y + 1, { size: 31, weight: 650, color, halo: false });
  });
}

function survivors(c: Pen, t: number, m: Moments, ashore: number) {
  const carried = m("island", "有人带着", "carried"), one = m("island", "只坏一份", "With one broken copy");
  const family = m("island", "两份都坏", "With two"), each = family + .5;
  const grey = m("island", "世界就", "the world turns"), bright = m("island", "强光", "bright light"), out = m("pingelap");

  const far = through(t, [ashore, 1], [one, 1.03], [one + 1.4, 1.08], [family, 1.08], [family + 1, 1.14], [grey, 1.14], [out + .5, 1.5]);
  const near = through(t, [ashore, .94], [ashore + 1, 1], [one - .2, 1], [one + 1.4, 1.75], [family, 1.75], [family + 1, 1.95], [grey, 1.95], [grey + 1.8, 2.7]);
  const him = group[CARRIER], middle = him.x + APART;
  const focus = through(t, [one - .2, 480], [one + 1.4, him.x], [family, him.x], [family + 1, middle]);
  const feet = through(t, [one - .2, 452], [one + 1.4, 492], [grey, 492], [grey + 1.8, 560]);
  const at = (x: number, y: number): [number, number] => [W / 2 + (x - focus) * near, feet + (y - 452) * near];
  shore(c, t, far, 480 - 40 * ease(t, grey, 2), 260 - 30 * ease(t, grey, 2));

  const alone = 1 - ease(t, family, .6), gone = 1 - ease(t, grey + .7, .8);
  const marked = ease(t, carried, .45);
  const stand = (x: number, y: number, h: number, look: number, copies?: Copies, alpha = 1) => person(c, ...at(x, y), h * near, look, copies, alpha);
  group.forEach((p, i) => {
    if (i !== CARRIER) stand(p.x, p.y, p.h, p.look, undefined, alone);
  });
  const him2: Copies = [false, true], her: Copies = [true, false];
  stand(him.x, him.y, him.h, him.look, undefined, gone * +(marked < 1));
  stand(him.x, him.y, him.h, him.look, him2, gone * marked);
  const arrive = ease(t, family + .1, .7);
  stand(middle + APART, him.y, him.h * .94, 1, her, arrive * gone);
  // The child gets one copy from each parent, on that parent's side.
  const small = him.h * .62, landed = [0, 1].map(i => ease(t, each + .16 * i, .75));
  stand(middle, him.y + 4, small, 0, [landed[0] >= 1, landed[1] >= 1], arrive * gone);
  for (const i of [0, 1]) {
    const k = landed[i];
    if (k <= 0 || k >= 1) continue;
    const [px, ph] = i ? [middle + APART, him.h * .94] : [him.x, him.h];
    // Each parent wears the changed copy on the side nearest the child.
    const x = lerp(px + (i ? -1 : 1) * ph * .12, middle, k), y = lerp(him.y, him.y + 4, k) - 44 * Math.sin(Math.PI * k);
    copy(c, ...at(x, y), lerp(ph, small, k) * near, i, 1);
  }
  plants(c, t, far);

  const [hx, hy] = at(him.x, him.y - him.h);
  faded(c, 1 - ease(t, one, .4), () => ring(c, ...at(him.x, him.y - him.h * .55), 46, 86, ease(t, carried + .1, .6)));
  const spoken = 1 - ease(t, grey - .1, .4);
  slip(c, tr("一份", "one copy"), hx, hy - 34, C.ink, ease(t, one + .3, .5) * spoken);
  slip(c, tr("一份", "one copy"), at(middle + APART, 0)[0], hy - 34, C.ink, arrive * spoken);
  const [bx, by] = at(middle, him.y + 4 - small);
  slip(c, tr("两份", "two copies"), bx, by - 32, C.selfish, ease(t, each + .75, .3) * gone);

  // Now look through the child's eyes.
  drain(c, bx, by + 20, ease(t, grey, 1.3));
  const quiet = m.end("island");
  glare(c, through(t, [bright - .1, 0], [bright + .8, .4], [quiet, .66], [out + .5, 1]));
  c.fillStyle = wash(C.paper, ease(t, quiet - .3, out + .6 - quiet));
  c.fillRect(0, 0, W, H);
}

// ---- One in thirty thousand ----

const COLS = 240, LINES = 125, ONE = { col: 151, row: 86 };
let crowd: Path2D[] | undefined;
const seat = (col: number, row: number): [number, number] => [(col + .5 + .25 * (row % 2 ? 1 : -1)) * W / COLS, (row + 1) * H / LINES - .4];

/** Thirty thousand people, every one of them there. */
function thirtyThousand() {
  const rand = brushRandom(88), shades = Array.from({ length: 6 }, () => new Path2D());
  for (let row = 0; row < LINES; row++) for (let col = 0; col < COLS; col++) {
    const [x, y] = seat(col, row), dx = 2.6 * (rand() - .5), dy = 2.8 * (rand() - .5), h = 3.7 + 1.5 * rand(), shade = shades[Math.floor(6 * rand())];
    if (col !== ONE.col || row !== ONE.row) tiny(shade, x + dx, y + dy, h);
  }
  return shades;
}

function everyone(c: Pen, t: number, m: Moments) {
  const start = m("pingelap"), many = m("pingelap", "三万人里", "in thirty thousand"), one = m("pingelap", "才有一个", "one person");
  const here = m("pingelap", "那在这座岛上", "What about"), answer = m("share");
  crowd ??= thirtyThousand();
  const [ox, oy] = seat(ONE.col, ONE.row);
  const back = ease(t, many - .1, 1.9), near = (9 - .5 * clamp((t - start) / 3)) ** (1 - back);
  const zoom = near * (1 + .9 * ease(t, answer, .8)), aside = clamp((1 / near - 1 / 9) / (1 - 1 / 9));
  const down = ease(t, here, 1.5), cx = lerp(ox + 8, W / 2, aside);
  const cy = lerp(oy - 3, H / 2, aside) + 296 * down + 40 * ease(t, answer, .8);
  c.fillStyle = C.paper;
  c.fillRect(0, 0, W, H);
  camera(c, cx, cy, zoom, () => {
    if (down > 0) {
      c.drawImage(ocean(), 0, H + 4, W, H);
      const coast = "M-10 552Q120 541 260 549T520 546T760 550T970 544";
      line(c, coast, mix(C.energy, C.paper, .7), 15);
      c.save();
      c.translate(0, 9);
      line(c, coast, wash(C.paper, .95), 5);
      c.restore();
      c.save();
      c.translate(236, 566);
      c.scale(.52, .52);
      c.drawImage(atoll(false), 0, 0, W, H);
      islanders(c, PEOPLE, 9.5);
      c.restore();
    }
    // From afar they pale, dark and light ones side by side, so that a crowd is still a crowd of people.
    const far = 1 - ease(Math.log(zoom), Math.log(1.3), Math.log(8.4 / 1.3));
    fill(c, new Path2D("M-10 -4H970V548H-10Z"), wash(mix(C.water, C.paper, .7), far));
    throng(c, far);
    const lit = ease(t, one, .45), body = new Path2D(), h = 4.6 + 19 * lit / zoom * back;
    tiny(body, ox, oy + (h - 4.6) * .3, h);
    if (lit > 0) line(c, body, wash(C.paper, lit), 5 / zoom);
    c.fillStyle = mix(C.ink, C.selfish, lit);
    c.fill(body);
  });
  const x = W / 2 + (ox - cx) * zoom, y = H / 2 + (oy - 2 - cy) * zoom;
  faded(c, 1 - ease(t, answer, .4), () => {
    ring(c, x, y, lerp(36, 17, back), lerp(38, 19, back), ease(t, one + .1, .6));
    // The one among them, through a glass. It stays in view while the crowd moves up.
    const seen = ease(t, Math.max(one, many + 1.2) + .1, .6), r = lerp(118, 84, down) * seen, gx = lerp(742, 790, down), gy = lerp(206, 122, down);
    if (seen > 0) {
      const a = Math.atan2(y - gy, x - gx);
      faded(c, seen, () => line(c, `M${gx + r * Math.cos(a)} ${gy + r * Math.sin(a)}L${x - 19 * Math.cos(a)} ${y - 19 * Math.sin(a)}`, C.selfish, 2.4));
      const glass = new Path2D();
      glass.arc(gx, gy, r, 0, 7);
      fill(c, glass, C.paper);
      c.save();
      c.clip(glass);
      c.translate(gx, gy + r * .55);
      c.scale(r / 5.2, r / 5.2);
      c.translate(-ox, -oy);
      throng(c, .72);
      const body = new Path2D();
      tiny(body, ox, oy, 5.6);
      line(c, body, C.paper, .5);
      fill(c, body, C.selfish);
      c.restore();
      line(c, glass, C.selfish, 3.4);
    }
    const lx = lerp(330, 300, down), ly = lerp(236, 122, down);
    if (seen > 0) bloom(c, lx, ly, 200, 54, C.paper, .95 * seen, 9);
    if (seen > 0) bloom(c, lx, ly, 190, 44, C.paper, .9 * seen, 4);
    say(c, "1 / 30,000", lx, ly, { size: 60, weight: 700, color: C.selfish, alpha: seen });
    say(c, tr("平格拉普", "Pingelap"), 492, 342, { size: 28, weight: 600, serif: true, alpha: ease(t, here + 1, .5) });
  });
}

/** All of them, as dark as they are close: `far` is 0 beside us and 1 when the whole crowd is in view. */
function throng(c: Pen, far: number) {
  [C.ink, C.inkSoft, mix(C.ink, C.paper, .3), mix(C.machine, C.ink, .3), mix(C.membrane, C.ink, .4), mix(C.proton, C.ink, .45)]
    .forEach((ink, i) => fill(c, crowd![i], mix(ink, C.paper, far * [.5, .72, .8, .62, .66, .68][i])));
}

// ---- The family tree ----

const SIZES = [20, 24, 28, 32, 37, 41, 45], LAST = SIZES.length - 1;
const FEET = [92, 152, 210, 268, 326, 384, 460], TALL = [40, 28, 28, 28, 28, 29, 45];

interface Relative {
  row: number;
  /** Where in its row it stands. Couples stand side by side: 0 with 1, 2 with 3. */
  place: number;
  /** The person on the left of the couple it was born to, and the one on the right. */
  parents: number[];
  /** Whether the copy from each of them is the changed one. */
  copies: [boolean, boolean];
}

/**
 * Six generations from twenty founders, one of whom carries one changed copy.
 * Nobody arrives, siblings don't marry, and each child gets either copy of each
 * parent by a coin toss. As the island's story has it, the carrier had many children.
 */
function pedigree(seed: number): Relative[] {
  const random = brushRandom(seed), all: Relative[] = [];
  for (let i = 0; i < 9; i++) random();
  for (let i = 0; i < SIZES[0]; i++) all.push({ row: 0, place: i, parents: [], copies: [false, i === 9] });
  for (let row = 1; row <= LAST; row++) {
    const before = all.filter(p => p.row === row - 1), first = all.length - before.length;
    const couples = Math.floor(before.length / 2);
    const luck = Array.from({ length: couples }, () => random() + .15), total = luck.reduce((a, b) => a + b);
    const born = Array.from({ length: SIZES[row] }, (_, i) => {
      let k = 0;
      if (row === 1 && i < 7) k = 4;
      else for (let left = random() * total; k < couples - 1 && (left -= luck[k]) > 0;) k++;
      const pair = [2 * k, 2 * k + 1];
      const copies = pair.map(p => before[p].copies[+(random() < .5)]) as [boolean, boolean];
      // People marry others from nearby, though not only their neighbours.
      const home = (2 * k + 1) / before.length + (random() - .5) * (row < LAST ? .22 : .05);
      return { row, place: 0, parents: pair.map(p => first + p), copies, home };
    }).sort((a, b) => a.home - b.home);
    if (row < LAST) for (let i = 0; i + 2 < born.length; i += 2) {
      const j = born.findIndex((p, j) => j > i && p.parents[0] !== born[i].parents[0]);
      if (j > i + 1) born.splice(i + 1, 0, ...born.splice(j, 1));
    }
    born.forEach((p, place) => all.push({ row, place, parents: p.parents, copies: p.copies }));
  }
  return all;
}

// The seed was chosen for a history like the island's: the changed copy survives
// and three of the last forty-five have two of it. In most runs it is soon lost.
const tree = pedigree(201633);
const last = tree.filter(p => p.row === LAST);
const CHILD = tree.indexOf(last[18]);

/** The people one copy came down through, from a child back to the founder. */
function descent(child: number, side: number) {
  const way = [{ child, side }];
  for (let p = tree[tree[child].parents[side]], at = tree[child].parents[side]; p.parents.length;) {
    const s = p.copies[0] ? 0 : 1;
    way.push({ child: at, side: s });
    at = p.parents[s];
    p = tree[at];
  }
  return way;
}
const loop = [...descent(CHILD, 0), ...descent(CHILD, 1)];
const inLoop = (child: number, side: number) => loop.some(l => l.child === child && l.side === side);

const spotOf = (p: Relative): [number, number] => {
  const n = SIZES[p.row], step = 864 / n, paired = p.row < LAST && p.place < n - n % 2;
  return [48 + step * (p.place + .5) + (paired ? (p.place % 2 ? -1 : 1) * step * .13 : 0), FEET[p.row] + (p.row === LAST ? 3 * (p.place % 2) : 0)];
};

function strand(i: number, side: number): Path2D {
  const [x, y] = spotOf(tree[i]), [px, py] = spotOf(tree[tree[i].parents[side]]);
  const top = y - TALL[tree[i].row] - 1, x1 = x + (side ? 2.4 : -2.4), mid = (py + top) / 2;
  return new Path2D(`M${px} ${py + 1}C${px} ${mid + 6} ${x1} ${mid - 6} ${x1} ${top}`);
}
let strands: Path2D[][] | undefined;

function descendants(c: Pen, t: number, m: Moments) {
  const answer = m("share"), one = m("share", "就有一个", "one in every fifteen");
  const useless = m("share", "可没什么好处", "no benefit"), chance = m("share", "只是碰巧", "It was just chance");
  const carrier = m("share", "那二十来个人里", "one of those twenty"), closed = m("share", "后来岛上的人", "that it spread");
  const kin = m("share", "外面很少来人", "With almost nobody"), couple = m("share", "爸爸妈妈", "both parents");
  strands ??= tree.map((p, i) => p.parents.map((_, side) => strand(i, side)));

  const [hx, hy] = spotOf(tree[CHILD]);
  const past = ease(t, chance, .7), away = ease(t, closed, 1.4), close = ease(t, couple - .1, 1.8);
  const red = ease(t, one, .45);

  // Fifteen of today's islanders give way to the twenty they come from, on the same beach.
  if (away < 1) {
    shore(c, t, 1.02 + .02 * clamp((t - answer) / 9));
    const zoom = 3.05, squint = ease(t, useless - .2, .6);
    for (const [place, p] of last.entries()) {
      if (Math.abs(place - tree[CHILD].place) > 7) continue;
      const [x, y] = spotOf(p), him = p === tree[CHILD], child = !him && place % 5 === 1, h = height(p) * zoom * (child ? .68 : 1), sx = W / 2 + (x - hx) * zoom, sy = 446 + (y - hy) * zoom;
      if (!him || red < 1) person(c, sx, sy, h, him ? lookOf(p) : dressed(lookOf(p), [0, 1, 3, 2][place * 7 % 4], place % 4 === 2), undefined, 1 - past);
      if (him) person(c, sx, sy, h, lookOf(p), p.copies, red * (1 - past), squint);
    }
    say(c, tr("约 1 / 15", "about 1 / 15"), W / 2, 108, { size: 68, weight: 700, color: C.selfish, alpha: ease(t, answer + .35, .35) * (1 - ease(t, chance - .1, .4)) });
  }
  // Then the beach becomes a page with the sea all round it, and the family is drawn down it.
  const zoom = lerp(1, 1.2, close), cx = lerp(W / 2, 440, close), cy = lerp(H / 2, 262, close);
  faded(c, away, () => {
    c.drawImage(ground(), 0, 0, W, H);
    camera(c, cx, cy, zoom, () => c.drawImage(shoreline(), 0, 0, W, H));
  });
  const begun = closed + 1, pace = (kin + 1.7 - begun) / LAST;
  const grown = (row: number) => clamp((t - begun) / pace - (row - 1));
  camera(c, cx, cy, zoom, () => {
    for (const changed of [false, true]) tree.forEach((p, i) => p.parents.forEach((_, side) => {
      if (p.copies[side] !== changed) return;
      const k = clamp(grown(p.row) * 1.25);
      if (k <= 0) return;
      const chosen = changed && inLoop(i, side);
      const ink = changed ? wash(C.selfish, chosen ? 1 : lerp(.85, .22, close)) : wash(C.inkSoft, lerp(.45, .16, close));
      c.save();
      if (k < 1) c.setLineDash([320 * k, 400]);
      line(c, strands![i][side], ink, chosen ? lerp(2.4, 4.4, close) : changed ? 2.4 : 1);
      c.restore();
    }));
    tree.forEach((p, i) => {
      if (!p.row) return;
      const chosen = i === CHILD || loop.some(l => l.child === i);
      person(c, ...spotOf(p), height(p), lookOf(p), p.copies, ease(grown(p.row), .7, .3) * (chosen ? 1 : lerp(1, .38, close)));
    });
    // The founders are the twenty from the beach, moving up to the head of the page.
    for (const [place, g] of founders) {
      const p = tree[place], [x, y] = spotOf(p);
      person(c, lerp(g.x, x, away), lerp(g.y, y, away), lerp(g.h, height(p), away), g.look, p.copies, ease(t, chance + .15, .7) * (p.copies[1] ? 1 : lerp(1, .38, close)));
    }
  });
  if (away < 1) faded(c, 1 - away, () => plants(c, t, 1.02));
  const him = group[CARRIER];
  faded(c, 1 - ease(t, closed - .1, .4), () => ring(c, him.x, him.y - him.h * .55, 46, 86, ease(t, carrier, .6)));
  ring(c, W / 2 + (hx - cx) * zoom, H / 2 + (hy - 21 - cy) * zoom, 25, 36, ease(t, couple + 1.2, .7));
}

const lookOf = (p: Relative) => (tree.indexOf(p) * 7 + p.row) % 3;
const height = (p: Relative) => TALL[p.row] * (.94 + .12 * (tree.indexOf(p) * 37 % 11 / 11));
/** Where each of the twenty on the beach stands at the head of the tree, those at the back first. */
const others = group.filter((_, i) => i !== CARRIER).sort((a, b) => a.x - b.x);
const founders = [...others.slice(0, 9), group[CARRIER], ...others.slice(9)]
  .map((g, place) => [place, g] as const).sort(([, a], [, b]) => a.y - b.y);

/** The twenty at the head of the tree, where the last frame leaves them on the screen, from left to right. */
export const heads = () => [...founders].sort(([a], [b]) => a - b).map(([place, g]) => {
  const p = tree[place], [x, y] = spotOf(p);
  return { x: W / 2 + (x - 440) * 1.2, y: H / 2 + (y - 262) * 1.2, h: height(p) * 1.2, look: g.look };
});
