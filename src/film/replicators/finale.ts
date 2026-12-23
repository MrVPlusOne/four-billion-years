// The whole film in half a minute. Someone meets their own eye in a mirror, the three
// ingredients and a coin go into its pupil, a pair of eyes comes out, and
// through the hole they still have lies the soup where the next film begins.
import { dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { density } from "../../sims/lib";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { EYE as CUTAWAY, along, black, eyeball, iris, lands, lids, sclera } from "./blindspot-art";
import { APART, DISC, EYE, FACE, PUPIL, STARE, SURFACE, atMirror, coin, gaze, molecules, onlooker, retina, wall, water } from "./finale-art";
import { ingredient } from "./three";

export function paint(c: Pen, t: number, m: Moments) {
  const reason = m("finale", "也因为只能", "And because");
  const back = m("finale", "回到那锅汤里", "back into the soup"), search = m("finale", "去找", "to look for"), first = m("finale", "第一堵墙", "that first wall");
  const end = m("end");
  if (t < turned(m) - .3) recipe(c, t, m);
  else if (t < back + 1.6) pair(c, t, m);
  const build = (k: number) => wall(c, t, k, 122);
  const placed = (t - search + .2) / (first + 1.3 - search);
  if (t >= end) {
    // The open ring draws back between the places for two videos.
    endCard(c, t, end, m.end("end"), tr("一锅沸腾的汤", "A Boiling Soup"), () => {
      const k = ease(t, end, 1.6);
      c.translate(W / 2, lerp(312, 285, k));
      c.scale(lerp(1, .34, k), lerp(1, .34, k));
      build(1);
    }, tr("第一堵墙，是谁砌的？", "Who built the first wall?"));
    return;
  }
  // The dark in the middle of the hole opens onto the water.
  const dive = ease(t, back - .15, 1.6);
  if (t < reason || dive <= 0) return;
  c.save();
  c.beginPath();
  c.arc(W / 2, 262, 620 * dive ** 3, 0, 7);
  c.clip();
  water(c, t);
  // What floats in it comes up to meet us.
  c.translate(W / 2, 262);
  c.scale(lerp(.4, 1, dive), lerp(.4, 1, dive));
  c.translate(-W / 2, -262);
  molecules(c, t);
  c.translate(W / 2, 312);
  if (placed > 0) build(placed);
  c.restore();
}

/** When the recipe is told, and its dark has long opened onto the two eyes. */
const turned = (m: Moments) => m("finale", "也因为只能", "And because") - .35;

// ------------------------------------------------------- one eye, up close

interface View {
  /** Where in the frame the eye on the right is, and how many frame units one unit of the face takes. */
  x: number;
  y: number;
  zoom: number;
  pupil: number;
  /** Whether the face is seen in its mirror, with the room round it. */
  mirror?: boolean;
}

/** Look at the face, or at one eye of it when that is all there is room for. `inside` paints what the pupil shows, centred on it, in frame units. */
function look(c: Pen, v: View, inside?: (radius: number) => void) {
  const s = v.zoom * EYE;
  c.save();
  c.translate(v.x, v.y);
  // Both drawings are the same eye, so one can take over from the other.
  if (v.x - 830 * s > 0 || v.x + 830 * s < W) {
    c.scale(v.zoom, v.zoom);
    c.translate(-APART, 0);
    if (v.mirror) atMirror(c, 1 - ease(Math.log(v.zoom), 0, 1.4));
    else {
      gaze(c);
      nose(c);
    }
  } else {
    c.save();
    c.scale(s, s);
    sclera(c);
    iris(c, v.pupil);
    // The lids leave the frame as we come closer.
    const wide = 1 + clamp((s - .8) / .5);
    c.scale(wide, wide);
    if (wide < 2) lids(c, 0);
    c.restore();
    if (inside) {
      const r = v.pupil * s;
      c.save();
      c.beginPath();
      c.arc(0, 0, r * .985, 0, 7);
      c.clip();
      inside(r);
      c.restore();
    }
  }
  c.restore();
}

/** The nose between the two eyes, for when they are close enough to miss it. */
function nose(c: Pen) {
  const ink = mix(mix(mix(C.proton, C.selfish, .4), C.ink, .5), C.ink, .2);
  // Soft shade only: one side of the bridge, light along its top, and under the tip.
  c.drawImage(cached("finale-nose", () => plate(280, 400, c => {
    c.scale(4, 4);
    c.translate(35, 28);
    c.filter = `blur(${10 * density()}px)`;
    fill(c, "M-10 -16C-8 0-12 20-20 40C-22 52-14 58-10 52C-6 36-6 8-5 -14Z", wash(ink, .24));
    fill(c, "M0 -8C4 12 5 30 6 46C3 50-1 50-2 46C-2 30-2 10 0 -8Z", wash(C.paper, .3));
    fill(c, "M-14 58C-6 64 8 64 16 58C10 68-8 68-14 58Z", wash(ink, .3));
  })), -35, -28, 70, 100);
}

/** What can be seen through a pupil of radius `r`: the back of the eye, `scale` large, dark towards the edge. (x, y) is where its hole lies. */
function fundus(c: Pen, t: number, r: number, x: number, y: number, scale: number, light: number) {
  if (light <= 0) return;
  faded(c, light, () => {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    retina(c, t);
    c.restore();
  });
  const edge = new Path2D();
  edge.arc(0, 0, r, 0, 7);
  for (let i = 1; i < 30; i++) line(c, edge, wash(black, .07), r * .035 * i);
}

// ------------------------------------------- the recipe, and what it built

const BIG = 1.3 / EYE;

function recipe(c: Pen, t: number, m: Moments) {
  const start = m("finale"), think = m("finale", "想想眼睛里", "think about"), hole = m("finale", "那个洞", "the hole");
  const words = [m("finale", "会复制", "Copying"), m("finale", "会抄错", "mistakes"), m("finale", "地方不够", "not enough room")];
  const chance = m("finale", "有时候看本事", "Sometimes an advantage"), skill = m("finale", "本事", "an advantage"), luck = m("finale", "运气", "luck");
  // The coin shows its second side for a full second before everything goes into the dark.
  const so = Math.max(m("finale", "就这样", "That was enough"), luck + 1.2);
  const k = ease(t, think - .15, 1.75), into = ease(t, so + .28, .62);
  const gather = ease(t, chance - .3, .7);
  const x = lerp(FACE.x + APART, W / 2, k), y = lerp(lerp(FACE.y, 366, k), 338, gather);
  const zoom = lerp(1, 1.03, clamp((t - start) / 1.6)) * BIG ** k * 5 ** into;
  const pupil = through(t, [hole + .2, PUPIL], [hole + 1, 90], [chance - .2, 90], [chance + .6, 142]) + (k === 1 ? 2.4 * Math.sin(t * 2.6) : 0);
  look(c, { x, y, zoom, pupil, mirror: true }, r => {
    const seen = ease(t, hole - .1, .6) * (1 - ease(t, chance - .3, .5)), d = 15;
    fundus(c, t, r, -STARE * d / DISC, -5, d / DISC, .85 * seen);
    faded(c, seen, () => ring(c, -STARE * d / DISC, -5, d * 1.6, d * 1.7, ease(t, hole + .1, .5), mix(C.energy, C.paper, .5)));
  });
  faded(c, ease(t, hole + .3, .4) * (1 - ease(t, chance - .6, .4)), () => {
    const slip = new Path2D(), word = tr("盲点", "Blind spot"), size = { size: 36, weight: 700, halo: false };
    const wide = say(c, word, 0, 0, { ...size, alpha: 0 }) + 36;
    slip.roundRect(214 - wide / 2, 412, wide, 60, 10);
    line(c, "M250 424L372 366", C.paper, 7);
    line(c, "M250 424L372 366", C.ink, 2.6);
    fill(c, slip, C.paper);
    line(c, slip, C.ink, 1.8);
    say(c, word, 214, 443, size);
  });
  if (k < .5) {
    // Whoever stands at the mirror is nearer, and slides away first.
    const z = BIG ** (1.25 * k);
    c.save();
    c.translate(-70 - 330 * (z - 1), -34 + 40 * (z - 1));
    c.scale(1.2 * z, 1.2 * z);
    onlooker(c);
    c.restore();
  }

  const spots = [[176, 262], [W / 2, 138], [784, 262]];
  for (const i of [0, 1, 2] as const) {
    const since = t - words[i];
    const fall = ease(t, so - .12 + .06 * i, .45), here = ease(since, -.12, .34);
    if (here <= 0 || fall >= 1) continue;
    const size = 196 * here * (1 + .06 * through(since, [.1, 0], [.26, 1], [.6, 0])) * (1 - .93 * fall);
    ingredient(c, i, lerp(spots[i][0], x, fall), lerp(spots[i][1], y, fall), size, since);
  }

  // Up out of the dark, one face at a time, and back into it.
  const rise = ease(t, chance + .1, .55), drop = ease(t, so + .1, .38);
  if (rise > 0 && drop < 1) {
    const turn = through(t, [chance + .1, -2.5 * Math.PI], [skill + .05, 0], [luck - .2, .16], [luck + .22, 3 * Math.PI], [so + .1, 3 * Math.PI + .16], [so + .48, 5 * Math.PI]);
    const high = 6 * Math.sin(Math.PI * clamp((t - chance) / (so - chance)));
    coin(c, W / 2, lerp(y, 342 - high, rise * (1 - drop)), 100 * rise * (1 - drop) + 3, turn, [tr("本事", "edge"), tr("运气", "luck")]);
  }
  // The dark opens onto daylight, and onto the pair of eyes that came of it.
  if (into > .3) faded(c, ease(t, so + .52, .45), () => facing(c, t, m));
}

// ---------------------------------------------------------- a pair of eyes

/** Frame units to one of the face's when both eyes are in view, and where they are. */
const PAIR = 4, LEVEL = 232;

/** Both eyes look at us, and we come closer to one of them. */
function facing(c: Pen, t: number, m: Moments) {
  const so = m("finale", "就这样", "That was enough"), reason = m("finale", "也因为只能", "And because"), left = m("finale", "留下了", "it left");
  const k = ease(t, reason + .75, left + .45 - reason - .75), slow = 1 + .05 * clamp((t - so) / (reason + .75 - so));
  if (k < 1) c.drawImage(ground("water"), 0, 0, W, H);
  look(c, { x: lerp(W / 2 + APART * PAIR * slow, W / 2, k), y: lerp(LEVEL, 262, k), zoom: PAIR * slow * 2.4 ** k, pupil: PUPIL });
}

/** Where the eye that is cut open stands, its size, and where its nerve leaves it. */
const CUT = { x: 590, y: 240, size: 1.2 }, [EXIT_X, EXIT_Y] = lands(CUTAWAY.patch);

/** One of them cut open, to the hole it still has at its back, and through. */
function pair(c: Pen, t: number, m: Moments) {
  const left = m("finale", "留下了", "it left"), hole = m("finale", "去不掉的洞", "a hole that never"), back = m("finale", "回到那锅汤里", "back into the soup");
  const dive = ease(t, back - .15, 1.6), open = ease(t, left - .15, .6);
  if (open < 1) facing(c, t, m);
  if (!open) return;
  // Its back wall comes to the middle as we go through the hole in it.
  const near = 14 ** dive, sx = CUT.x + EXIT_X * CUT.size, sy = CUT.y + EXIT_Y * CUT.size;
  faded(c, open, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    c.save();
    c.translate(lerp(sx, W / 2, dive), lerp(sy, 262, dive));
    c.scale(CUT.size * near, CUT.size * near);
    c.translate(-EXIT_X, -EXIT_Y);
    eyeball(c);
    // Messages leave through it all the time.
    for (let i = 0; i < 6; i++) dot(c, ...along((t * .45 + i / 6) % 1, i % 4 - 1.5), 2.6, C.energy);
    c.restore();
  });
  const seen = 1 - ease(t, back - .4, .35);
  faded(c, seen, () => ring(c, sx, sy, 44, 46, ease(t, hole - .15, .55)));
  say(c, tr("盲点", "Blind spot"), sx - 62, sy - 6, { size: 34, weight: 700, align: "right", alpha: ease(t, left + .4, .5) * seen });
}

/**
 * The closing screen of a film, from second `from` to `to`: the title of the
 * next one over dark water, with calm places left for two videos, each about
 * 300 × 169, around (280, 285) and (680, 285). `behind` adds to the water, and
 * `question` is one line under the title that the next film will answer.
 */
export function endCard(c: Pen, t: number, from: number, to: number, next: string, behind?: () => void, question?: string) {
  water(c, t);
  stir(c, t, ease(t, from, 2));
  molecules(c, t, lerp(1, .55, ease(t, from, 1.5)));
  c.save();
  behind?.();
  c.restore();
  const words = { color: C.paper, halo: false };
  say(c, tr(`下一集 · ${next}`, `Next · ${next}`), W / 2, question ? 78 : 104, { ...words, size: 44, weight: 600, serif: true, alpha: ease(t, from + .5, .9) });
  if (question) say(c, question, W / 2, 132, { ...words, size: 30, weight: 600, color: mix(C.energy, C.paper, .5), alpha: ease(t, from + 1.1, .9) });
  const alpha = ease(t, from + 1.6, .9);
  say(c, tr("四十亿年 · 一门从第一性原理讲起的生物课", "Four Billion Years · a biology course from first principles"), W / 2, 414, { ...words, size: 23, alpha });
  say(c, tr("ottercopus.com/fourbillion", "ottercopus.com/fourbillion/en"), W / 2, 449, { ...words, size: 24, weight: 600, color: mix(C.energy, C.paper, .4), alpha });
  c.fillStyle = wash(black, .96 * ease(t, to - 1, .95));
  c.fillRect(0, 0, W, H);
}

/** One shaft of light under the surface, soft at its sides and gone at its foot. */
const beam = () => plate(200, 330, c => {
  c.filter = `blur(${11 * density()}px)`;
  fill(c, "M70 -40H130L160 370H40Z", wash(mix(C.membrane, C.water, .7), .34));
  c.filter = "none";
  c.globalCompositeOperation = "destination-in";
  const fall = c.createLinearGradient(0, 0, 0, 330);
  fall.addColorStop(0, "#000");
  fall.addColorStop(1, "#0000");
  c.fillStyle = fall;
  c.fillRect(0, 0, 200, 330);
});

/** The dark water on the move: a swell over its surface, light swaying down through it and bubbles going up. */
function stir(c: Pen, t: number, k: number) {
  const pale = mix(C.membrane, C.water, .7), swell = (x: number, n: number) => 7 * Math.sin(x * .011 - t * (.9 + .2 * n) + 2 * n) + 4 * Math.sin(x * .024 + t * .7 + n);
  faded(c, k, () => {
    for (let i = 0; i < 7; i++) {
      const x = 70 + i * 145 + 46 * Math.sin(t * .42 + i * 1.7), wide = 26 + 12 * Math.sin(t * .6 + i * 2.6), lean = 60 + 34 * Math.sin(t * .35 + i);
      faded(c, .7 + .3 * Math.sin(t * .8 + i * 2.1), () => {
        c.save();
        c.translate(x, SURFACE + 5);
        c.transform(wide / 30, 0, -lean / 330, 1, 0, 0);
        c.drawImage(cached("finale-beam", beam), -100, 0, 200, 330);
        c.restore();
      });
    }
    for (let n = 0; n < 3; n++) {
      const p = new Path2D();
      for (let x = 0; x <= W; x += 12) p.lineTo(x, SURFACE + 7 + n * 15 + swell(x, n));
      line(c, p, wash(pale, [.6, .3, .16][n]), 2);
    }
    for (let i = 0; i < 26; i++) {
      const rise = (t * (.07 + .05 * ((i * 7) % 10) / 10) + i * .618) % 1, y = lerp(H + 10, SURFACE + 26, rise), x = (i * 397) % W + 9 * Math.sin(t * 1.3 + i * 2);
      c.beginPath();
      c.arc(x, y, 1.8 + (i * 5) % 4 * .9, 0, 7);
      c.strokeStyle = wash(pale, .6 * Math.min(1, 6 * rise, 8 * (1 - rise)));
      c.lineWidth = 1.3;
      c.stroke();
    }
  });
}
