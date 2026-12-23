// Who built the wall? Nobody. One lipid, then a waterful of them, find their own way
// into a sheet, and the sheet closes into a bubble. Then the same wall round a cell.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, disc, grain, line, plate } from "../../sims/illustration";
import { makeWorld, step as jostle } from "../../sims/assembly-model";
import type { Moments } from "../film";
import { C, H, W, camera, cached, clamp, during, ease, faded, ground, lerp, mix, say, simulation, through, wash } from "../kit";
import { tr } from "../../i18n";
import { DISC, OUTSIDE, membrane, project, section, type Point, type View } from "./membrane-bubble";
import { CLOSE, RIM, cellRadius, cliff, lens, nearer, page, PAPER_TOP, spot, world, type Eye } from "./membrane-cell";

/** One bead of the model, in pixels, and the model's box in beads. The box is wider than the frame. */
const BEAD = 14, BOX_W = 84, BOX_H = 42, LIPIDS = 192, TICKS = 60;
/** How close we are to the first lipid while it is alone. */
const NEAR = 7.6;
type Spot = [x: number, y: number];
const across = (x: number) => x - BOX_W * Math.round(x / BOX_W);
const down = (y: number) => y - BOX_H * Math.round(y / BOX_H);

interface Water { model: ReturnType<typeof makeWorld>; x: Float64Array; y: Float64Array }
/** The first lipid lies aslant, head up to the left. */
const TILT = .42, FIRST: Spot[] = [0, 1, 2, 3].map(k => [(k - 1.55) * Math.cos(TILT), (k - 1.55) * Math.sin(TILT)]);

/**
 * The course's own lipid model: heads, oily tails and random kicks. While the question
 * is open the tails don't stick yet. Then they do, and small clumps form by themselves.
 * Clumps take minutes to find each other, so a faint slope towards the middle hurries them:
 * first in the middle of the frame, then further and further out, so that the sheet grows by
 * one clump after another joining its two ends. It is whole at second `whole`.
 */
const lipids = (begin: number, stick: number, whole: number) => simulation<Water>(begin, TICKS, 71,
  random => {
    const model = makeWorld("lipid", LIPIDS, BOX_W, BOX_H, .6, random);
    model.stickiness = 0;
    FIRST.forEach(([x, y], k) => { model.x[k] = x + BOX_W / 2; model.y[k] = y + BOX_H / 2; });
    return { model, x: Float64Array.from(model.x), y: Float64Array.from(model.y) };
  },
  (s, tick, random) => {
    const { model } = s, since = begin + tick / TICKS - stick;
    model.stickiness = clamp(since / .5);
    const all = whole - stick, steps = since < 0 ? 4 : since < all + 1 ? 16 : 5;
    // How long ago the slope reached a place.
    const late = (x: number) => since - .45 - (all - 1.75) * Math.min(1, Math.abs(across(x - BOX_W / 2)) / 36);
    for (let n = 0; n < steps; n++) {
      jostle(model, 1, random);
      if (since > .45) for (let i = 0; i < model.x.length; i++) {
        const slope = .0042 * clamp(late(model.x[i - i % 4]) / 1.1);
        if (slope) model.y[i] -= clamp(model.y[i] - BOX_H / 2, -4, 4) * slope * [.6, 1, 1, 1.4][i % 4];
      }
      // A head caught in the oil finds its way out to the water, as it would in time.
      if (since > .45) for (let i = 0; i < model.x.length; i += 4) {
        const turn = .04 * ease(late(model.x[i]), .7, .7);
        if (!turn) continue;
        const at = model.y[i] - BOX_H / 2, push = at > model.y[i + 3] - BOX_H / 2 ? turn : -turn;
        if (Math.abs(at) < 3) { model.y[i] += push; model.y[i + 3] -= .6 * push; }
      }
    }
    // The eye follows the drift, not every single kick.
    for (let i = 0; i < s.x.length; i++) {
      s.x[i] += across(model.x[i] - s.x[i]) * .34;
      s.y[i] += down(model.y[i] - s.y[i]) * .34;
    }
  });

const head = () => cached("lipid-head", () => plate(120, 120, c => {
  const rim = new Path2D();
  for (let i = 0; i <= 60; i++) rim.lineTo(60 + 56 * Math.cos(i * Math.PI / 30) * (1 + .012 * Math.sin(i * .7)), 60 + 56 * Math.sin(i * Math.PI / 30));
  rim.closePath();
  c.save();
  c.clip(rim);
  c.fillStyle = mix(C.membrane, C.paper, .16);
  c.fillRect(0, 0, 120, 120);
  bloom(c, 40, 78, 60, 46, C.ink, .1, 18);
  bloom(c, 84, 44, 50, 44, C.paper, .16, 12);
  bloom(c, 30, 40, 40, 50, C.membrane, .3, 27);
  grain(c, rim, .4);
  c.restore();
  line(c, rim, mix(C.membrane, C.ink, .6), 4.4);
}));

/** A lipid from its four beads: two oily tails and a round head. `fine` adds what shows only close up. */
function lipid(c: Pen, p: Spot[], t: number, id: number, fine: number) {
  // Which way the molecule runs at each bead. The tails keep to either side of that, also round a bend.
  const ways = p.map((_, i): Spot => {
    const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(3, i + 1)]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  });
  const both = new Path2D(), ticks = new Path2D();
  for (const side of [-1, 1]) {
    const line: Spot[] = [], normals: Spot[] = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12 * 3, i = Math.min(2, Math.floor(u)), f = u - i;
      const wx = lerp(ways[i][0], ways[i + 1][0], f), wy = lerp(ways[i][1], ways[i + 1][1], f), d = Math.hypot(wx, wy) || 1, nx = -wy / d, ny = wx / d;
      // They sway together and spread a little, so that they never meet.
      const wave = side * (.29 + .3 * fine * k / 12) + k / 12 * (.13 * Math.sin(t * 2.3 + u * 2.1 + id) + .03 * Math.sin(t * 5.1 + u * 3 + side * 2 + id)) * (1 + fine);
      normals.push([nx, ny]);
      line.push([lerp(p[i][0], p[i + 1][0], f) + nx * wave * BEAD, lerp(p[i][1], p[i + 1][1], f) + ny * wave * BEAD]);
    }
    both.moveTo(...line[0]);
    for (let k = 1; k < 12; k++) both.quadraticCurveTo(...line[k], (line[k][0] + line[k + 1][0]) / 2, (line[k][1] + line[k + 1][1]) / 2);
    both.lineTo(...line[12]);
    if (fine > .05) for (let k = 3; k < 12.5; k += 1) {
      const [x, y] = line[k], [nx, ny] = normals[k];
      ticks.moveTo(x - nx * .13 * BEAD, y - ny * .13 * BEAD);
      ticks.lineTo(x + nx * .1 * BEAD + ny * 1.2, y + ny * .1 * BEAD - nx * 1.2);
    }
  }
  if (fine < 1) faded(c, (1 - fine) * .5, () => line(c, new Path2D(`M${p[0]}L${p[1]}L${p[2]}L${p[3]}`), mix(C.oil, C.paper, .35), BEAD * 1.05));
  line(c, both, mix(C.oil, C.ink, .5), BEAD * .44);
  line(c, both, C.oil, BEAD * lerp(.29, .37, fine));
  if (fine > .05) faded(c, fine, () => line(c, ticks, mix(C.oil, C.ink, .28), .4));
  const r = BEAD * .61;
  c.drawImage(fine > .05 ? head() : cached("lipid-dot", () => disc(mix(C.membrane, C.paper, .1), "plain")), p[0][0] - r, p[0][1] - r, 2 * r, 2 * r);
}

/** A water molecule, 24 across: oxygen with its two hydrogens. */
const waterStamp = () => cached("water", () => plate(24, 24, c => {
  const ink = mix(C.membrane, C.ink, .3);
  for (const a of [-.91, .91]) {
    const p = new Path2D();
    p.arc(12 + 7 * Math.cos(a), 12 + 7 * Math.sin(a), 3.9, 0, 7);
    c.fillStyle = C.card;
    c.fill(p);
    line(c, p, ink, 1);
  }
  const o = new Path2D();
  o.arc(10.5, 12, 6.6, 0, 7);
  c.fillStyle = mix(C.membrane, C.paper, .62);
  c.fill(o);
  line(c, o, ink, 1.1);
}));

/** A number that belongs to one place and never changes. */
const luck = (i: number, j: number, k: number) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Words among the water: their middle, half their width and how much of them shows. */
interface Label { text: string; x: number; y: number; half: number; on: number; ink: string }
/** Water round the first lipid: some take the head's hand, and all keep clear of the tails. */
function closeWater(c: Pen, t: number, p: Spot[], greet: number, shy: number, alpha: number, zoom: number, labels: Label[]) {
  const wide = Math.ceil(W / 2 / zoom / BEAD / .82) + 1, tall = Math.ceil(H / 2 / zoom / BEAD / .82) + 1;
  const [hx, hy] = p[0].map(v => v / BEAD), ends = p.map(([x, y]) => [x / BEAD, y / BEAD]);
  const stamp = waterStamp(), r = .225 * BEAD;
  const put = (x: number, y: number, turn: number) => {
    // Water draws back from the words.
    let shown = 1;
    for (const l of labels) {
      const out = Math.hypot(Math.max(0, Math.abs(W / 2 + x * BEAD * zoom - l.x) - l.half), Math.max(0, Math.abs(H / 2 + y * BEAD * zoom - l.y) - 16));
      shown *= 1 - l.on * (1 - clamp((out - 22) / 16));
    }
    if (shown <= 0) return;
    c.save();
    c.globalAlpha *= shown;
    c.translate(x * BEAD, y * BEAD);
    c.rotate(turn);
    c.drawImage(stamp, -r, -r, 2 * r, 2 * r);
    c.restore();
  };
  faded(c, alpha, () => {
    for (let i = -wide; i <= wide; i++) for (let j = -tall; j <= tall; j++) {
      const a = luck(i, j, 1) * 7, b = luck(i, j, 2) * 7;
      let x = (i + luck(i, j, 3) * .5) * .82 + .24 * Math.sin(t * (1.1 + luck(i, j, 4)) + a), y = (j + i % 2 * .5 + luck(i, j, 5) * .4) * .82 + .24 * Math.cos(t * (1.3 + luck(i, j, 6)) + b);
      let turn = a + 1.4 * Math.sin(t * (.9 + luck(i, j, 7)) + b);
      for (let k = 0; k < 4; k++) {
        const near = k ? lerp(.62, 1.12, shy) : lerp(.98, 1.44, greet), dx = x - ends[k][0], dy = y - ends[k][1], d = Math.hypot(dx, dy);
        if (d < near) { x += dx / d * (near - d); y += dy / d * (near - d); }
        // Oil can't take a hand, so the water beside it reaches the other way.
        if (k && d < near + .3) turn = lerp(turn, Math.atan2(dy, dx), .8 * shy);
      }
      put(x, y, turn);
    }
    for (let i = 0; i < 7; i++) {
      const a = TILT + Math.PI + (i - 3) * .66 + .09 * Math.sin(t * 1.7 + i * 2), k = clamp(greet * 1.5 - i * .07);
      if (k <= 0) continue;
      const d = lerp(1.9, .97, k) + .05 * Math.sin(t * 3 + i), x = hx + d * Math.cos(a), y = hy + d * Math.sin(a);
      faded(c, k, () => {
        c.setLineDash([1.1, 1]);
        line(c, new Path2D(`M${(hx + .6 * Math.cos(a)) * BEAD} ${(hy + .6 * Math.sin(a)) * BEAD}L${(x - .12 * Math.cos(a)) * BEAD} ${(y - .12 * Math.sin(a)) * BEAD}`), mix(C.membrane, C.ink, .25), .5);
        c.setLineDash([]);
        put(x, y, a + (i % 2 ? .3 : Math.PI - .3));
      });
    }
  });
}

/** Far off, water is a fine stipple. It never enters the oily middle. */
function farWater(c: Pen, t: number, s: Water, alpha: number) {
  const oily = new Uint8Array(BOX_W * BOX_H);
  for (let i = 0; i < s.x.length; i++) if (i % 4) {
    const x = Math.floor(across(s.x[i] - BOX_W / 2) + BOX_W / 2), y = Math.floor(down(s.y[i] - BOX_H / 2) + BOX_H / 2);
    if (y >= 0 && y < BOX_H) oily[y * BOX_W + (x + BOX_W) % BOX_W] = 1;
  }
  const all = new Path2D();
  for (let i = 0; i < BOX_W; i++) for (let j = 0; j < BOX_H; j++) {
    if (luck(i, j, 9) > .62) continue;
    const x = i + luck(i, j, 3) + .5 * Math.sin(t * (1.6 + luck(i, j, 4)) + 7 * luck(i, j, 1)), y = j + luck(i, j, 5) + .5 * Math.cos(t * (1.8 + luck(i, j, 6)) + 7 * luck(i, j, 2));
    if (oily[Math.floor(clamp(y, 0, BOX_H - 1)) * BOX_W + Math.floor(clamp(x, 0, BOX_W - 1))]) continue;
    const px = (x - BOX_W / 2) * BEAD, py = (y - BOX_H / 2) * BEAD;
    all.moveTo(px + 1.8, py);
    all.arc(px, py, 1.8, 0, 7);
  }
  faded(c, alpha, () => { c.fillStyle = mix(C.membrane, C.paper, .52); c.fill(all); });
}

/** Water drifting in depth round the membrane: the part `behind` it, or the part in front. `inside` shows the water at the cut. */
function drops(c: Pen, t: number, v: View, behind: boolean, inside: number) {
  const stamp = waterStamp(), rand = brushRandom(303);
  for (let i = 0; i < 520; i++) {
    const a = rand() * 7, tall = (rand() - .5) * 74, out = 8 + 62 * Math.sqrt(rand()), w = .3 + rand();
    const p: Point = [out * Math.cos(a) + 1.6 * Math.sin(t * w + a), tall + 1.6 * Math.cos(t * w * 1.2 + 2 * a), out * Math.sin(a) * .8 + 1.5 * Math.sin(t * w + 3 * a)];
    if ((p[2] < 0) !== behind || Math.hypot(...p) < OUTSIDE + 2 && v.bend > .5) continue;
    if (v.bend < .5 && Math.abs(p[1]) < 7 && Math.hypot(p[0], p[2]) < DISC) continue;
    // Nothing in front of the membrane that could pass for a mark on it.
    if (!behind && (v.bend > .5 ? Math.hypot(p[0], p[1]) < OUTSIDE + 8 : p[1] > 0)) continue;
    const [x, y, near, k] = project(v, p), r = k * .36;
    faded(c, clamp(.75 + near / 90, .18, 1), () => {
      c.translate(x, y);
      c.rotate(a + Math.sin(t * w));
      c.drawImage(stamp, -r, -r, 2 * r, 2 * r);
    });
  }
  // Where the bubble is cut open, the same water shows on both sides of its wall.
  if (inside > 0 && !behind) for (let i = 0; i < 1100; i++) {
    const r0 = 1.95 * Math.sqrt(i + .5), a = i * 2.39996, w = .7 + i % 5 * .2;
    if (r0 > DISC / 2 - 5 && r0 < OUTSIDE + 2) continue;
    const [x, y, , k] = project(v, [r0 * Math.cos(a) + .7 * Math.sin(t * w + i), r0 * Math.sin(a) + .7 * Math.cos(t * w * 1.3 + i), 0]), r = k * .62;
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    faded(c, inside, () => {
      c.translate(x, y);
      c.rotate(i + Math.sin(t * w));
      c.drawImage(stamp, -r, -r, 2 * r, 2 * r);
    });
  }
}

/** Water that keeps running into the bare tails on the near side of the rim. */
function atRim(c: Pen, t: number, v: View, alpha: number) {
  for (let i = 0; i < 90; i++) {
    const a = Math.PI / 2 + (i / 90 - .5) * 1.9, w = 1.2 + luck(i, 1, 1), r0 = DISC + 1.7 + 3.4 * luck(i, 2, 1) + 1.1 * Math.sin(t * w * 1.8 + i), y0 = luck(i, 3, 1) * 9 - 7.5 + .8 * Math.sin(t * w + i * 2);
    const [x, y, , k] = project(v, [r0 * Math.cos(a), y0, r0 * Math.sin(a)]), r = k * .5;
    faded(c, alpha, () => {
      c.translate(x, y);
      c.rotate(i + Math.sin(t * w));
      c.drawImage(waterStamp(), -r, -r, 2 * r, 2 * r);
    });
  }
}

/** A needle of drawn glass, its tip at the frame's (x, y), coming from the upper right. */
function needle(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-.62);
  const body = new Path2D("M0 0L240 -15L760 -44L760 44L240 15Z");
  c.fillStyle = mix(C.machine, C.paper, .5);
  c.fill(body);
  c.fillStyle = mix(C.machine, C.paper, .18);
  c.fill(new Path2D("M0 0L240 5L760 12L760 44L240 15Z"));
  line(c, new Path2D("M60 -1.6L240 -7L760 -22"), wash(C.card, .8), 3);
  line(c, body, mix(C.machine, C.ink, .7), 2.4);
  c.restore();
}

const word = (c: Pen, text: string, x: number, y: number, alpha: number, color: string = C.ink, size = 24) =>
  say(c, text, x, y, { size, weight: 600, alpha, color });
const blue = () => mix(C.membrane, C.ink, .35), gold = () => mix(C.oil, C.ink, .55);

let pool: ReturnType<typeof lipids> | undefined;

function flat(c: Pen, t: number, m: Moments) {
  const loves = m("lipid", "头喜欢水", "Its head loves"), hides = m("lipid", "尾巴像油", "Its tail is"), joined = m("lipid", "头和尾", "And the two");
  const pour = m("lipid", "把很多", "Scatter"), ball = m("bilayer", "要是像油", "In one big ball"), sort = m("bilayer", "排成两层，头", "In two layers, the");
  const tail = m("bilayer", "尾巴对着尾巴", "tail to tail"), whole = Math.max(tail + .3, sort + 3.9);
  pool ??= lipids(pour, sort, whole);
  const out = ease(t, pour - .1, 2.6);
  const zoom = Math.exp(lerp(Math.log(NEAR), 0, out)) * through(t, [whole - 1.6, 1], [whole + .5, 1.36]);
  const { s } = pool(t), gone = 1 - ease(t, pour - .3, .4);
  const labels: Label[] = [
    { text: tr("头：喜欢水", "Head: loves water"), x: 216, y: 78, half: Number(tr("76", "124")), on: ease(t, loves + .2, .4) * gone, ink: blue() },
    { text: tr("尾巴：躲着水", "Tails: hide from water"), x: 740, y: 126, half: Number(tr("90", "154")), on: ease(t, hides + .2, .4) * gone, ink: gold() },
  ];

  // While the wrong answer is tried out, the others wait in the haze.
  const tried = during(t, ball - .2, sort + .1, .5);
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, 0, 0, zoom, () => {
    farWater(c, t, s, .75 * ease(out, .3, .5));
    c.globalAlpha *= 1 - .8 * tried;
    for (let m = LIPIDS - 1; m >= 0; m--) {
      const p: Spot[] = [];
      let x = across(s.x[4 * m] - BOX_W / 2), y = down(s.y[4 * m] - BOX_H / 2), fall = 0;
      if (m) {
        // The rest are poured in from above, and the water slows them.
        const age = t - pour - 1.5 * luck(m, 3, 3) ** 1.5;
        if (age <= 0) continue;
        fall = -46 * Math.exp(-age * 2.3);
      }
      for (let k = 0; k < 4; k++) {
        if (k) { x += across(s.x[4 * m + k] - s.x[4 * m + k - 1]); y += down(s.y[4 * m + k] - s.y[4 * m + k - 1]); }
        p.push([x * BEAD, (y + fall) * BEAD]);
      }
      if (!m && out < .75) {
        // Water pulls at the head and the tails shrink back, but the two can't part.
        const tug = during(t, joined, pour - .1, .5) * (.22 + .05 * Math.sin(t * 9)), curl = ease(t, hides, .8) * (1 - ease(t, pour, .6));
        const still = 1 - ease(t, pour, .6), sway = .05 * Math.sin(t * 1.3);
        FIRST.forEach(([fx, fy], k) => {
          const along = (k - 1.4) * tug, bend = curl * .16 * k * k * Math.sin(t * 1.9 + k * .5) * .4 + sway * (k - 1.4);
          const wx = fx + along * Math.cos(TILT) - bend * Math.sin(TILT), wy = fy + along * Math.sin(TILT) + bend * Math.cos(TILT);
          p[k] = [lerp(p[k][0], wx * BEAD, still), lerp(p[k][1], wy * BEAD, still)];
        });
        closeWater(c, t, p, ease(t, loves, .9), ease(t, hides, .9), 1 - ease(out, .25, .5), zoom, labels);
      }
      lipid(c, p, t, m * 1.7, m ? 0 : 1 - ease(out, .3, .5));
    }
  });
  for (const l of labels) word(c, l.text, l.x, l.y, l.on, l.ink, 30);
  if (tried > 0) balled(c, t, ball, sort, m("bilayer", "有些头", "some heads"));

  const on = 1 - ease(t, m.end("bilayer") - .5, .4);
  word(c, tr("水", "water"), 250, 112, ease(t, whole, .5) * on, blue(), 28);
  word(c, tr("水", "water"), 250, 412, ease(t, whole, .5) * on, blue(), 28);
  word(c, tr("油一样的尾巴", "oily tails"), 480, 262, ease(t, Math.max(tail, whole - .5), .4) * on, gold(), 32);
}

/** A clump like the oil's, in beads: a full round of heads outside, and those that got caught within. */
const CLUMP = (() => {
  const from = (x: number, y: number, a: number): Spot[] => [0, 1, 2, 3].map(k => [x + k * Math.cos(a), y + k * Math.sin(a)]);
  const outer = Array.from({ length: 38 }, (_, i) => {
    const a = i * Math.PI / 19, r = 8.1 + .3 * (luck(i, 1, 2) - .5);
    return from(r * Math.cos(a), r * Math.sin(a), a + Math.PI + .5 * (luck(i, 2, 2) - .5));
  });
  const caught = [[-2.6, -2.9, .4], [2.5, -3.2, 2.2], [3.6, .7, 3.5], [.3, .2, 5.4], [-3.7, 1.1, .9], [-1, 4, 5.5], [2.6, 3.9, 3.9]].map(([x, y, a]) => from(x, y, a));
  return { outer, caught };
})();

/** The wrong answer, tried out: they come together like oil, and the heads in the middle are cut off from the water. */
function balled(c: Pen, t: number, ball: number, sort: number, some: number) {
  const zoom = 1.75, come = ease(t, ball - .2, 1.3), go = ease(t, sort - .25, .5), seen = ease(t, some, .4) * (1 - go);
  const place = (p: Spot[], i: number): Spot[] => {
    const a = luck(i, 5, 2) * 7, far = 9 * (1 - come) + 5 * go, sway = .12 * Math.sin(t * 2.1 + i * 1.7);
    return p.map(([x, y]) => [(x + far * Math.cos(a) + sway) * BEAD, (y + far * Math.sin(a) + sway) * BEAD]);
  };
  const { outer, caught } = CLUMP;
  camera(c, 0, 0, zoom, () => faded(c, ease(t, ball - .2, .6) * (1 - go), () => {
    faded(c, come ** 3, () => { c.beginPath(); c.arc(0, 0, 7.6 * BEAD, 0, 7); c.fillStyle = mix(C.oil, C.paper, .3); c.fill(); });
    [...outer, ...caught].forEach((p, i) => lipid(c, place(p, i), t, i * 1.7, .4));
    caught.forEach((p, i) => {
      const [x, y] = place(p, outer.length + i)[0], r = BEAD * (.98 + .08 * Math.sin(t * 5 + i));
      faded(c, seen, () => { for (const [ink, wide] of [[C.paper, 4.6], [C.selfish, 2.6]] as const) { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = ink; c.lineWidth = wide; c.stroke(); } });
    });
  }));
  word(c, tr("像油一样抱成团", "balled up, like oil"), W / 2, 34, ease(t, ball + .3, .4) * (1 - go), gold(), 28);
  word(c, tr("碰不到水的头", "cut off from water"), Number(tr("806", "824")), 270, seen, C.selfish, 26);
}

/** Which way the needle's hole looks. A unit vector. */
const HOLE: Point = [.3, .34, Math.sqrt(1 - .3 ** 2 - .34 ** 2)];

const faraway = () => cached("faraway", () => plate(W, H, c => membrane(c, 0, { unit: 9.6, pitch: .4, look: [0, 0, 0], spin: 2, bend: 1, cut: 99, glow: 0 })));

function solid(c: Pen, t: number, m: Moments) {
  const rise = m.end("bilayer") - .4, edge = m("seal", "看它的边", "Look at the edge"), what = m("seal", "怎么办", "What can it do");
  const curl = m("seal", "弯过来", "Curl up"), shut = m("seal", "一个圆圆的小泡", "There's a bubble") + .3;
  const inside = m("seal", "里面是水", "with water inside"), outside = m("seal", "外面也是水", "water outside"), nobody = m("seal", "没有人砌墙", "Nobody");
  const poke = m("heal", "戳它一下", "Poke"), crowd = m("heal", "旁边的分子", "the neighbors"), closed = m("heal", "口子就合上了", "and the hole closes") + .7;

  // Let the shut bubble be seen whole before it is cut open.
  const slice = Math.max(inside - 1, shut + .8);
  // It hesitates, sways, and once it is well bent nothing holds it back.
  // The mouth narrows evenly and slows down at the end, so that its last closing can be seen.
  const bent = curl + 1.3, mouth = Math.cos(.24 * Math.PI / 2) * (1 - ease(t, bent, shut - bent));
  const bend = t >= shut ? 1 : t > bent ? Math.acos(mouth) * 2 / Math.PI : through(t, [curl - .3, 0], [curl + .9, .2], [bent, .24]);
  const gap = through(t, [poke + .1, 0], [poke + .75, 5.4], [crowd, 5.6], [closed, 0]) + .22 * Math.sin(t * 7) * during(t, poke + .4, closed - .3);
  const cut = through(t, [rise + .2, 0], [rise + 1.7, 50], [slice - .05, 50], [slice, 30], [slice + 1.3, 0], [nobody - .1, 0], [nobody + 1.3, 40], [nobody + 1.4, 99]);
  const aside = ease(t, m.end("seal") - .1, 1.6);
  const v: View = {
    unit: through(t, [rise, BEAD * 1.36], [rise + 2.2, 8], [edge - .3, 8], [edge + 1.1, 17], [what - .3, 17], [what + 1.1, 8], [shut, 8.4], [m.end("seal") - .1, 8.4], [poke + .2, 20], [closed - .2, 20], [m("heal", "你的每一个细胞", "Every one of") + .3, 36]),
    pitch: through(t, [rise, .02], [rise + 2.4, .56], [edge - .3, .56], [edge + 1.1, .3], [what - .3, .3], [what + 1.1, .62], [shut, .6], [slice, .6], [slice + 1.2, .1], [nobody, .1], [nobody + 1.6, .32]),
    look: [aside * HOLE[0] * 22, through(t, [rise, 0], [rise + 2.2, -2], [edge - .3, -2], [edge + 1.1, -2.5], [what - .3, -2.5], [what + 1.1, -2.5], [curl + 1.3, 2.2], [shut, 0]) + aside * HOLE[1] * 22, through(t, [edge - .3, 0], [edge + 1.1, 36], [what - .3, 36], [what + 1.1, 0]) + aside * HOLE[2] * 22],
    spin: .1 * (t - rise) + .9 * ease(t, nobody, 6) - .1 * Math.max(0, t - poke),
    bend: Math.min(1, bend),
    cut,
    glow: Math.max(ease(t, edge, .5) * (1 - ease(t, shut, .3)) * (.8 + .2 * Math.sin(t * 5)), gap > .3 ? .8 : 0),
    hole: gap > .05 ? { to: HOLE, radius: gap } : undefined,
    shut: t >= shut ? t - shut : undefined,
  };
  c.drawImage(ground("water"), 0, 0, W, H);
  const wet = ease(t, slice + .7, .7) * (1 - ease(t, nobody, .7));
  drops(c, t, v, true, 0);
  // Elsewhere in the same water, other sheets have shut as well.
  const others = ease(t, nobody + .4, 2) * (1 - aside);
  if (others > 0) for (const [x, y, k] of [[-318, -128, .3], [342, 104, .21], [300, -164, .13]]) {
    const drift = v.unit / 8.4, w = W * k * drift, h = H * k * drift;
    faded(c, others * (.3 + k), () => c.drawImage(faraway(), W / 2 + (x + 9 * Math.sin(t * .4 + x)) * drift - w / 2, H / 2 + (y + 7 * Math.cos(t * .5 + x)) * drift - h / 2, w, h));
  }
  membrane(c, t, v);
  if (wet) {
    const [x, y, , k] = project(v, [0, 0, 0]);
    faded(c, wet * .94, () => {
      c.beginPath();
      c.arc(x, y, (OUTSIDE - 6.6) * k, 0, 7);
      c.clip();
      c.drawImage(ground("water"), 0, 0, W, H);
    });
  }
  faded(c, 1 - ease(t, rise + .1, .5) + wet, () => section(c, t, v));
  drops(c, t, v, false, wet);
  const touch = ease(t, edge + .2, .7) * (1 - ease(t, what - .2, .6));
  if (touch) atRim(c, t, v, touch);

  if (t > poke - 1) {
    const [x, y] = project(v, HOLE.map(h => h * (OUTSIDE - 2)) as Point), away = through(t, [poke - .9, 1], [poke + .35, 0], [poke + .8, 0], [poke + 1.7, 1]);
    if (away < 1) needle(c, x + 560 * away, y - 400 * away);
  }
  word(c, tr("露在水里的尾巴", "tails touching water"), 480, 398, during(t, m("seal", "这一圈尾巴", "All the way around"), what, .4), gold(), 28);
  word(c, tr("水", "water"), 480, 258, ease(t, Math.max(inside, slice + .8), .4) * (1 - ease(t, nobody, .4)), blue(), 34);
  word(c, tr("水", "water"), 160, 258, ease(t, Math.max(outside, slice + 1.3), .4) * (1 - ease(t, nobody, .4)), blue(), 34);
}

function outward(c: Pen, t: number, m: Moments) {
  const back = m("heal", "你的每一个细胞", "Every one of"), wrapped = m("heal", "就是这样一层膜", "in a membrane"), thick = m("heal", "把它叠上", "Stack up");
  const leave = ease(t, thick - .35, 1.7);
  // Out along the cell's right edge, which stays in view from single heads to the whole cell.
  const near = nearer(1.8 * CLOSE, 21.5, Math.sin(clamp((t - back) / 3.2) * Math.PI / 2) ** 2);
  const edge = lerp(850, W / 2 + RIM * 21.5, ease(t, back + 1.6, 1.6)), x0 = RIM - (edge - W / 2) / near;
  const e: Eye = { scale: nearer(near, 2, leave), x: lerp(x0, 84, leave), y: lerp(0, -50, leave) };
  const count = 20_000 ** ease(t, thick + .7, 1.7);
  c.drawImage(ground("water"), 0, 0, W, H);
  world(c, t, e, t > thick + .7 ? count / 20_000 : 0);
  const [x, y] = spot(e, 0, 0), r = cellRadius(e);
  const see = ease(t, Math.max(wrapped - .2, back + 2.6), .5), aside = ease(t, thick - .1, .8), lx = lerp(822, 132, aside), ly = lerp(150, 132, aside), R = 86;
  faded(c, see, () => lens(c, lx, ly, R * lerp(.6, 1, see), x + r * .99 * Math.cos(leave * -2.6 - .45), y + r * .99 * Math.sin(leave * -2.6 - .45)));
  word(c, tr("细胞膜", "cell membrane"), lx, ly + 114, see * (1 - ease(t, thick - .2, .25)), blue(), 26);
  const { corner, foot, stack } = cliff(e), on = ease(t, thick + 1, .5), middle = (corner[1] + foot[1]) / 2;
  faded(c, on, () => page(c, 700, 104, corner[0], corner[1], PAPER_TOP * e.scale));
  word(c, tr("一张纸的厚度", "thickness of a sheet of paper"), corner[0] + 270, middle - 14, on, C.ink, Number(tr("38", "31")));
  const pile = ease(t, thick + .6, .3);
  say(c, Math.round(count).toLocaleString("en"), stack[0] - 40, foot[1] - 35, { size: 36, weight: 700, color: blue(), align: "right", alpha: pile });
  say(c, tr("层膜叠起来", "membranes, stacked"), stack[0] - 40, foot[1] - 5, { size: 22, weight: 600, color: blue(), align: "right", alpha: pile });
}

export function paint(c: Pen, t: number, m: Moments) {
  const rise = m.end("bilayer") - .4, back = m("heal", "你的每一个细胞", "Every one of");
  if (t < rise + .5) flat(c, t, m);
  if (t >= rise && t < back + .3) faded(c, ease(t, rise, .5), () => solid(c, t, m));
  if (t >= back - .1) faded(c, ease(t, back - .1, .4), () => outward(c, t, m));
}
