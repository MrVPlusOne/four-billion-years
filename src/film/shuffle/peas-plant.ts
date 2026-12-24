// The same stipules, paired leaves and curling tips in the cutaway and the beds.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { pea } from "./peas-pod";

const green = mix(C.ok, C.energy, .29), shade = mix(C.ok, C.ink, .46);
const plum = mix(C.machine, C.selfish, .48), vein = mix(plum, C.ink, .53);
export const earth = mix(C.ink, mix(C.energy, C.selfish, .51), .57);

function blade(c: Pen, x: number, y: number, angle: number, scale: number, flipped = false) {
  if (scale < .008) return;
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, flipped ? -scale : scale);
  c.drawImage(cached("pea-leaf", () => plate(166, 100, q => {
    q.translate(4, 53);
    const p = new Path2D("M0 0C-4 -53 67 -62 115 -34Q143 -13 157 -17C121 35 68 62 20 30Q3 18 0 0Z");
    fill(q, p, mix(green, C.paper, .24));
    q.save(); q.clip(p);
    bloom(q, 45, 9, 100, 54, C.ok, .6, 51);
    bloom(q, 130, -30, 79, 41, C.energy, .39, 36);
    fill(q, "M0 0Q90 2 157 -17L130 49H0Z", wash(shade, .3));
    for (let i = 1; i < 11; i++) {
      const sx = i * 12 - 9, sy = -16 * (sx / 160) ** 2;
      line(q, `M${sx} ${sy}q26 -14 28 -49M${sx} ${sy}q18 6 34 43`, wash(C.paper, .38), 1.1);
    }
    grain(q, p, .29);
    q.restore();
    line(q, p, shade, 1.65);
    line(q, "M-6 0Q99 3 153 -16", mix(C.paper, green, .54), 2.6);
    line(q, "M-5 2Q70 4 129 -10", shade, .85);
  })), -4, -53, 166, 100);
  c.restore();
}

export function spray(c: Pen, x: number, y: number, angle: number, k: number, side = 1) {
  if (k < .005) return;
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(k * side, k);
  const stem = "M0 0Q98 -31 165 -17Q226 -13 241 -62";
  line(c, stem, shade, 5.1); line(c, stem, green, 3.4);
  line(c, "M239 -56C253 -108 183 -114 207 -78C219 -62 236 -88 215 -89M179 -18C272 10 279 -60 302 -28C327 6 271 8 291 -17M161 -18C170 -52 193 -59 174 -90", shade, 2);
  blade(c, 38, -10, .49, .79);
  blade(c, 49, -12, -.89, .88, true);
  blade(c, 132, -20, -.73, .71);
  blade(c, 124, -19, .64, .62, true);
  c.restore();
}

function petals(front: boolean) {
  return cached("petals-" + front, () => plate(368, 303, c => {
    c.translate(60, 237);
    function petal(d: string, pigment: string, pale: number) {
      const p = new Path2D(d);
      fill(c, p, mix(pigment, C.paper, pale));
      c.save(); c.clip(p);
      bloom(c, 64, -12, 131, 93, pigment, .78, 13);
      bloom(c, 212, -161, 139, 75, C.card, .85, 58);
      bloom(c, 164, -66, 120, 58, plum, .36, 378);
      for (let i = 0; i < 33; i++) {
        const a = i * .077, p = new Path2D();
        p.moveTo(14, -8);
        p.bezierCurveTo(87, -15 - 2.4 * i, 109 + 92 * Math.cos(a), -16 - 137 * Math.sin(a), 337 * Math.cos(a), -285 * Math.sin(a));
        line(c, p, wash(i % 3 ? pigment : C.paper, .28 + (i % 4) * .056), i % 3 ? .83 : 1.49);
      }
      grain(c, p, .22); c.restore();
      line(c, p, mix(pigment, C.ink, .26), 1.66);
    }
    if (front) {
      petal("M0 0C75 -4 141 -73 217 -105C285 -136 300 -66 264 -27C212 30 75 28 0 0Z", plum, .13);
      line(c, "M39 -2C153 -21 191 -129 272 -101M139 13Q252 1 267 -56", wash(C.paper, .47), 2.4);
    } else {
      // Standard, far wing, and the pale keel that encloses the sexual parts.
      petal("M0 0C36 -83 -41 -109 -24 -165C-12 -204 35 -238 96 -226C123 -220 129 -200 143 -204C224 -240 306 -154 254 -102C216 -68 151 -103 92 -31L51 -6Z", plum, .77);
      petal("M16 -2C51 -93 181 -153 269 -117Q308 -88 269 -57L166 -29Z", plum, .46);
      petal("M0 0C112 -20 191 -10 247 -79Q275 -108 277 -77C282 -6 180 38 80 25Z", C.machine, .94);
    }
  }));
}

const calyx = new Path2D("M-24 5Q-47 -10 -52 -55Q-25 -25 20 -41L60 -46L24 -22Q26 -5 85 -7Q42 13 12 10L45 35Q-11 21 -24 5Z");

function grainAt(i: number, dust: number) {
  const f = ease(dust, .085 * i, .65), a = i * .73;
  const u = lerp(208 - 9 * (i % 3), 241 - (i === 3 ? 4 : 12) * Math.cos(a - .23), f);
  const v = lerp(-82 - 4 * (i % 3), -99 - (i === 3 ? 4 : 13) * Math.sin(a - .23), f) - (10 + 5 * i) * f * (1 - f) * 4;
  return [u, v];
}

export function flower(c: Pen, x: number, y: number, k: number, open = 0, dust = 0) {
  if (k < .01) return;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.drawImage(petals(false), -60, -237, 368, 303);
  faded(c, open, () => {
    const ovary = "M0 -5C93 -30 137 -33 192 -48Q246 -59 236 -88Q224 -69 162 -64C82 -62 78 -41 0 -15Z";
    fill(c, ovary, mix(green, C.paper, .48)); line(c, ovary, shade, 1.6);
    line(c, "M191 -48Q244 -54 241 -99", shade, 5);
    line(c, "M191 -48Q244 -54 241 -99", green, 3);
    dot(c, 241, -99, 6, shade);
    for (let i = 0; i < 5; i++) {
      const u = 179 + i * 8, v = -68 - 11 * Math.sin(i * .68);
      line(c, `M22 -9Q${u + 23} -13 ${u} ${v}`, vein, 3.2);
      line(c, `M22 -9Q${u + 23} -13 ${u} ${v}`, C.paper, 2);
      line(c, `M${u - 2} ${v}l6 -7`, earth, 8.9);
      line(c, `M${u - 2} ${v}l6 -7`, C.energy, 7.2);
    }
    for (let i = 0; i < 5; i++) {
      const [u, v] = grainAt(i, dust);
      dot(c, u, v, 5.3, earth); dot(c, u, v, 4.03, C.energy);
    }
  });
  faded(c, 1 - open * .96, () => c.drawImage(petals(true), -60, -237, 368, 303));
  fill(c, calyx, green);
  fill(c, "M-24 5Q-4 0 85 -7Q42 13 12 10L45 35Q-11 21 -24 5Z", wash(shade, .32));
  line(c, calyx, shade, 2);
  line(c, "M-28 0L17 -21M-17 4L45 -3M-11 8L18 22", shade, 1.3);
  c.restore();
}

export function vine(c: Pen, grow: number, bud: number, open: number, pollen: number, wind: number) {
  c.save();
  c.transform(1, 0, wind, 1, -410 * wind, 0);
  const stem = "M379 429C442 384 317 342 367 275C398 231 338 177 413 185";
  drawn(c, stem, 313, grow, shade, 11); drawn(c, stem, 313, grow, green, 7.5);
  drawn(c, stem, 313, grow, wash(C.paper, .57), 1.35);
  spray(c, 382, 357, .21, .99 * ease(grow, .17, .66), -1);
  spray(c, 357, 296, .19, ease(grow, .38, .58));
  spray(c, 377, 234, .52, .88 * ease(grow, .59, .41), -1);
  blade(c, 367, 275, -1.86, .49 * ease(grow, .47, .44));
  // Keep the base of the growing calyx on the last point of the stem.
  flower(c, 413 + 18 * bud, 185 + bud, .81 * bud, open, pollen);
  c.restore();
}

const soil = () => cached("soil", () => plate(960, 196, c => {
  const rand = brushRandom(316);
  const p = new Path2D("M0 27Q61 0 95 16T245 24Q334 6 406 12T581 19T795 16Q878 11 960 22V196H0Z");
  c.clip(p);
  fill(c, p, mix(earth, C.paper, .38));
  for (let i = 0; i < 95; i++) bloom(c, rand() * 960, rand() * 218, 12 + 72 * rand(), 20 + 28 * rand(), i % 3 ? earth : C.paper, .31, i + 7);
  for (let i = 0; i < 2800; i++) {
    const x = rand() * 960, y = rand() * 196;
    const r = 4 * rand() ** 3;
    line(c, `M${x} ${y}l${rand() * r * 2} ${rand() * r}`, wash(i % 4 ? C.ink : C.paper, .16 + .41 * rand()), .6 + r);
  }
  grain(c, p, .47);
  line(c, p, earth, 3);
}));

export function germinate(c: Pen, plant: number, grow: number, bud: number, open: number, dust: number, wind: number, label: number) {
  const zoom = lerp(lerp(2.45, 1, grow), 1.93, open);
  camera(c, 378 + 76 * grow + 87 * open, 398 - 136 * grow - 142 * open - 30 * Math.sin(open * Math.PI), zoom, () => {
    c.drawImage(soil(), -40, 344, 1040, 202);
    const ivory = mix(C.energy, C.paper, .66);
    drawn(c, "M393 415C414 433 447 442 417 471C395 496 398 508 422 553", 172, grow, ivory, 5);
    drawn(c, "M427 447Q447 463 479 452", 64, ease(grow, .35, .44), ivory, 2.8);
    drawn(c, "M417 471Q391 511 339 506M404 484Q386 513 386 524", 95, ease(grow, .57, .43), ivory, 2.8);
    vine(c, grow, bud, open, dust, wind);
    // Point to one grain as it leaves the anther and comes to rest.
    faded(c, label * ease(open, .94, .06), () => {
      const [u, v] = grainAt(2, dust), y = 186 + .81 * v;
      const x = 431 + .81 * u + wind * (y - 410);
      line(c, `M684 46L${x + 5} ${y - 5}`, C.ink, .96);
      say(c, tr("花粉", "Pollen"), 696, 36, { size: 14, weight: 620 });
    });
    pea(c, 378, 337 + 79 * plant, 49, 0, .42 - .54 * plant);
  });
}
