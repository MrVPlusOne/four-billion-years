// How an eye can be built step by step. One sheet of light sensors on a small
// animal sinks into a cup, closes to a pinhole and grows a lens. A round view
// beside it shows what its back receives, computed from the same light.
import type { Pen } from "../../sims/illustration";
import { dot, fill, line } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import {
  AXIS, CLOSER, FISH_X, WIDE, arrive, between, body, caught, cone, face, field, fish, form, globe, gold, lens, nerve, NIGHT, patchOf, pit, reef,
  rock, shade, sight, sunbeams, sunlit, tone, worm, type Eye,
} from "./eye-art";

const CUP = 1.3, SMALL = 6;

/** Where the finished eye and its view come to rest in the closing row of four. */
const column = (i: number) => ({ x: 48 + i * 222, floor: 438 });
const PLATE = 198, SEEN = 48;

const mote = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); };

/** Specks in the water, so that it is never quite still. */
function motes(c: Pen, t: number) {
  for (let i = 0; i < 46; i++) {
    const x = (mote(i, 1) * 1040 + t * (4 + 7 * mote(i, 2))) % 1040 - 40, y = mote(i, 3) * 540 + 7 * Math.sin(t * .5 + i);
    dot(c, x, y, .8 + 1.7 * mote(i, 4), wash(C.card, .75));
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const flat = m("patch", "先从一片感光细胞开始", "Start with a flat patch");
  const dark = m("patch", "它只分得清亮和暗", "It can tell light from dark");
  const sink = m("patch", "要是这一片往里凹成一个坑", "Now let the patch sink in");
  const knows = m("patch", "马上就知道光从哪里来", "suddenly it knows");
  const blur = m("blur");
  const two = m("blur", "水里有两条鱼", "There are two fish");
  const point = m("blur", "鱼身上的一个亮点", "Watch a single bright point");
  const spreads = m("blur", "光散开来", "Its light spreads out");
  const every = m("blur", "所有的点都这样叠在一起", "All the other points");
  const lost = m("blur", "就什么也认不出来", "nothing can be made out");
  // The pile-up is seen whole before it turns into what the eye makes of it.
  const merge = lost + .15, turnTaken = clamp((lost - every) / 3.1, .6, 1.1);
  const closes = m("pinhole");
  const apart = m("pinhole", "两条鱼分开了", "Now there are two fish");
  const grows = m("lens");
  const widens = m("lens", "口子可以重新张开", "The opening can widen again");
  const bends = m("lens", "进来的光拐个弯", "the light bends");
  const tails = m("lens", "连鱼尾巴都看清了", "Now you can even see their tails");
  const route = m("lens", "这是一条可能的路", "This is one possible route");
  const useful = m("lens", "每走一步", "every step was useful");

  // The one eye, at this moment of its history.
  // The pit turns to look sideways, slowly enough to be followed.
  const round = ease(t, blur - .3, 3.2);
  const open = through(t, [closes + .1, WIDE], [closes + 2, SMALL], [widens, SMALL], [widens + 1.3, WIDE - 4]);
  const eye = between(pit(CUP * ease(t, sink, 2)), globe(open, ease(t, bends, 1.3), ease(t, grows + .1, 1.1)), round);
  const slope = through(t, [sink, .3], [sink + 2, 1.08], [knows + .5, 1.08], [knows + 2.6, -1.08]);

  // A big fish passes between the patch and the sun.
  const passing = lerp(1330, -520, clamp((t - dark + .7) / (sink + .6 - dark + .7)));
  const shadow = clamp((330 - Math.abs(passing - 400)) / 60);
  const sun = 1 - .92 * shadow;

  // Two small ones come to be looked at.
  const swim = 1 - ease(t, two + .6, 2);
  const upper = { x: FISH_X - 330 * swim + 5 * Math.sin(t * .7), y: 210 + 3 * Math.sin(t * .9) };
  const lower = { x: FISH_X - 6 - 370 * swim + 5 * Math.sin(t * .6 + 2), y: 306 + 3 * Math.sin(t * .8 + 1) };
  const pair = (c: Pen, against = false) => {
    fish(c, upper.x, upper.y, .93, 1, t, against);
    fish(c, lower.x, lower.y, .88, -1, t + .7, against);
  };
  const points = [
    { at: spreads - .2, x: upper.x, y: upper.y - 6 },
    { at: every, x: lower.x - 26, y: lower.y - 2 },
    { at: every + turnTaken, x: upper.x - 60, y: upper.y },
    { at: every + 2 * turnTaken, x: lower.x + 58, y: lower.y + 2 },
  ];
  if (t > blur - .5) face(c => {
    c.drawImage(cached("eye-reef", reef), 0, 0, W, 540);
    pair(c, true);
  });

  // ---------- where everything is ----------
  const close = ease(t, flat - .3, 2.4), scale = .092 * (1.32 / .092) ** close, turn = Math.PI / 2 * (1 - round);
  const back = ease(t, route, 1.3), last = column(3);
  const window = {
    x: lerp(-90, last.x, back), y: lerp(-90, last.floor - 2 * SEEN - 16 - PLATE, back),
    w: lerp(W + 180, PLATE, back), h: lerp(720, PLATE, back),
  };
  const glide = { x: lerp(350, 215, clamp((t - m("patch") + .5) / (flat - m("patch") + 1.5))), y: 268 + 5 * Math.sin(t * .8) };
  const place = (c: Pen) => {
    const fx = lerp(lerp(400, 480, round), 532, back), fy = lerp(lerp(AXIS, 270, round), AXIS, back);
    const sx = lerp(lerp(lerp(glide.x, 400, close), 470, round), last.x + PLATE / 2, back);
    const sy = lerp(lerp(lerp(glide.y, 205, close), 270, round), last.floor - 2 * SEEN - 16 - PLATE / 2, back);
    c.translate(sx, sy);
    c.rotate(turn);
    const z = lerp(lerp(scale, 1, round), .54, back);
    c.scale(z, z);
    c.translate(-fx, -fy);
  };

  // ---------- the scene ----------
  if (back > 0) row(c, t, back, route, useful);
  // Close to the retina while the picture on it is sharp enough to look at.
  const near = ease(t, tails - .5, 1.4) * (1 - back), zoom = 1 + .5 * near;
  c.save();
  c.translate(W / 2, 262);
  c.scale(zoom, zoom);
  c.translate(-lerp(W / 2, 706, near), -262);
  c.save();
  const frame = new Path2D();
  frame.roundRect(window.x, window.y, window.w, window.h, 7 * back);
  c.clip(frame);
  c.save();
  const drift = 1.02 + .1 * close * (1 - round);
  c.translate(W / 2, 200);
  c.scale(drift, drift);
  c.translate(-W / 2, -200);
  c.drawImage(cached("eye-reef", reef), 0, 0, W, 540);
  c.restore();
  motes(c, t);

  const cut = ease(scale, .3, .45);
  const rays = cut * (1 - round);
  if (cut < 1) {
    c.save();
    c.translate(lerp(glide.x, 400, close), lerp(glide.y, 205, close));
    c.scale(scale * CLOSER, scale * CLOSER);
    worm(c, t, lerp(2.3, 1, close));
    c.restore();
  }
  c.save();
  place(c);
  const seen = ease(t, apart - .15, .7);
  const alone = ease(t, point, .6) * (1 - ease(t, merge, .8)) + ease(t, closes, .5) * (1 - seen);
  const traced = (i: number) => i && t > merge + .8 ? 0 : ease(t, points[i].at + (i ? .2 : 0), i ? .65 : 1.6);
  /** How strongly each of them is drawn: the newest stands out, and only the first outlasts the pile-up. */
  const strength = (i: number) => {
    const next = points[i + 1], older = next ? .72 * ease(t, next.at + .1, .4) : 0, over = ease(t, merge, .8);
    return i ? (1 - older) * (1 - over) : 1 - older * (1 - over);
  };
  // Between which heights each of those points lights the retina.
  const lands = alone > 0 ? points.map((p, i) => {
    const on = clamp(traced(i) * 5 - 4), hole = form(eye).open;
    return { on, from: arrive(eye, p.y - AXIS, 0, -hole, 0)[0], to: arrive(eye, p.y - AXIS, 0, hole, 0)[0] };
  }) : [];
  const cells = (y: number, front: boolean) => {
    const lit = .08 + .92 * sunlit(eye, y, 0, slope) * sun;
    if (round <= 0) return lit;
    if (front) return lit * (1 - round);
    const image = tone(caught(eye, y, 0)) * 1.1;
    return lerp(lit, lerp(image, Math.max(0, ...lands.map(l => y > l.from && y < l.to ? l.on : 0)), alone), round);
  };
  faded(c, rays * sun, () => sunbeams(c, eye, slope, 1, t));
  if (t > two - .5) pair(c);
  faded(c, cut, () => body(c, eye, cells));
  points.forEach((p, i) => {
    if (t > p.at) faded(c, strength(i), () => cone(c, eye, p.x, p.y, traced(i)));
  });
  lens(c, eye);
  if (t > point) points.forEach((p, i) => faded(c, (i ? 1 - ease(t, merge, .8) : 1) * (1 - back), () => glint(c, p.x, p.y, t, ease(t, i ? p.at : point, .5))));
  c.restore();
  if (shadow > 0 || Math.abs(passing - 400) < 860) faded(c, cut, () => {
    fish(c, passing, 34, 3.6, -1, t * .5);
  });
  c.restore();
  if (back > 0) faded(c, back, () => line(c, frame, C.ink, 1.6));

  // ---------- what it sees ----------
  const r = lerp(lerp(84, 103, round), SEEN, back);
  const vx = lerp(lerp(792, 804, round), last.x + PLATE / 2, back), vy = lerp(lerp(366, AXIS, round), last.floor - SEEN - 6, back);
  // The view goes before the eye shrinks into its card, and comes back under it.
  const shown = ease(t, dark - .9, .6) * (1 - ease(t, route - .25, .25)) + ease(t, route + 1.25, .4);
  if (back < 1) faded(c, shown * (1 - ease(t, route - .3, .4)), () => {
    const z = lerp(scale, 1, round), deep = (eye.apex + 50 - lerp(400, 480, round)) * z;
    const x0 = lerp(400, 470, round) + deep * Math.cos(turn), y0 = lerp(205, AXIS, round) + deep * Math.sin(turn);
    nerve(c, x0, y0, Math.cos(turn), Math.sin(turn), vx - r - 4, vy, t, sun * (1 - alone));
  });
  faded(c, shown, () => {
    rimmed(c, vx, vy, r, () => {
      c.save();
      c.rotate(turn);
      if (round < 1) shade(c, "sun", 120, eye, r, slope, sun);
      faded(c, round, () => { if (round > 0) sight(c, "eye", 190, eye, r, t); });
      if (alone > .01) faded(c, alone, () => spots(c, eye, r, points, traced));
      c.restore();
    });
    const words = shown * (1 - ease(t, route - .3, .4));
    say(c, tr("感光细胞收到的光", "Light on the sensors"), vx, vy - r - 27, { size: 22, weight: 600, alpha: words });
    say(c, tr("成像上下颠倒", "The image is upside down"), vx - (tr("zh", "en") === "en" ? 14 : 0), vy + r + 32, { size: tr("zh", "en") === "en" ? 21 : 25, weight: 650, alpha: during(t, apart + .9, grows + .2) + during(t, bends + 1.1, route - .1) });
  });

  c.restore();

  // ---------- names ----------
  faded(c, during(t, m("patch") + 1.1, flat + .2), () => {
    const x = lerp(glide.x, 400, close), y = lerp(glide.y, 205, close);
    line(c, `M${x} ${y - 6}V${y - 62}`, C.ink, 2.2);
    say(c, tr("感光细胞", "light sensors"), x, y - 84, { size: 32, weight: 650 });
  });
  say(c, tr("感光细胞", "Light sensors"), 236, 292, { size: 28, weight: 600, alpha: during(t, flat + 1.5, sink + .3) });
  const sides = m("patch", "哪边亮", "One side is bright");
  const told = during(t, sides, knows + .2);
  // Beside the cup, where neither the light nor the cells are behind them.
  faded(c, told, () => {
    say(c, tr("暗", "dark"), 128, 334, { size: 32, weight: 700 });
    line(c, "M150 326L186 306", C.ink, 1.8);
    say(c, tr("亮", "bright"), 630, 306, { size: 30, weight: 700, align: "left" });
    line(c, "M622 299L600 288", C.ink, 1.8);
  });
  // The light's own way, while the pit is new.
  faded(c, during(t, sink + 1.5, knows - .1), () => {
    for (const [ink, width] of [[C.paper, 13], [C.ink, 5]] as const) line(c, "M196 74L268 141M243 139L268 141L265 116", ink, width);
    say(c, tr("光从左边来", "light from the left"), 60, 46, { size: 28, weight: 700, align: "left" });
  });
  const knowing = during(t, knows - .1, blur + .4, .5);
  if (knowing > 0) {
    const a = Math.atan(slope), x = 400 - 26 * Math.sin(a), y = 262 - 26 * Math.cos(a), l = 135 * ease(t, knows - .1, .7);
    faded(c, knowing, () => {
      c.translate(x, y);
      c.rotate(-a);
      // The way the light comes in, like the arrow before it.
      const tip = l - 135, shaft = `M0 -135V${tip}M-17 ${tip - 19}L0 ${tip}L17 ${tip - 19}`;
      line(c, shaft, C.paper, 15);
      line(c, shaft, C.ink, 7);
    });
  }
  const named = during(t, grows + .5, tails);
  if (named > 0) {
    const f = form(eye), x = f.rim - 14, y = AXIS - (f.open + 3) * eye.glass - 3;
    say(c, tr("晶状体", "Lens"), 322, 108, { size: 22, weight: 600, alpha: named });
    faded(c, named, () => line(c, `M334 122Q362 ${lerp(122, y, .4)} ${x} ${y}`, C.ink, 1.4));
  }
}

/** The point being followed: a small sparkle. */
function glint(c: Pen, x: number, y: number, t: number, k: number) {
  if (k <= 0) return;
  const r = k * (14 + 1.8 * Math.sin(t * 5));
  dot(c, x, y, 9 * k, C.ink);
  dot(c, x, y, 7.4 * k, C.energy);
  dot(c, x, y, 3.6 * k, C.card);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + .2;
    line(c, `M${x + r * Math.cos(a)} ${y + r * Math.sin(a)}L${x + (r + 7 * k) * Math.cos(a)} ${y + (r + 7 * k) * Math.sin(a)}`, gold, 2.4);
  }
}

/** A round window with a paper rim, for what lands on the retina. */
function rimmed(c: Pen, x: number, y: number, r: number, inside: () => void) {
  c.save();
  c.translate(x, y);
  dot(c, 0, 0, r + 7, C.ink);
  dot(c, 0, 0, r + 5.4, C.paper);
  inside();
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.lineWidth = 1.8;
  c.strokeStyle = C.ink;
  c.stroke();
  c.restore();
}

/** Only the light of the points being followed, on a dark retina. Where patches overlap they add up. */
function spots(c: Pen, eye: Eye, r: number, points: { x: number; y: number }[], traced: (i: number) => number) {
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.clip();
  c.fillStyle = NIGHT();
  c.fillRect(-r, -r, 2 * r, 2 * r);
  const k = r / field(eye);
  c.scale(k, k);
  points.forEach((p, i) => {
    const on = clamp(traced(i) * 7 - 6);
    if (on <= 0) return;
    const patch = patchOf(eye, p.y - AXIS, p.x - FISH_X);
    faded(c, on, () => {
      fill(c, patch, wash(mix(C.energy, C.card, .15), .45));
      line(c, patch, C.energy, 2);
    });
  });
  c.restore();
}

/** Four eyes side by side on level ground, each with its own view and what it is good for. */
function row(c: Pen, t: number, back: number, route: number, useful: number) {
  c.drawImage(ground(), 0, 0, W, 540);
  const names = [
    tr("分得清亮和暗", "light or dark"), tr("知道光从哪里来", "where the light is"),
    tr("看得出形状", "shapes"), tr("看得清细节", "fine detail"),
  ];
  const eyes = [pit(0), pit(CUP), globe(SMALL), globe(WIDE - 4, 1, 1)];
  faded(c, back, () => {
    const { floor } = column(0);
    c.drawImage(cached("eye-rock", rock), 0, floor, W, 335);
    line(c, `M0 ${floor}H${W}`, C.ink, 2);
  });
  eyes.forEach((eye, i) => {
    const { x, floor } = column(i), mid = x + PLATE / 2, here = i === 3 ? back : ease(t, route + 1.3 + .3 * i, .5);
    const lit = ease(t, route + 1.4 + .3 * i, .4), good = clamp((t - useful - .2 - .3 * i) / .35);
    say(c, names[i], mid, floor - 2 * SEEN - 16 - PLATE - 28, { size: tr("zh", "en") === "zh" ? 25 : 21.5, weight: 650, alpha: lit });
    // Each of them was worth having at the time.
    const tick = `M${mid + SEEN + 14} ${floor - SEEN - 6}l10 12l19 -27`;
    drawn(c, tick, 60, good, C.paper, 13);
    drawn(c, tick, 60, good, C.ok, 6);
    if (i === 3) return;
    // The first two show what they can tell: light coming and going, light changing sides.
    const slope = i ? .95 * clamp(3 * Math.sin((t - useful) * .9 + .4), -1, 1) : .45, light = i ? 1 : .53 + .47 * Math.cos((t - useful) * 1.6);
    faded(c, here, () => {
      const top = floor - 2 * SEEN - 16 - PLATE, frame = new Path2D();
      frame.roundRect(x, top, PLATE, PLATE, 7);
      c.save();
      c.clip(frame);
      c.drawImage(cached("eye-reef", reef), x - 40, top - 40, 480, 270);
      c.translate(mid, top + PLATE / 2);
      const near = i < 2 ? .44 : .54;
      c.scale(near, near);
      c.translate(-[440, 462, 532][i], -AXIS);
      const sun = i < 2;
      if (sun) sunbeams(c, eye, slope, light, t);
      body(c, eye, (y, front) => sun ? .08 + .92 * light * sunlit(eye, y, 0, slope) : front ? 0 : tone(caught(eye, y, 0)) * 1.1);
      if (!sun) cone(c, eye, FISH_X, 190, 1);
      c.restore();
      line(c, frame, C.ink, 1.6);
      rimmed(c, mid, floor - SEEN - 6, SEEN, () => i < 2 ? shade(c, `row-${i}`, 100, eye, SEEN, slope, light) : sight(c, `row-${i}`, 100, eye, SEEN, t));
    });
  });
}
