// Inside a cell: large molecules fill a quarter to a third of the space and jostle
// for ever. One of them has a notch. It is knocked from neighbour to neighbour until
// it meets the one whose knob fits. The motion is worked out in crowded-model.ts.
import { bloom, brushRandom, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { BOX, CAST_KINDS, COUNT, FRAMES, KINDS, PARTNER, SEEKER, crowdRun, wrap, type Lobe, type Point, type Run } from "./crowded-model";

/** This crowd and this way of meeting were picked from many honest runs: it tries a wrong shape first, and the pair moves off together. */
const SEED = 122551, ONWARD = 122, BEFORE = 22, AFTER = 7;
let made: Run | undefined;
const run = () => made ??= crowdRun(SEED, ONWARD, BEFORE, AFTER);

type Pose = [x: number, y: number, turn: number];
/** Molecule i at a moment between two frames. */
function pose(i: number, f: number): Pose {
  const { poses, frames } = run(), at = clamp(f, 0, frames - 1.001), n = Math.floor(at), k = at - n;
  const a = 3 * (n * COUNT + i), b = a + 3 * COUNT;
  return [lerp(poses[a], poses[b], k), lerp(poses[a + 1], poses[b + 1], k), lerp(poses[a + 2], poses[b + 2], k)];
}

export function paint(c: Pen, t: number, m: Moments) {
  const crowd = m("crowded", "只是比一滴水", "only far more");
  const large = m("crowded", "光是蛋白质", "Large molecules");
  const share = m("crowded", "四分之一", "a quarter");
  const search = m("crowded", "们要找搭档", "When they need");
  const right = m("crowded", "碰上一个", "one with the right shape");
  const click = m("crowded", "就搭在", "then they stick") + .15;
  const f = run().click + (t - click) * FRAMES;

  // Ride along with the seeker, softly enough that its own jostling still shows.
  const zoom = through(t, [crowd - .2, 2.3], [crowd + 2.2, .86], [search - .2, .86], [search + 2, 1.6], [right - .3, 1.6], [click + .1, 1.95]);
  const both = ease(t, right - .4, 1.6);
  const [cx, cy] = follow(f, both);
  const near = (p: Pose): Pose => [cx + wrap(p[0] - cx, BOX[0]), cy + wrap(p[1] - cy, BOX[1]), p[2]];

  c.fillStyle = mix(C.water, mix(C.membrane, C.ok, .35), .06);
  c.fillRect(0, 0, W, H);
  distance(c, f, cx, cy, zoom);
  camera(c, cx, cy, zoom, () => {
    water(c, t, cx, cy, zoom, .5 * (1 - .65 * ease(t, crowd, 2)));
    const reachX = W / 2 / zoom, reachY = H / 2 / zoom;
    const poses = CAST_KINDS.map((_, i) => near(pose(i, f)));
    const seen = poses.map(([x, y], i) => Math.abs(x - cx) < reachX + KINDS[CAST_KINDS[i]].reach && Math.abs(y - cy) < reachY + KINDS[CAST_KINDS[i]].reach);
    const stamp = (i: number, art = tint(i)) => { if (seen[i]) put(c, CAST_KINDS[i], art, poses[i]); };

    // For a moment everything large is one dark mass, and the water is what is left.
    const mass = during(t, large, search + .6, .7);
    faded(c, .6 * mass, () => {
      c.fillStyle = C.paper;
      c.fillRect(cx - reachX, cy - reachY, 2 * reachX, 2 * reachY);
    });
    for (let i = 1; i < COUNT; i++) stamp(i);
    const found = ease(t, right, .5), chosen = ease(t, search, .7);
    if (chosen < 1) stamp(SEEKER, "crowd0");
    faded(c, .8 * mass, () => poses.forEach((_, i) => stamp(i, "mass")));

    // The rest step back. Whoever touches the seeker steps forward while they touch.
    faded(c, .42 * chosen, () => {
      c.fillStyle = mix(C.water, C.membrane, .06);
      c.fillRect(cx - reachX, cy - reachY, 2 * reachX, 2 * reachY);
    });
    for (const [i, k] of touching(f)) if (i !== PARTNER) faded(c, chosen * k, () => stamp(i));
    if (found > 0) {
      faded(c, 1 - found, () => stamp(PARTNER));
      faded(c, found, () => stamp(PARTNER, "partner"));
    }
    faded(c, chosen, () => stamp(SEEKER, "seeker"));
    snap(c, poses[SEEKER], t - click);
  });

  faded(c, during(t, share - .1, search + .7, .35), () => {
    const slip = new Path2D();
    slip.roundRect(NUMBER[0] - 186, NUMBER[1] - 76, 372, 174, 10);
    fill(c, slip, C.paper);
    line(c, slip, C.ink, 2);
    fraction(c, 1, 4, NUMBER[0] - 104, NUMBER[1]);
    say(c, tr("到", "to"), NUMBER[0], NUMBER[1], { size: 42, weight: 700 });
    fraction(c, 1, 3, NUMBER[0] + 104, NUMBER[1]);
    say(c, tr("的地方，被大分子占着", "of the space is taken up"), NUMBER[0], NUMBER[1] + 70, { size: 25, weight: 600 });
  });
}

/** The middle of the number. */
const NUMBER = [234, 366];

/** A large hand-set fraction: the page's book face has no thirds. */
function fraction(c: Pen, over: number, under: number, x: number, y: number) {
  say(c, `${over}`, x - 23, y - 18, { size: 58, weight: 700, serif: true });
  say(c, `${under}`, x + 25, y + 20, { size: 58, weight: 700, serif: true });
  c.lineCap = "round";
  line(c, `M${x - 20} ${y + 36}L${x + 22} ${y - 38}`, C.ink, 4);
}

/** Short strokes at both ends of the seam as it closes. */
function snap(c: Pen, [x, y, turn]: Pose, since: number) {
  if (since < 0 || since > .6) return;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.lineCap = "round";
  const out = ease(since, 0, .3), marks = new Path2D();
  for (const [ex, ey, way] of SEAM_ENDS) for (const a of [-.62, 0, .62]) {
    const u = Math.cos(way + a), v = Math.sin(way + a), from = 9 + 9 * out, to = from + 5 + 13 * out;
    marks.moveTo(ex + u * from, ey + v * from);
    marks.lineTo(ex + u * to, ey + v * to);
  }
  faded(c, 1 - ease(since, .3, .3), () => line(c, marks, C.ink, 2.8));
  c.restore();
}

/** Where the pair's outlines part, in the seeker's frame, and which way is out. */
const SEAM_ENDS = [[46, -46, -Math.PI / 2], [47, 40, Math.PI / 2]] as const;

// ---------- where to look ----------

/** The seeker's path with its trembling smoothed away, drifting to the middle of the pair as `both` goes to 1. */
function follow(f: number, both: number): Point {
  let x = 0, y = 0, all = 0;
  for (let d = -75; d <= 75; d += 3) {
    const w = Math.exp(-((d / 34) ** 2) / 2), a = pose(SEEKER, f + d), b = pose(PARTNER, f + d);
    x += w * (a[0] + both / 2 * clamp(wrap(b[0] - a[0], BOX[0]), -160, 160));
    y += w * (a[1] + both / 2 * clamp(wrap(b[1] - a[1], BOX[1]), -160, 160));
    all += w;
  }
  return [x / all, y / all];
}

/** Who is against the seeker now or was a moment ago, and how strongly to show it. */
function touching(f: number) {
  const now = new Map<number, number>();
  for (const { frame, who } of run().touches) {
    const k = clamp(1 + (frame > f ? (f - frame) / 7 : (frame - f) / 26));
    if (k > (now.get(who) ?? 0)) now.set(who, k);
  }
  return now;
}

// ---------- painting ----------

const tint = (i: number) => `crowd${(i * 7 + (i >> 2)) % 5}`;
const colours = (): Record<string, string> => {
  const slate = C.machine;
  return {
    crowd0: mix(slate, C.membrane, .3), crowd1: mix(slate, C.ok, .38), crowd2: mix(slate, C.membrane, .08), crowd3: mix(slate, C.energy, .36), crowd4: mix(mix(slate, C.membrane, .2), C.dead, .5),
    seeker: C.reporterA, partner: C.reporterB,
  };
};

function put(c: Pen, kind: number, art: string, [x, y, turn]: Pose) {
  const r = KINDS[kind].reach + 5;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(cached(`${art}-${kind}`, () => art === "mass" || art === "far" ? shadow(kind, art) : molecule(kind, colours()[art])), -r, -r, 2 * r, 2 * r);
  c.restore();
}

function silhouette(kind: number) {
  const { outline, hole } = KINDS[kind], p = new Path2D();
  for (const [x, y] of outline) p.lineTo(x, y);
  p.closePath();
  if (hole) {
    p.moveTo(hole[0] + hole[2], hole[1]);
    p.arc(hole[0], hole[1], hole[2], 0, 7, true);
  }
  return p;
}

const sheet = (kind: number, paint: (c: Pen) => void) => {
  const r = KINDS[kind].reach + 5;
  return plate(2 * r, 2 * r, c => {
    c.translate(r, r);
    paint(c);
  });
};

/** Bodies of the two that matter: their rims are only for bumping. */
const folds: Record<number, Lobe[]> = {
  [SEEKER]: [[-26, -22, 25], [-24, 26, 25], [14, 38, 23], [8, -46, 19]],
  [PARTNER]: [[2, -38, 22], [22, 6, 23], [-8, 38, 22], [-12, 2, 17]],
};

/** One flat wet shape for things that only matter as a mass. */
const shadow = (kind: number, art: string) => sheet(kind, c => {
  const shape = silhouette(kind);
  fill(c, shape, art === "far" ? mix(mix(C.machine, C.membrane, .25), C.water, .6) : mix(C.machine, C.ink, .35));
  grain(c, shape, .3);
});

/** A folded chain seen from outside: soft lumps in one skin, darker towards one side, inked round the edge. */
const molecule = (kind: number, colour: string) => sheet(kind, c => {
  const { reach } = KINDS[kind], shape = silhouette(kind), random = brushRandom(31 + 17 * kind);
  const edge = mix(colour, C.ink, .62), lit = mix(colour, C.paper, .62), deep = mix(colour, C.ink, .25);
  c.save();
  c.clip(shape);
  fill(c, shape, mix(colour, C.paper, .36));
  bloom(c, reach * .3, reach * .36, reach * .8, reach * .6, deep, .5, 7 + kind);
  for (const [x, y, r] of folds[kind] ?? KINDS[kind].lobes) {
    if (r < 10) continue;
    bloom(c, x - r * .18, y - r * .2, r * .72, r * .66, lit, .75, 40 + Math.round(r));
    // The underside of a lump, where it turns away.
    const under = new Path2D();
    under.arc(x, y, r * .9, .1, 1.9);
    under.arc(x - r * .2, y - r * .24, r * .98, 1.6, .35, true);
    fill(c, under, wash(deep, .38));
  }
  // The chain's own bumps, all over.
  const dark = new Path2D(), pale = new Path2D();
  for (let y = -reach; y < reach; y += 7.4) for (let x = -reach; x < reach; x += 8.4) {
    const px = x + 5 * random() + (Math.round(y / 7.4) % 2) * 4, py = y + 4 * random(), r = 2.4 + 2.4 * random(), a = -1 + 1.2 * random();
    dark.moveTo(px + r * Math.cos(a), py + r * Math.sin(a));
    dark.arc(px, py, r, a, a + 1.6 + 1.6 * random());
    pale.moveTo(px + r * .4 - .8, py - 1);
    pale.arc(px - .8, py - 1, r * .4, 0, 7);
  }
  line(c, dark, wash(edge, .3), 1.1);
  fill(c, pale, wash(lit, .5));
  grain(c, shape, .5);
  const cuts = new Path2D();
  for (let y = -reach; y < 2 * reach; y += 3.4) {
    cuts.moveTo(reach, y - reach * .5);
    cuts.quadraticCurveTo(reach * .5, y + 3 * random(), reach * (.05 + .3 * random()), y + reach * .28);
  }
  hatch(c, shape, cuts, wash(edge, .2));
  c.restore();
  line(c, shape, edge, 2);
});

/** Paler neighbours further in, drifting past more slowly as the view moves. */
function distance(c: Pen, f: number, cx: number, cy: number, zoom: number) {
  // Pools of colour, furthest of all.
  const pool = cached("pool", () => plate(300, 300, c => bloom(c, 150, 150, 115, 105, mix(C.membrane, C.ok, .35), .11, 3))), wide = 520 * Math.sqrt(zoom);
  POOLS.forEach(([x, y, size], i) => {
    const px = wrap(x - cx * .4 * zoom, 1700), py = wrap(y - cy * .4 * zoom, 1200), r = wide * size;
    c.save();
    c.translate(W / 2 + px, H / 2 + py);
    c.rotate(i * 2.4);
    c.drawImage(pool, -r / 2, -r / 2, r, r);
    c.restore();
  });
  for (const [deep, slow, at] of [[.45, .55, 700], [.68, .78, 0]]) {
    const z = zoom * deep, reachX = W / 2 / z + 90, reachY = H / 2 / z + 90;
    faded(c, deep, () => camera(c, 0, 0, z, () => {
      for (let i = 2; i < COUNT; i++) {
        const [x, y, turn] = pose(i, run().frames - 1 - f * .8);
        const px = wrap(y * BOX[0] / BOX[1] + at + 311 - cx * slow, BOX[0]), py = wrap(x * BOX[1] / BOX[0] + at - 97 - cy * slow, BOX[1]);
        for (const qx of [px - BOX[0], px, px + BOX[0]]) for (const qy of [py - BOX[1], py, py + BOX[1]])
          if (Math.abs(qx) < reachX && Math.abs(qy) < reachY) put(c, CAST_KINDS[i], "far", [qx, qy, turn]);
      }
    }));
  }
}

const POOLS = [[-620, -330, 1.2], [-180, 260, .9], [330, -210, 1.3], [700, 300, 1], [-520, 420, 1.1], [90, -520, .8], [760, -480, 1.1]];

const DROPS = (() => {
  const random = brushRandom(77), across = 158, down = 110;
  return Array.from({ length: across * down }, (_, i) => ({
    x: (i % across + random()) * BOX[0] / across, y: (Math.floor(i / across) + random()) * BOX[1] / down, p: 7 * random(), q: 7 * random(), w: 3 + 4 * random(),
  }));
})();

/** Water, to scale with the rest: a haze of small ones between the large. */
function water(c: Pen, t: number, cx: number, cy: number, zoom: number, alpha: number) {
  const specks = new Path2D(), reachX = W / 2 / zoom + 4, reachY = H / 2 / zoom + 4;
  for (const d of DROPS) {
    const x = wrap(d.x + 6 * Math.sin(t * d.w + d.p) + 5 * Math.sin(t * d.w * 1.7 + d.q) - cx, BOX[0]);
    const y = wrap(d.y + 6 * Math.cos(t * d.w * 1.1 + d.q) + 5 * Math.sin(t * d.w * 1.6 + d.p) - cy, BOX[1]);
    if (Math.abs(x) > reachX || Math.abs(y) > reachY) continue;
    specks.moveTo(cx + x + 2.3, cy + y);
    specks.arc(cx + x, cy + y, 2.3, 0, 7);
  }
  faded(c, alpha, () => fill(c, specks, mix(C.membrane, C.water, .45)));
}
