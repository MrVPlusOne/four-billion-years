// Selection as a landscape: a pond of 23,000 replicators, seen close enough to
// watch one push out another, then whole, as faster lines spread and are overtaken.
import type { Pen } from "../../sims/illustration";
import { disc, fill, line } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, simulation, through } from "../kit";
import { tr } from "../../i18n";

const COLS = 176, ROWS = 132, GAP = 5;
const N = COLS * ROWS;
const width = COLS * GAP, height = ROWS * GAP * .866;
const RATES = [1, 2.6, 5.4, 9, .25];

interface Pond {
  /** Which line each resident belongs to, as an index into RATES. */
  kind: Uint8Array;
  /** Whose place it took. */
  was: Uint8Array;
  /** The step at which it moved in, and from which neighbour. */
  born: Float32Array;
  from: Int32Array;
  /** How many each line has. */
  count: number[];
}

const place = (i: number): [number, number] => {
  const row = Math.floor(i / COLS), col = i % COLS;
  return [(col + (row % 2) / 2) * GAP - width / 2, row * GAP * .866 - height / 2];
};
const at = (x: number, y: number) => {
  const row = Math.round((y + height / 2) / GAP / .866);
  return row * COLS + Math.round((x + width / 2) / GAP - (row % 2) / 2);
};

function neighbour(i: number, random: () => number) {
  const row = Math.floor(i / COLS), col = i % COLS, side = Math.floor(random() * 6);
  const odd = row % 2;
  const [dc, dr] = [[1, 0], [-1, 0], [odd, 1], [odd - 1, 1], [odd, -1], [odd - 1, -1]][side];
  const c = col + dc, r = row + dr;
  return c < 0 || r < 0 || c >= COLS || r >= ROWS ? i : r * COLS + c;
}

const STEPS = 60;

/** The shoreline, as a radius in each direction. Beyond it nobody lives. */
const shore = (a: number) => 1 + .045 * Math.sin(3 * a + 1) + .03 * Math.sin(5 * a - .6) + .018 * Math.sin(9 * a);
const settled = Array.from({ length: N }, (_, i) => {
  const [x, y] = place(i), u = x / (width * .465), v = y / (height * .455);
  return Math.hypot(u, v) < shore(Math.atan2(v, u));
});
const outline = new Path2D();
for (let i = 0; i <= 240; i++) {
  const a = i * Math.PI / 120, r = shore(a) + .012;
  outline.lineTo(Math.cos(a) * r * width * .465, Math.sin(a) * r * height * .455);
}
outline.closePath();

/** `pace` is how often the slowest line copies, per resident per second. `mutants` lists the residents that a copying error makes faster: [second, x, y, line]. */
const pond = (begin: number, seed: number, mutants: [number, number, number, number][], slips: boolean, pace: (t: number) => number) =>
  simulation<Pond>(begin, STEPS, seed,
    () => ({ kind: new Uint8Array(N), was: new Uint8Array(N), born: new Float32Array(N).fill(-999), from: new Int32Array(N).fill(-1), count: [N, 0, 0, 0, 0] }),
    (s, step, random) => {
      for (const [when, x, y, line] of mutants) {
        if (Math.round((when - begin) * STEPS) !== step) continue;
        const i = at(x, y);
        s.count[s.kind[i]]--;
        s.count[line]++;
        s.kind[i] = line;
        s.born[i] = step;
        s.from[i] = -1;
      }
      // Everyone copies at its own rate, into a neighbour's place.
      const top = 9, tries = N * pace(begin + step / STEPS) * top / STEPS;
      for (let n = 0; n < tries; n++) {
        const i = Math.floor(random() * N);
        if (random() * top > RATES[s.kind[i]]) continue;
        const j = neighbour(i, random);
        // The two lines this shot follows are ones that got past their first few copies.
        if (!settled[i] || !settled[j] || s.kind[j] % 4 > s.kind[i] % 4 && s.count[s.kind[j]] < 30) continue;
        s.count[s.kind[j]]--;
        s.count[s.kind[i]]++;
        s.was[j] = s.kind[j];
        s.kind[j] = s.kind[i];
        s.born[j] = step;
        s.from[j] = i;
        // Most mistakes do harm. These pale ones copy slowly and soon vanish.
        if (slips && random() < .0016) s.kind[j] = 4;
      }
    });

/** The fastest line's red. A little warm, so that among blue-green neighbours it never turns purple. */
export const FASTEST = mix(C.selfish, C.proton, .22);
const pale = mix(mix(C.membrane, C.ok, .42), C.paper, .55);
/** From the slowest line to the fastest, and last the harmful mistakes: paler still. */
const inks = [pale, C.energy, C.proton, FASTEST, mix(pale, C.paper, .5)];
/** Each resident is a slightly different batch of its line's colour. */
const shades = inks.map(ink => [0, .1, .2].map(k => mix(ink, k ? C.paper : C.ink, k ? k : .05)));

/** Which shade each place has, scattered so that no rows of one shade show from afar. */
const SHADE = Uint8Array.from({ length: N }, (_, i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return Math.floor(3 * (v - Math.floor(v))); });

/** `there` is how much of everyone has come into view, from 0 to 1. */
function residents(c: Pen, s: Pond, now: number, pace: number, zoom: number, cx: number, cy: number, there = 1) {
  c.fillStyle = mix(C.membrane, C.paper, .8);
  c.fill(outline);
  const reachX = W / 2 / zoom + GAP, reachY = 270 / zoom + GAP;
  const near = zoom > 5;
  for (let i = 0; i < N; i++) {
    if (!settled[i]) continue;
    const [x, y] = place(i);
    if (Math.abs(x - cx) > reachX || Math.abs(y - cy) > reachY) continue;
    // A newcomer slides out of its parent and grows to full size.
    const age = clamp((now - s.born[i]) / (STEPS * .19 / pace));
    // Seen from afar the red ones close up, so that no blue shines through between them.
    const r = GAP * (s.kind[i] === 3 ? lerp(.56, .485, clamp(zoom - 1.5)) : .485) * (.45 + .55 * age) * there;
    let px = x, py = y;
    if (age < 1 && s.from[i] >= 0) {
      const [fx, fy] = place(s.from[i]);
      px = lerp(fx, x, age);
      py = lerp(fy, y, age);
    }
    const k = s.kind[i], shade = SHADE[i];
    // From afar nobody is seen leaving: the last one fills its place until the newcomer does.
    if (!near && age < 1) {
      c.fillStyle = shades[s.was[i]][shade];
      c.beginPath();
      c.arc(x, y, GAP * .485, 0, 7);
      c.fill();
    }
    if (near) c.drawImage(cached(`resident-${k}-${shade}`, () => disc(shades[k][shade])), px - r, py - r, 2 * r, 2 * r);
    else {
      c.fillStyle = shades[k][shade];
      c.beginPath();
      c.arc(px, py, r, 0, 7);
      c.fill();
    }
  }
  c.lineWidth = 2.2;
  c.strokeStyle = C.ink;
  c.stroke(outline);
}

let red: ReturnType<typeof pond> | undefined, still: ReturnType<typeof pond> | undefined;
const FIRST = place(at(-60, 20)), SECOND = place(at(-44, 6));
/** How large the faster one is among the first ones' patch when it turns up. */
const CLOSE = 7;

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("pond"), redder = m("pond", "颜色越红", "The redder");
  const fast = m("pond", "这里冒出来", "a fast one");
  const spread = m("pond", "它的后代", "Its descendants");
  const inside = m("pond", "在这一片中间", "In the middle");
  const faster = m("pond", "又冒出来", "an even faster");
  const second = m("perfect");
  const leave = Math.max(faster + 1.4, second - .3);
  // Slow enough to follow one resident, then a time-lapse as the camera draws back.
  const pace = (t: number) => through(t, [spread - .4, .5], [spread + 2.6, 5], [inside - .4, 5], [faster - .2, .3], [faster + 1, .3], [faster + 3.2, 5.5]);
  red ??= pond(start - 1, 71, [[fast, ...FIRST, 1], [faster, ...SECOND, 2], [second + 2.4, 90, 60, 3]], true, pace);
  // Where nobody makes mistakes, life goes on slowly enough to watch.
  const calm = (t: number) => t < leave ? pace(t) : .22;
  still ??= pond(start - 1, 45, [], false, calm);

  // Close on a few residents, out over the patch they make, in on the faster one, then out to the whole pond and its twin.
  const lg = Math.log;
  const zoom = Math.exp(through(t, [start + 3, lg(13)], [fast + .2, lg(9)], [spread + 2.6, lg(2.6)], [inside - .1, lg(2.6)], [faster - .1, lg(CLOSE)], [leave, lg(CLOSE)], [leave + 2.4, lg(.53)]));
  const aim = (i: 0 | 1, beside: number, whole: number) => {
    const close = through(t, [fast - 1.5, FIRST[i]], [spread + 2.6, FIRST[i] + beside], [inside - .1, FIRST[i] + beside], [faster - .1, SECOND[i]]);
    // On the way out the spot it leaves slides at the pace of the zoom.
    return t < leave ? close : lerp(whole, close, (1 / zoom - 1 / .53) / (1 / CLOSE - 1 / .53));
  };
  const cx = aim(0, 14, 455), cy = aim(1, -12, 0);
  // They well up out of the water as the shot comes in, so that it is never empty.
  const there = ease(t, start - .1, .5);
  c.drawImage(ground(), 0, 0, W, 540);
  camera(c, cx, cy, zoom, () => {
    const a = red!(t);
    residents(c, a.s, a.step + a.part, pace(t), zoom, cx, cy, there);
    if (t < second - 1) return;
    c.save();
    c.translate(910, 0);
    const b = still!(t);
    residents(c, b.s, b.step + b.part, calm(t), zoom, cx - 910, cy);
    c.restore();
  });
  // The ring closes around the newcomer and shrinks with it.
  for (const [when, [x, y]] of [[fast, FIRST], [faster, SECOND]] as const) {
    const r = Math.max(17, GAP * .9 * zoom);
    faded(c, 1 - ease(t, when + 1.3, .4), () => ring(c, W / 2 + (x - cx) * zoom, 270 + (y - cy) * zoom, r, r, ease(t, when + .1, .45)));
  }
  // A lens over the second pond shows its people come and go. The first one steps back meanwhile.
  const come = m("perfect", "照样有人来", "They still replace"), color = m("perfect", "颜色却", "but the color");
  faded(c, .72 * during(t, come - .5, color + .3, .5), () => {
    c.beginPath();
    c.rect(0, 90, W / 2, 350);
    c.clip();
    c.drawImage(ground(), 0, 0, W, 540);
  });
  const seen = ease(t, Math.max(come - .5, leave + 2.2), .5);
  if (seen > 0) faded(c, seen, () => lens(c, still!(t), calm(t)));
  const two = ease(t, leave + 2.2, .5);
  say(c, tr("偶尔抄错", "Copies with mistakes"), 243, 474, { size: 28, weight: 600, alpha: two });
  say(c, tr("从不抄错", "Perfect copies"), 717, 474, { size: 28, weight: 600, alpha: two });
  scale(c, t, redder, m("pond", "抄得越快", "the faster they"), m.end("perfect") + .1);
}

/** Where the lens lies on the second pond, and how much it enlarges. */
const LENS = { x: 717, y: 268, r: 122, zoom: 8 };

/** A few residents of the second pond, large: each newcomer slides out of its parent, and the one whose place it takes shrinks away. */
function lens(c: Pen, { s, step, part }: ReturnType<ReturnType<typeof pond>>, pace: number) {
  const glass = new Path2D(), reach = LENS.r / LENS.zoom + GAP;
  glass.arc(LENS.x, LENS.y, LENS.r, 0, 7);
  c.save();
  fill(c, glass, mix(C.membrane, C.paper, .8));
  c.clip(glass);
  c.translate(LENS.x, LENS.y);
  c.scale(LENS.zoom, LENS.zoom);
  const body = (ink: string, key: string, x: number, y: number, r: number) => c.drawImage(cached(key, () => disc(ink)), x - r, y - r, 2 * r, 2 * r);
  const near = Array.from({ length: N }, (_, i) => i).filter(i => Math.hypot(...place(i)) < reach);
  const age = (i: number) => clamp((step + part - s.born[i]) / (STEPS * .19 / pace));
  for (const i of near) {
    const k = age(i), [x, y] = place(i);
    // Those that leave keep their colour too: a grey one would look like a new kind.
    faded(c, k < 1 ? .7 * (1 - k) : 1, () => body(shades[0][SHADE[i]], `resident-0-${SHADE[i]}`, x, y, GAP * .485 * (k < 1 ? 1 - k : 1)));
  }
  for (const i of near) {
    const k = age(i), [x, y] = place(i);
    if (k >= 1) continue;
    const [fx, fy] = place(s.from[i]);
    body(shades[0][SHADE[i]], `resident-0-${SHADE[i]}`, lerp(fx, x, k), lerp(fy, y, k), GAP * .485 * (.45 + .55 * k));
  }
  c.restore();
  line(c, glass, C.ink, 3);
}

/** What the colours mean: the four lines of the pond in order of speed, kept in the corner from `from` to `to`. */
function scale(c: Pen, t: number, from: number, last: number, to: number) {
  faded(c, during(t, from - .1, to, .4), () => {
    const slow = tr("慢", "slow"), quick = tr("快", "fast"), text = { size: 26, weight: 650, halo: false } as const;
    const edge = tr("zh", "en") === "zh" ? 48 : 74, wide = 2 * edge + 176, left = 48, y = 58, paper = new Path2D();
    paper.roundRect(left, y - 28, wide, 56, 10);
    fill(c, paper, C.paper);
    line(c, paper, mix(C.ink, C.paper, .4), 1.5);
    say(c, slow, left + edge / 2 + 3, y + 1, text);
    say(c, quick, left + wide - edge / 2 - 3, y + 1, text);
    for (let i = 0; i < 4; i++) {
      // They come in one after another, the red one as the voice says how fast it is.
      const k = ease(t, lerp(from, last, i / 3), .35), r = 17 * k;
      c.drawImage(cached(`resident-${i}-1`, () => disc(shades[i][1])), left + edge + 22 + 44 * i - r, y - r, 2 * r, 2 * r);
    }
  });
}
