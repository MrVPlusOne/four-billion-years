// Three distances in the last breath of the sentence. The twig meets a
// branch of the emergent tree. The river runs out under the clouds.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blade } from "../battery/leaf-art";
import type { Moments } from "../film";
import { C, W, H, cached, camera, ease, faded, ground, lerp, mix, wash } from "../kit";
import { earth } from "../replicators/doubling-art";

const deep = mix(C.ok, C.ink, .59), lime = mix(C.ok, C.energy, .53);
const sun = mix(C.paper, C.energy, .28), bark = mix(C.ink, C.proton, .3);

export function canopy(c: Pen, t: number, m: Moments, leaf: number) {
  const green = m("leaf", "绿的都是它", "They're what makes it green");
  const out = ease(t, green - .35, m("again") - green + .17);
  const away = ease(t, m("again") - .12, 1.16);
  const world = ease(t, m("again") - .31, 1.96);
  if (away < 1) {
    const valley = cached("forest", () => plate(W, H, forest));
    camera(c, 474, 218 + 52 * out, 1.06 + .45 * (1 - out) - .04 * world, () => {
      c.drawImage(valley, 0, 0, W, H);
    });
    const branch = cached("branch", () => plate(W, H, p => {
      for (const path of ["M-8 470Q78 378 182 333", "M71 396Q23 294 54 206", "M72 395Q120 391 176 457"]) {
        line(p, path, deep, 17);
        line(p, path, lime, 12);
        line(p, path, sun, 3);
      }
      blade(p, 55, 209, 220, -.94, .81, true);
      blade(p, 175, 456, 240, .32, .58, true);
      blade(p, 180, 333, 698, -.24, 1.08);
    }));
    const scale = 1.02 + .57 * (1 - ease(t, leaf, 1.16));
    faded(c, 1 - ease(out, .08, .85), () => {
      c.fillStyle = wash(C.paper, .65);
      c.fillRect(0, 0, W, H);
      c.translate(480, 270 + 4 * Math.sin(t));
      c.rotate(.012 * Math.sin(t * 1.6));
      const z = scale * (.085 ** out);
      c.scale(z, z);
      line(c, "M-476 191Q-881 691-1309 2000", deep, 17);
      line(c, "M-476 191Q-881 691-1309 2000", lime, 12);
      c.drawImage(branch, -480, -270, W, H);
    });
  }
  faded(c, away, () => {
    c.drawImage(ground("night"), 0, 0, W, H);
    const r = 325 * (3.4 ** (1 - world));
    c.drawImage(globe(), 480 - r, 270 - r + lerp(137, 5, world), 2 * r, 2 * r);
  });
}

// The warm pigment on the course globe marks the land. Tint just that
// wash green, keeping the pale clouds and the blue side of the coastline.
function globe() {
  return cached("western-hemisphere", () => plate(400, 400, p => {
    earth(p, 200, 200, 193, -64, -13);
    const earthInk = p.getImageData(0, 0, p.canvas.width, p.canvas.height);
    const a = earthInk.data;
    for (let i = 0; i < a.length; i += 4) {
      const ochre = Math.max(0, a[i] - a[i + 2]);
      a[i] -= ochre * 1.06;
      a[i + 1] -= ochre * .3;
      a[i + 2] -= ochre * .37;
    }
    p.putImageData(earthInk, 0, 0);
    bloom(p, 204, 174, 31, 21, C.ok, .62, 6);
    bloom(p, 179, 151, 16, 13, C.ok, .47, 21);
    bloom(p, 218, 206, 23, 26, C.ok, .41, 59);
    line(p, "M165 170Q164 179 174 178T191 170Q197 168 211 171T239 161", wash(C.water, .8), .85);
    line(p, "M180 193L185 185L183 176M184 157Q196 163 197 170M218 187L215 180L216 171M204 199Q202 190 205 181L203 170", wash(C.water, .7), .58);
  }));
}

function forest(c: Pen) {
  const r = brushRandom(453);
  c.drawImage(ground("water"), 0, 0, W, H);
  bloom(c, 647, 115, 543, 151, sun, .82, 26);
  dot(c, 688, 109, 49, C.card);
  for (let i = 0; i < 24; i++) bloom(c, r() * W, 46 + 124 * r(), 180 * r(), 3 + 15 * r(), C.paper, .47, i + 7);
  const all = new Path2D("M0 0H960V540H0Z");
  for (let j = 0; j < 6; j++) {
    const slope = new Path2D();
    const high = 210 + 45 * j;
    const forest = mix(mix(C.membrane, deep, .28 + .14 * j), C.paper, .72 - .134 * j);
    for (let x = -5; x <= W + 5; x += 3) {
      const y = high - 87 * ((x - 608) / 520) ** 2 + 23 * Math.sin(x * .009 + 4 * j) + 8 * Math.cos(x / 31);
      slope.lineTo(x, y - r() * (3 + 1.5 * j));
      if (j > 1 && r() < .29) bloom(c, x, y, 5 + 2 * j, 4 + r() * j * 3, forest, .75, x + 7);
    }
    slope.lineTo(W + 5, H); slope.lineTo(-5, H);
    fill(c, slope, forest);
    for (let i = 0; i < 55; i++) {
      bloom(c, r() * W, high + r() * 90, 47 + 108 * r(), 5 + 27 * r(), i % 3 ? sun : C.ok, .14, i + 24);
    }
    if (j === 3) {
      fill(c, "M667 311C480 335 800 352 670 363S647 398 703 409L768 409C575 377 662 382 709 369C824 345 503 333 667 311Z", wash(sun, .89));
      bloom(c, 648, 326, 139, 11, C.paper, .25, 30);
      line(c, "M612 321h14M662 342h22M695 350h13M652 369h17M620 377h18", wash(C.paper, .9), 1.5);
    }
  }

  // The high crown breaks into irregular sprays against the light.
  const crown = (x: number, y: number, size: number, seed: number) => {
    bloom(c, x, y, size * 1.14, size * .61, deep, .97, seed);
    for (let i = 0; i < 26; i++) {
      const dx = r() * 2 - 1, dy = (r() - .55) * Math.sqrt(1 - dx * dx);
      const k = Math.min(1, .63 - dy + .27 * dx);
      const ink = mix(deep, lime, k * r()), s = size * (.19 + .2 * r());
      const u = x + dx * size, v = y + dy * size;
      bloom(c, u, v, s, s * .7, ink, .87, i + seed);
      for (let n = 0; n < 24; n++) {
        const a = r() * 6.28, d = r() * s;
        const h = u + 1.3 * Math.cos(a) * d, b = v + Math.sin(a) * .74 * d;
        line(c, `M${h} ${b}l${(r() - .38) * 7} ${-r() * 5}`, wash(n % 4 ? ink : lime, .65), 1.86);
      }
    }
  };

  const trunk = new Path2D("M348 514C418 457 420 407 424 328Q418 265 316 222Q404 244 427 292Q415 226 370 149Q411 193 440 270Q468 208 462 127Q486 174 462 265Q519 229 558 190Q548 232 468 274C426 330 471 448 516 501Z");
  fill(c, trunk, bark);
  c.save(); c.clip(trunk);
  bloom(c, 454, 357, 18, 101, C.energy, .32, 39);
  bloom(c, 417, 313, 18, 104, C.ink, .67, 8);
  const barkMarks = brushRandom(513);
  for (let j = 0; j < 125; j++) {
    const x = 405 + barkMarks() * 81, y = 276 + barkMarks() * 228;
    const dx = (438 - x) * .43, dy = -6 - barkMarks() * 49;
    line(c, `M${x} ${y}q${dx} ${dy * .48} ${dx + 3} ${dy}`, wash(j % 5 ? C.ink : sun, .38), .4 + barkMarks());
  }
  c.restore();
  line(c, trunk, deep, 2);
  line(c, "M439 470Q421 326 446 279L454 239M444 353Q449 410 477 460", wash(sun, .4), 1.7);
  for (const bough of [
    "M429 321Q402 271 337 277L299 262M379 283L352 245",
    "M455 303Q459 271 520 260L547 230M502 264Q530 265 558 252",
    "M437 286Q411 238 354 226M410 254L408 216",
  ]) {
    line(c, bough, bark, 4.3);
    line(c, bough, wash(sun, .42), 1);
  }
  for (const [x, y, u, v] of [[361,149,418,241],[428,108,442,260],[499,128,468,217],
    [568,157,545,214],[593,223,493,262],[337,197,398,260],[282,209,340,235],[396,223,426,282]]) {
    line(c, `M${u} ${v}Q${x} ${v - 45} ${x} ${y}m-40 13Q${x} ${y + 40} ${x + 37} ${y + 7}`, bark, 5.3);
    crown(x, y, 64 + r() * 34, x);
  }
  for (const [x, y, s] of [[57,345,115],[831,380,92],[978,276,81],[218,459,85],
    [460,496,106],[725,511,116],[895,448,97],[73,524,128],[332,531,116]]) crown(x, y, s, x);
  grain(c, all, .31);
}
