import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../../sims/illustration";
import type { Moments } from "../../film";
import { cached, clamp, during, faded, lerp, mix, wash } from "../../kit";
import { dusk, honey, paper, rust, sediment, soot, wet } from "../art/light";
import { TH, TW } from "../tall";

const ice = "#bde9ef", flame = "#ff8524", plum = "#451625";
const { sin, cos, PI } = Math;
const move = (t: number, a: number, b: number) => .5 - .5 * cos(PI * clamp((t - a) / (b - a)));

export function cell(c: Pen, t: number, m: Moments) {
  const start = m("on"), name = m("battery", "线粒体", "mitochondria");
  const inhale = m("battery", "你每吸一口气", "every breath"), charged = m.end("battery");
  const divide = m("mother"), old = m("mother", "旧的", "old ones"), away = m("mother", "所以", "So yours came");
  const dive = move(t, m.end("on"), name + .12), drift = move(t, start - .65, m("battery"));
  const closer = move(t, name, divide);
  const zoom = 1.08 + .34 * drift + 5.53 * dive + .29 * closer;
  const x = 267 - 12 * drift + 7 * sin(t * .92) + 13 * dive;
  const y = 500 - 49 * drift - 64 * dive + 10 * cos(t * .97);
  const angle = lerp(-.44 + .08 * sin(t * 1.34), -.36 + .11 * closer, dive);
  const wave = front(t, inhale, charged);
  const dim = move(t, m("battery", "几百个", "hold hundreds"), inhale - .15);
  const low = .85 - .4 * dim;
  const split = lerp(divide, old, .91);
  const pinch = move(t, divide, split), separate = move(t, split, away - .12);
  const withdraw = move(t, split, away);
  const fade = move(t, divide, split + .2);
  if (fade < 1) {
    // Once the background is out of focus, its soft washes need only one
    // sample per unit. Reuse the canvas, repainting every pixel each frame.
    const field = zoom < 5.43 ? c : cached("far field", () =>
      plate(TW / 4, TH / 4, p => p.resetTransform())).getContext("2d")!;
    dark(field);
    interior(field, t - start, x, y, zoom, wave, low);
    wet(field, x, y, 345, 268, soot, dive * .79);
    if (field !== c) c.drawImage(field.canvas, 0, 0, TW, TH);
  }
  c.fillStyle = wash(soot, fade);
  c.fillRect(0, 0, TW, TH);

  c.save();
  c.translate(lerp(x, 270, withdraw), lerp(y, 711, withdraw));
  c.rotate(lerp(angle, .025, withdraw));
  const scale = lerp(zoom / 6.65, .266, withdraw);
  c.scale(scale, scale);
  const focus = move(dive, .018, .21);
  // Both views share a silhouette while the cut turns towards us.
  faded(c, 1 - move(focus, .43, 1), () => {
    c.scale(1, 1 + .32 * focus);
    lantern(c, t, low, scale);
  });
  const behind = (u: number) => crest(wave, x + u * scale * cos(angle)) - y - u * scale * sin(angle);
  faded(c, focus, () => {
    c.scale(1, (1 + .32 * focus) / 1.32);
    cutaway(c, t, pinch, separate, withdraw, u => ({
      level: lerp(low, 1, move(behind(u), 0, 440)),
      flare: during(behind(u), 16, 766, 342),
    }));
  });
  // Keep the same bright centre as the small lamp resolves into a cutaway.
  const small = move(focus, 0, .36) * (1 - move(dive, .12, .54));
  if (small) {
    wet(c, 0, 0, 243, 152, honey, .62 * small);
    wet(c, -33, -14, 156, 104, paper, .82 * small);
  }
  c.restore();
  // Even the reflected light in the glass sinks. Release the shadows
  // immediately behind the pale leading edge of the breath.
  if (dim && wave < 1230) {
    const shade = c.createLinearGradient(255, wave - 260, 383, wave - 60);
    shade.addColorStop(0, wash(soot, 0));
    shade.addColorStop(1, wash(soot, .41 * dim * (1 - move(wave, 960, 1230))));
    c.fillStyle = shade;
    c.fillRect(0, 0, TW, TH);
  }
  oxygen(c, t, wave);
  dust(c);
}

export function breath(c: Pen, t: number, m: Moments) {
  const start = m("breath"), end = m("series"), inhale = m("breath", "一口气", "breath");
  const wave = front(t, inhale, m("breath", "妈妈给你", "she gave you") + .48);
  const back = move(t, m("breath", "正送往", "the ones"), end);
  const zoom = 1.05 + .048 * sin((t - start) * 1.28) * (1 - back) - .56 * back;
  const x = 263 - 13 * back, y = 434 - 14 * back;
  dark(c);
  c.save();
  c.translate(x, y);
  c.scale(zoom, zoom);
  faded(c, back, () => {
    wet(c, 0, 84, 877, 1210, "#99441f", .42);
    neighbours(c, t);
  });
  c.restore();
  const tx = x + 8 * zoom, ty = y + 66 * zoom;
  interior(c, t - start, tx, ty, zoom, wave, .4);
  c.save();
  c.translate(tx, ty);
  c.rotate(-.44 + .08 * sin((t - start) * 1.34));
  c.scale(zoom / 6.65, zoom / 6.65);
  lantern(c, t, .4 + .6 * reached(wave, tx, ty), zoom / 6.65);
  c.restore();
  wet(c, x, y, 214, 245, honey, .19 * back);
  oxygen(c, t, wave);
  dust(c);
}

/** One of them, lit, in its own small night. */
export function emblem(c: Pen) {
  const disc = new Path2D("M-100 0a100 100 0 1 0 200 0a100 100 0 1 0 -200 0");
  c.save();
  c.clip(disc);
  fill(c, disc, "#1a1520");
  wet(c, 0, 0, 190, 190, "#99441f", .8);
  c.rotate(-.35);
  c.scale(.385, .385);
  lantern(c, 0, 1, 1);
  c.restore();
  line(c, disc, honey, 4);
}

function dark(c: Pen) {
  c.drawImage(cached("night", () => plate(TW / 4, TH / 4, p => {
    p.scale(.25, .25);
    p.fillStyle = "#06101b";
    p.fillRect(0, 0, TW, TH);
    wet(p, 196, 340, 409, 518, dusk, .93);
    wet(p, 455, 643, 356, 400, plum, .37);
  })), 0, 0, TW, TH);
}

function dust(c: Pen) {
  c.drawImage(cached("dust", () => plate(TW / 2, TH / 2, p => {
    p.scale(.5, .5);
    sediment(p, 601);
  })), 0, 0, TW, TH);
}

// The same front of oxygen sweeps down both views. A lamp takes a moment
// to brighten after the first specks reach it.
const front = (t: number, start: number, end: number) => lerp(-260, 1230, clamp((t - start) / (end - start)));
const crest = (wave: number, x: number) => wave - .64 * (x - 255) + 69 * sin(x * .01 + wave * .004);
const reached = (wave: number, x: number, y: number) => move(crest(wave, x) - y, 5, 240);

function oxygen(c: Pen, t: number, wave: number) {
  if (wave <= -260 || wave >= 1230) return;
  faded(c, during(wave, -260, 1230, 230), () => {
    const rand = brushRandom(831);
    for (let i = 0; i < 615; i++) {
      const x = rand() * 1040 - 270 + wave * .18 + 17 * sin(i + t * 2);
      const y = crest(wave, x) - (rand() + rand() - .68) * 128 + 11 * sin(t * 3 + i * 6);
      const r = .62 + 2.47 * rand() ** 3, a = i + t * 2.4;
      const ink = wash(ice, .3 + .65 * rand());
      if (i % 6 === 0) wet(c, x, y, 72, 52, "#87e7ef", .158);
      for (const s of [-.82, .82]) dot(c, x + cos(a) * s * r, y + sin(a) * s * r, r, ink);
    }
  });
}

// The long axis tips towards the light. The nucleus sits above and to
// the left of the short, bright mitochondrion the camera will follow.
const skin = new Path2D("M-225 -38C-184 -212 -93 -339 59 -339C205 -339 276 -185 252 -30C228 123 143 314 -19 338C-192 365 -272 166 -225 -38Z");

function nucleus(c: Pen) {
  const rand = brushRandom(842);
  c.save();
  c.translate(-47, -80);
  c.rotate(-.36);
  const moon = new Path2D("M-106 -9C-102 -72 -58 -100 6 -99C61 -98 109 -57 110 -2C112 50 79 91 13 98C-46 105 -110 70 -106 -9Z");
  wet(c, 0, 0, 179, 157, soot, .97);
  line(c, moon, wash("#748b92", .49), 3);
  fill(c, moon, "#0b1122");
  c.save();
  c.clip(moon);
  wet(c, -78, -75, 174, 150, "#669eaf", .97);
  wet(c, 47, 100, 145, 76, rust, .63);
  for (let i = 0; i < 129; i++) {
    const x = rand() * 215 - 107, y = rand() * 202 - 101;
    bloom(c, x, y, 4 + rand() * 29, 3 + rand() * 20, i % 3 ? soot : "#946373", .16, i + 1);
  }
  for (let i = 0; i < 36; i++) {
    const v = rand() * 46, y = rand() * 126 - 63;
    line(c, `M-113 ${y}q49 -51 76 ${v}t62 -12q19 -45 93 ${-v}`, wash(i % 3 ? "#938b9c" : soot, .14), rand() * 1.6);
  }
  bloom(c, -29, -14, 35, 29, soot, .72, 28);
  wet(c, -43, -20, 38, 31, "#886368", .42);
  grain(c, moon, .19);
  c.restore();
  line(c, moon, wash(ice, .3), 1);
  fill(c, "M-102 -33Q-73 -111 31 -96C-26 -100 -78 -88 -102 -33", wash(ice, .56));
  fill(c, "M-66 82Q-1 120 75 74Q13 124 -66 82", wash(honey, .67));
  c.restore();
}

function cytoplasm() {
  return cached("cell", () => plate(280, 360, p => {
    p.scale(.5, .5);
    p.translate(280, 360);
    const rand = brushRandom(392);
    fill(p, skin, dusk);
    p.save();
    p.clip(skin);
    wet(p, 50, -280, 265, 260, "#428498", .66);
    wet(p, -146, 148, 295, 339, "#5d2d39", .82);
    wet(p, 89, 230, 235, 224, soot, .92);
    for (let i = 0; i < 174; i++) {
      const x = 500 * rand() - 250, y = 680 * rand() - 340;
      bloom(p, x, y, 12 + 85 * rand(), 12 + 60 * rand(), [soot, "#8ab4bf", rust, soot][i % 4], .1, 59 + i);
    }
    for (let i = 0; i < 2100; i++) {
      const x = 500 * rand() - 250, y = 680 * rand() - 340, r = .5 + rand() ** 9 * 9;
      dot(p, x, y, r, wash(i % 7 ? soot : ice, .06 + .37 * rand()));
      if (r > 4) dot(p, x - r * .31, y - r * .5, r * .28, wash(ice, .24));
    }
    for (const path of tracks) {
      line(p, path, wash(soot, .2), 5);
      line(p, path, wash(ice, .16), .52);
    }
    nucleus(p);
    grain(p, skin, .19);
    for (const k of [1, 2, 3, 5]) line(p, skin, wash(soot, .14), 11 * k);
    line(p, skin, wash("#8ac3cc", .21), 7);
    p.restore();
    line(p, skin, wash(ice, .45), 1.7);
    p.setLineDash([.42, 2.8]);
    line(p, skin, wash(ice, .27), 3.4);
    fill(p, "M-223 -37C-162 -265 -41 -341 59 -337C-63 -318 -149 -253 -223 -37", wash(ice, .53));
  }));
}

// On neighbouring tracks the little lamps drift in opposite directions.
function course(i: number, a: number) {
  const d = i / 32, ripple = 9 * sin(a * 4 + d * 4) + 5 * sin(7 * a - i);
  const v = (119 + 171 * d + ripple) * sin(a);
  return {
    x: -47 + 62 * d + (118 + 75 * d + ripple) * cos(a) - .22 * v,
    y: -80 + d * 80 + v,
  };
}

const tracks = Array.from({ length: 32 }, (_, i) => {
  const path = new Path2D();
  for (let j = 0; j <= 180; j++) {
    const { x, y } = course(i, i * 8.3 + .024 * j);
    path.lineTo(x, y);
  }
  return path;
});

const lights = (() => {
  const rand = brushRandom(917);
  return Array.from({ length: 461 }, (_, i) => {
    const z = rand(), track = Math.floor(32 * rand()), a = rand() * 6.28, v = (rand() - .5) * .086;
    const length = (11 + 37 * rand() ** 3.6) * (.68 + .67 * z);
    const kind = length > 37 ? 2 + i % 5 : i % 2;
    return { z, track, a, v, length, kind, phase: rand() * 12 };
  }).sort((a, b) => a.z - b.z);
})();

function lamp(kind: number, soft: boolean) {
  return cached(`lamp-${kind}-${soft}`, () => plate(35, 28, p => {
    if (soft) {
      p.resetTransform();
      p.filter = "blur(2.8px)";
      p.drawImage(lamp(kind, false), 0, 0);
      return;
    }
    p.scale(.25, .25);
    p.translate(70, 56);
    wet(p, 0, 0, 61, 48, rust, .51);
    wet(p, 0, 0, 41, 26, flame, .88);
    const shape = new Path2D([
      "M-22 4C-25 -5 -17 -12 -6 -10C9 -7 21 -12 22 0C24 10 3 11 -6 10Q-20 10 -22 4Z",
      "M-23 4C-24 -5 -9 -7 -1 -6C6 -4 16 -10 20 -8Q27 -4 18 2C10 6 -6 3 -13 8Q-22 12 -23 4Z",
      "M-28 10C-30 4 -22 2 -14 0C-4 -2 -13 -21 -2 -23C6 -25 -5 -9 -1 -6C5 -2 16 -16 26 -11Q29 -7 23 -6C10 -4 15 2 -3 2C-16 2 -23 19 -28 10Z",
      "M-29 3C-31 -8 -15 -12 -4 -6C4 -2 9 5 18 0C34 -8 30 5 21 8C5 15 -9 -3 -16 -1Q-28 9 -29 3Z",
      "M-32 -6Q-29 -12 -22 -8C-8 1 -2 -2 6 -6C22 -15 36 -11 31 -5Q7 -4 9 3C10 12 23 13 29 17C35 25 12 21 3 9C0 4 -3 7 -12 5Q-34 -1 -32 -6Z",
      "M-41 9C-46 4 -20 9 -12 -3Q0 -23 14 -9Q22 -3 38 -13Q43 -14 41 -8Q25 5 9 -3C-7 -9 -11 22 -41 9Z",
      "M-32 6Q-30 -9 -9 -6C12 -5 3 -22 18 -25Q23 -24 18 -19C10 -9 14 4 33 -3C42 -6 42 2 26 4Q13 6 8 0Q3 -3 -7 2T-21 5Q-34 16 -32 6Z",
    ][kind]);
    fill(p, shape, "#ffc24c");
    line(p, shape, "#ffe4a4", 1.64);
    p.clip(shape);
    wet(p, 11, 7, 34, 14, rust, .97);
    wet(p, -8, -4, 22, 19, paper, .98);
    const rand = brushRandom(787 + kind);
    for (let i = -32; i < 32; i += 5 + rand() * 3)
      line(p, `M${i} -16q-3 5 0 12t0 12t-2 12`, wash(paper, .83), 1 + rand());
    wet(p, 3, 0, 22, 12, paper, .52);
    for (let i = 0; i < 24; i++)
      dot(p, 54 * rand() - 27, 14 * rand() - 7, .26 + 1.25 * rand(), paper);
  }));
}

function swarm(c: Pen, t: number, x: number, y: number, zoom: number, wave: number, low: number) {
  const close = move(zoom, 1.65, 5.43);
  const halo = cached("glow", () => plate(22, 22, p => {
    p.scale(.25, .25);
    wet(p, 44, 44, 44, 44, flame, .9);
    wet(p, 44, 44, 31, 30, honey, .56);
    wet(p, 44, 44, 18, 18, paper, .78);
  }));
  for (const l of lights) {
    const a = l.a + sin(t * .54 + l.phase) * l.v * 1.7;
    const b = course(l.track, a), next = course(l.track, a + .01);
    const dx = b.x - 8, dy = b.y - 66;
    const k = zoom <= 1 ? zoom : zoom ** (.36 + .55 * l.z), px = x + dx * k, py = y + dy * k;
    const d = l.length * k, r = 1.8 * d;
    // Only the dive uses screen coordinates. Neighbours are painted on
    // plates about their centres and need all four quadrants.
    if (zoom > 1 && (px < -r || px > TW + r || py < -r || py > TH + r)) continue;
    const focus = move(l.z, .26, .55) * (1 - close * .9);
    const near = Math.hypot(dx, dy * 1.55) / l.length;
    const lit = low + (1 - low) * reached(wave, px, py);
    const alpha = (.63 + .45 * l.z) * move(near, .86, 1.62) * lit * (1 - close * .53);
    const flare = during(crest(wave, px) - py, 36, 454, 165);
    const heat = .7 + .3 * sin(l.phase + t * 1.3);
    const glow = alpha * (1 - close) * ((l.z > .62 ? .39 * heat : 0) + .4 * flare)
      + alpha * close * (.11 + .64 * flare);
    faded(c, glow, () => c.drawImage(halo, px - 1.5 * d, py - 1.5 * d, 3 * d, 3 * d));
    c.save();
    c.translate(px, py);
    c.rotate(Math.atan2(next.y - b.y, next.x - b.x) + .32 * sin(l.phase + t * .79));
    c.globalAlpha *= clamp(alpha);
    faded(c, 1 - focus, () => c.drawImage(lamp(l.kind, true), -1.4 * d, -1.12 * d, 2.8 * d, 2.24 * d));
    faded(c, focus, () => c.drawImage(lamp(l.kind, false), -1.4 * d, -1.12 * d, 2.8 * d, 2.24 * d));
    faded(c, (1 - close) * ((l.z > .52 ? .49 * heat : 0) + .9 * flare),
      () => wet(c, -.08 * d, 0, .59 * d, .45 * d, paper, 1));
    c.restore();
  }
}

function interior(c: Pen, t: number, x: number, y: number, zoom: number, wave: number, low: number) {
  const back = zoom <= 1 ? zoom : zoom ** .68;
  c.save();
  c.translate(x, y);
  c.scale(back, back);
  c.translate(-8, -66);
  c.drawImage(cytoplasm(), -280, -360, 560, 720);
  c.restore();
  wet(c, x, y, 550, 680, soot, move(zoom, 1, 3.8) * .83);
  swarm(c, t, x, y, zoom, wave, low);
}

function neighbours(c: Pen, t: number) {
  const tile = cached("neighbours", () => plate(150, 195, p => {
    p.translate(75, 97.5);
    p.scale(.25, .25);
    interior(p, 2, 8, 66, 1, 1230, 1);
  }));
  for (const [x, y, s, a, h] of [[-478, 146, .74, -.7, 1.22], [472, -156, .77, 1.9, 1.04],
    [45, -597, .8, .62, 1.3], [-375, -358, .58, -.84, .97], [435, -669, .53, 2.74, .92],
    [-165, 591, .81, -.76, 1.17], [365, 441, .65, -2.72, 1.15], [348, 932, .79, 1.7, 1.18],
    [-480, 991, .66, 2.4, .9]]) {
    c.save();
    c.translate(x, y + 5 * sin(t + a));
    c.rotate(a + .03 * sin(t + y));
    c.scale(y > 0 ? -1 : 1, h);
    c.globalAlpha *= s * .76;
    c.drawImage(tile, -300 * s, -390 * s, 600 * s, 780 * s);
    c.restore();
  }
}

// Each piece of the rim carries its own flecks and cross-hatching.
// Their positions along a curve stay fixed as the waist narrows.
function rim(count: number) {
  const path = new Path2D(), flecks = new Path2D(), cuts = new Path2D();
  function trace(s: number, x: number, y: number, level = 0) {
    const rand = brushRandom(375 + s);
    return (a: number, b: number, u: number, v: number, end: number, to: number) => {
      path.bezierCurveTo(s * a, level + s * b, s * u, level + s * v, s * end, level + s * to);
      // Flecks of light and short engraved cuts running across the fold.
      for (let i = 0; i < count; i++) {
        const f = (i + rand()) / count, g = 1 - f;
        const px = s * (x * g ** 3 + 3 * a * g * g * f + 3 * u * g * f * f + end * f ** 3);
        const py = level + s * (y * g ** 3 + 3 * b * g * g * f + 3 * v * g * f * f + to * f ** 3);
        const r = .26 + rand() ** 4 * 1.7;
        flecks.moveTo(px + r, py);
        flecks.arc(px, py, r, 0, 2 * PI);
        cuts.moveTo(px, py);
        cuts.lineTo(px + 3 + rand() * 6, py + 3 + rand() * 5);
      }
      x = end; y = to;
    };
  }
  return { path, flecks, cuts, trace };
}

// The whole-cell views, before the camera resolves individual folds.
function outline(inner: boolean) {
  const h = inner ? 58 : 71;
  const { path, flecks, cuts, trace } = rim(18);
  path.moveTo(0, -h);
  for (const s of [1, -1]) {
    const curve = trace(s, 0, -h);
    if (!inner) {
      curve(30, -71, 23, -77, 69, -83);
      if (s > 0) {
        curve(131, -93, 205, -72, 218, -11);
        curve(233, 68, 156, 83, 78, 74);
      } else {
        curve(145, -92, 202, -45, 214, 1);
        curve(232, 72, 150, 104, 78, 84);
      }
      curve(28, 74, 30, 71, 0, 71);
      continue;
    }
    curve(30, -58, 29, -64, 53, -67);
    if (s > 0) {
      curve(83, -71, 39, -4, 50, 23);
      curve(61, 46, 71, 25, 69, 7);
      curve(64, -34, 90, -30, 86, -58);
      curve(84, -74, 119, -80, 131, -68);
      curve(146, -54, 116, -42, 120, -9);
      curve(124, 11, 115, 46, 131, 41);
      curve(150, 37, 132, -12, 146, -29);
      curve(156, -41, 152, -62, 166, -57);
      curve(199, -46, 223, 5, 192, 27);
      curve(180, 36, 196, -13, 172, -22);
      curve(152, -29, 172, 2, 165, 19);
      curve(155, 40, 176, 53, 156, 59);
      curve(139, 64, 96, 71, 105, 46);
      curve(112, 24, 96, 16, 109, -19);
      curve(115, -36, 97, -42, 90, -24);
      curve(76, 12, 102, 60, 70, 61);
    } else {
      curve(76, -70, 43, -15, 56, 32);
      curve(60, 49, 83, 49, 74, 20);
      curve(64, -11, 81, -27, 80, -50);
      curve(79, -88, 146, -55, 138, -40);
      curve(132, -29, 117, 19, 134, 48);
      curve(143, 65, 162, 48, 149, 26);
      curve(138, 7, 147, -20, 159, -29);
      curve(179, -47, 227, 31, 189, 52);
      curve(179, 58, 187, 25, 181, 11);
      curve(175, -5, 155, -3, 164, 21);
      curve(171, 42, 157, 53, 168, 63);
      curve(176, 73, 123, 85, 111, 76);
      curve(100, 69, 121, 62, 113, 27);
      curve(106, -3, 126, -30, 110, -37);
      curve(96, -42, 89, -11, 95, 23);
      curve(98, 41, 98, 83, 70, 69);
    }
    curve(27, 61, 39, 52, 32, 18);
    curve(28, -8, 47, -29, 30, -34);
    curve(12, -39, 13, -4, 17, 18);
    curve(21, 52, 14, 58, 0, 58);
  }
  path.closePath();
  return { path, flecks, cuts };
}

function pigment() {
  return cached("pigment", () => plate(460, 210, p => {
    const rand = brushRandom(97);
    for (let i = 0; i < 112; i++)
      bloom(p, rand() * 460, rand() * 210, 6 + rand() * 48, 10 + rand() * 47, [soot, rust, paper, dusk][i % 4], .14, i + 11);
    for (let i = 0; i < 1900; i++) {
      const x = rand() * 460, y = rand() * 210, r = .16 + rand() ** 6 * 2;
      dot(p, x, y, r, wash(i % 3 ? soot : paper, rand() * .59));
    }
    grain(p, new Path2D("M0 0H460V210H0Z"), .47);
  }));
}

const shell = outline(false), wall = outline(true);

function section(c: Pen, lit: number) {
  fill(c, shell.path, mix("#41222a", "#c85118", lit));
  c.save();
  c.clip(shell.path);
  wet(c, -102, -52, 292, 172, honey, .96 * lit);
  wet(c, 131, 4, 117, 88, flame, .98 * lit);
  fill(c, wall.path, "#210f21");
  c.save();
  c.clip(wall.path);
  wet(c, 29, 33, 116, 141, rust, .35 * lit);
  wet(c, -100, 15, 153, 85, "#a32f1d", .33 * lit);
  // The cut looks down the shaded face of each pleat.
  c.translate(8, 9);
  line(c, wall.path, wash(soot, .91), 17);
  line(c, wall.path, wash("#d44920", .58), 7);
  c.restore();
  c.drawImage(pigment(), -230, -105, 460, 210);
  line(c, wall.cuts, wash("#ffdd9b", .43), .77);
  for (const w of [37, 23, 14, 9, 6])
    line(c, wall.path, wash(w > 12 ? flame : honey, lit * .215), w);
  line(c, shell.path, wash(soot, .56), 13);
  line(c, shell.cuts, wash(ice, .38), .78);
  line(c, shell.path, wash(ice, .42), 5);
  line(c, wall.path, mix("#aa4420", honey, lit), 4.2);
  line(c, wall.path, wash(paper, lit), 2.55);
  wet(c, -141, -46, 166, 75, honey, .35 * lit);
  wet(c, 85, 57, 134, 61, "#c24623", .38);
  for (const side of [-1, 1]) {
    const x = side * 147;
    wet(c, x, side * 31, 53, 63, paper, lit ** 2 * .33);
  }
  fill(c, wall.flecks, wash(paper, lit));
  c.restore();
  line(c, shell.path, wash(ice, .79), 1.3);
  fill(c, shell.flecks, wash(ice, .61));
}

function lantern(c: Pen, t: number, lit: number, scale: number) {
  const small = 1 - move(scale, .21, .51);
  for (const s of [-1, 1]) {
    const x = s * 105;
    wet(c, x, 0, 282, 260, rust, .62 * lit);
    wet(c, x, 0, 226, 137, flame, .79 * lit);
    wet(c, x, 0, 182, 113, honey, .78 * lit);
  }
  section(c, lit);
  for (const s of [-1, 1])
    wet(c, s * 108, 5 * sin(t + s), 157, 106, honey, (.13 + .6 * small) * lit);
  wet(c, 0, 0, 304, 158, flame, .63 * small * lit);
  wet(c, -41, -16, 186, 123, paper, .98 * lit * small);
  wet(c, -2, -2, 101, 90, paper, .78 * lit * small);
}

// The cut faces us at a slant. The near side of the translucent shell
// comes up over the feet of the folds. Both membranes round off at each pole.
function contour(pinch: number, half: number, cut: boolean) {
  const k = cut ? Math.min(1, pinch * 1.09) : pinch;
  const { path, flecks, cuts, trace } = rim(49);
  const h = (cut ? 63 : 91) * (1 - k);
  const inset = cut ? 14 * move(pinch, .92, 1) : 0;
  const level = cut ? -13 * (1 - k) : 0;
  for (const s of half ? [half] : [1, -1]) {
    if (s > 0 || half || inset) path.moveTo(s * inset, level - s * h);
    const curve = trace(s, inset, -h, level);
    const bend = 36 * (1 - k), t = k ** 3;
    if (cut) {
      curve(bend + inset, -h - 35 * t, 22 + inset, -75, 72, -76);
      curve(138, -83, 199, -55, 203, 0);
      curve(205, 53, 153, 72, 77, 66);
      curve(24 + inset, 61, bend + inset, h + 30 * t, inset, h);
    } else {
      curve(bend, -h - 46 * t, 17 - 14 * k, -100, 78, -107);
      if (s > 0) {
        curve(147, -116, 212, -82, 221, -16);
        curve(233, 69, 164, 110, 95, 100);
      } else {
        curve(157, -120, 216, -67, 219, 2);
        curve(222, 86, 167, 116, 95, 108);
      }
      curve(24 - 17 * k, 93, bend, h + 41 * t, 0, h);
    }
  }
  path.closePath();
  return { path, flecks, cuts };
}

// The crest of a crista seen edge on. Its sides turn away from the cut
// into the shadows, leaving the heads of ATP synthases in the light.
function crista(i: number, reach: number, lean: number, bow: number) {
  return cached(`crista-${i}`, () => plate(96, 126, p => {
    p.scale(96 / 146, 126 / 192);
    p.translate(73, 158);
    const rand = brushRandom(i * 379 + 914);
    const ridge = (f: number, z: number) => {
      const a = f * PI;
      const x = lean * f + bow * sin(a) + 5 * cos(2 * a + i);
      const w = 4 + 3 * f + 10 * (1 - f) ** 4;
      return [x - (21 + 4 * sin(a * 3 + i)) * z + w * cos(a * .5), -reach * f + z * (23 + sin(a) * 10)] as const;
    };
    function arch(z: number) {
      const path = new Path2D();
      path.moveTo(ridge(0, z)[0], 34);
      for (let j = 0; j <= 36; j++) path.lineTo(...ridge(j / 36, z));
      const [x, y] = ridge(1, z);
      path.bezierCurveTo(x + (i % 3 ? 2 : -6), y - 17, x + 24, y - 12, x + 17, y + 10);
      for (let j = 35; j >= 0; j--) {
        const f = j / 36, [u, v] = ridge(f, z);
        path.lineTo(u + 19 + 4 * sin(6 * f) + 12 * (1 - f) ** 4, v + f * 10);
      }
      path.lineTo(ridge(0, z)[0] + 31, 34);
      return path;
    }
    for (let j = 23; j >= 0; j--) {
      const d = j / 23, path = arch(d);
      fill(p, path, mix("#cd5820", "#150f20", d));
      line(p, path, wash(j % 3 ? "#ffaf43" : plum, .08 + rand() * .33), .45 + .73 * rand());
    }
    const lip = arch(0);
    wet(p, lean - 7, 13 - reach, 39, 56, rust, .64);
    wet(p, lean - 8, 9 - reach, 25, 36, honey, .48);
    fill(p, lip, "#843017");
    p.save();
    p.clip(lip);
    wet(p, lean + 9, -reach, 42, 84, honey, .92);
    wet(p, 9 + bow, -34, 42, 58, plum, .75);
    for (let j = 0; j < 15; j++)
      bloom(p, lean + rand() * 34 - 6, -rand() * reach, 12, 8 + rand() * 22, j % 2 ? plum : honey, .29, i * 17 + j + 1);
    grain(p, lip, .65);
    p.restore();
    for (const w of [26, 17, 11, 7]) line(p, lip, wash(flame, .18), w);
    line(p, lip, honey, 4);
    line(p, lip, paper, 1.9);
    // Uneven clusters of heads on short stalks projecting into the matrix.
    for (let f = .07; f < .98; f += .057 + .033 * rand()) {
      const [x, y] = ridge(f, 0);
      const r = 1.32 + 1.54 * rand(), u = x - 5 - rand() * 3, v = y - 1 - 3 * cos(f * PI * 2 + i);
      line(p, `M${x} ${y}L${u} ${v}`, honey, 1.28);
      wet(p, u, v, 8, 8, flame, .58);
      dot(p, u, v, r + .9, honey);
      dot(p, u - .32, v - .57, r, paper);
      dot(p, x, y, rand() * 2.1, paper);
    }
    wet(p, lean + 6, -reach - 6, 29, 24, honey, .79);
    wet(p, lean + 4, -reach - 8, 12, 11, paper, .96);
  }));
}

// The cool light catches only a few patches of the convex surface.
// Reflections of the hot folds travel further around the underside.
function reflections(c: Pen, t: number, lit: number) {
  const turn = sin(t * .84);
  c.save();
  c.translate(6 * turn, -2.5 * turn);
  wet(c, -166 + 23 * turn, -68, 77, 46, ice, .54);
  fill(c, "M-207 -25C-194 -66 -160 -95 -104 -98Q-171 -85 -207 -25M-185 -54Q-164 -79 -144 -78Q-167 -74 -185 -54", wash(paper, .9));
  fill(c, "M-95 -101Q-65 -101 -39 -94Q-66 -98 -95 -101M111 -102Q198 -101 211 -16Q192 -87 111 -102", wash(ice, .83));
  fill(c, "M216 -14Q224 8 201 40Q215 11 216 -14M-207 -4Q-211 21 -197 51Q-217 21 -207 -4", wash(ice, .72));
  c.restore();
  wet(c, 100 - turn * 49, 79, 89, 25, honey, .52 * lit);
  fill(c, "M-161 63Q-118 105 -45 92C-104 92 -115 81 -161 63M39 67Q102 93 164 61Q128 99 39 67", wash(flame, .48 * lit));
  line(c, "M-179 61Q-134 114 -54 102M104 94Q162 98 199 47", wash(ice, .56), 1.5);
}

type Charge = (x: number) => { level: number; flare: number };

const intact = { outer: contour(0, 0, false), lip: contour(0, 0, true) };

function bowl(c: Pen, t: number, pinch: number, half: number, light: Charge) {
  const outer = pinch ? contour(pinch, half, false) : intact.outer;
  const lip = pinch ? contour(pinch, half, true) : intact.lip;
  const shell = outer.path, cut = lip.path;
  const { level: lit, flare } = light(half * 109);
  fill(c, shell, "#09131e");
  c.save();
  c.clip(shell);
  wet(c, -151, -88, 246, 161, "#5e9aa3", .86);
  wet(c, 76, 86, 219, 112, rust, lit);
  wet(c, -163, 26, 148, 154, flame, .87 * lit);
  wet(c, 191, -41, 120, 135, honey, .88 * lit);
  wet(c, -46, 102, 142, 98, honey, .28 * lit + .46 * flare);
  c.drawImage(pigment(), -230, -120, 460, 240);
  for (const w of [35, 16, 6]) line(c, shell, wash(ice, .12), w);
  line(c, cut, wash(flame, lit * .48), 18);
  fill(c, cut, "#120e1c");
  c.save();
  c.clip(cut);
  for (const w of [63, 50, 39, 30, 22, 16, 10, 6]) line(c, cut, wash(rust, .19 * lit), w);
  // Far folds hang down from the back. Near ones rise across them.
  const folds = [
    [-169, -68, 85, -2, 8], [-88, -89, 101, 11, 8], [-10, -90, 108, 13, -7],
    [82, -94, 126, 6, -11], [167, -77, 82, 4, -15],
    [-140, 81, 105, 2, -8], [-49, 72, 122, -15, 8],
    [33, 73, 106, -10, -6], [113, 76, 116, 4, -13],
  ];
  folds.forEach(([x, y, h, tilt, bow], i) => {
    const recede = 1 - pinch * (i === 2 ? .83 : i === 6 || i === 7 ? .2 : 0);
    const shift = i === 7 ? 15 : i === 6 ? -10 : 0;
    const { level, flare } = light(x);
    const sheet = crista(i, h, tilt, bow);
    c.save();
    c.translate(x + shift * pinch + 3 * sin(t * .64 + i), y * recede);
    c.scale(1, (y < 0 ? -1 : 1) * recede);
    c.globalAlpha *= (i < 5 ? .82 : 1) * (i === 2 ? 1 - move(pinch, .51, .93) : 1);
    faded(c, Math.max(.36, level), () => c.drawImage(sheet, -73, -158, 146, 192));
    c.globalCompositeOperation = "lighter";
    faded(c, .18 * level ** 3 + .61 * flare, () => c.drawImage(sheet, -73, -158, 146, 192));
    if (flare) wet(c, tilt, -h + 5, 54, 78, honey, .39 * flare);
    c.restore();
  });
  if (pinch) wet(c, 0, 0, 66, 47, honey, pinch * .88);
  c.restore();
  line(c, cut, wash(honey, .66 * lit + .32 * flare), 2.6);
  line(c, cut, wash(paper, .7 * lit), .92);
  line(c, lip.cuts, wash(flame, lit * .23), .68);
  fill(c, lip.flecks, wash(paper, lit * .77));
  line(c, shell, wash(dusk, .49), 7);
  line(c, outer.cuts, wash(ice, .19), .58);
  reflections(c, t, lit);
  c.restore();
  line(c, shell, wash(ice, .52), 1.23);
  fill(c, outer.flecks, wash(ice, .54));
}

function cutaway(c: Pen, t: number, pinch: number, separate: number, withdraw: number, light: Charge) {
  const gap = 41 * separate;
  for (const s of [-1, 1]) {
    const x = s * (108 + gap), { level: lit, flare } = light(x);
    wet(c, x, 0, 298, 242, rust, .68 * lit);
    wet(c, x, 0, 195, 171, flame, .88 * lit);
    if (flare) wet(c, x, 0, 242, 204, honey, flare);
  }
  if (!gap) bowl(c, t, pinch, 0, light);
  else for (const s of [-1, 1]) {
    c.save();
    c.translate(s * gap, 0);
    bowl(c, t, 1, s, light);
    c.restore();
  }
  for (const s of [-1, 1]) {
    const x = s * (108 + gap);
    const { level, flare } = light(x);
    wet(c, x, -22, 168, 134, honey, .15 * level ** 3 + .24 * flare);
    if (withdraw) {
      wet(c, x, 0, 202, 161, flame, withdraw);
      wet(c, x, 0, 135, 117, paper, withdraw);
    }
  }
  if (pinch) wet(c, 0, 0, 53, 49, paper, .91 * pinch * (1 - separate));
}
