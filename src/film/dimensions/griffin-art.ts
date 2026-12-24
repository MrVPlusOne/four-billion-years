// Coal forest seen across the water. Leaf scars on the club mosses,
// tree ferns on the banks, with the far bank lost in steam.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, ground, mix, wash } from "../kit";

const jade = mix(C.ok, C.membrane, .38), pine = mix(jade, C.ink, .62);
const olive = mix(C.ok, C.energy, .46), ochre = mix(C.energy, C.proton, .31);
const straw = mix(C.energy, C.paper, .58);

function frond(c: Pen, x: number, y: number, length: number, angle: number, bend: number, ink: string) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(length / 100, Math.abs(length) / 100);
  const blade = new Path2D(), rib = new Path2D();
  rib.moveTo(0, 0); rib.quadraticCurveTo(47, -bend, 100, 0);
  for (let i = 0; i < 29; i++) {
    const u = .09 + i * .031, s = u * (94 + 6 * u), h = -2 * bend * u * (1 - u);
    const width = 11 * Math.sin(Math.PI * u) ** .76;
    const tilt = Math.atan(bend * (2 * u - 1) / 50);
    for (const d of [-1, 1]) {
      const a = tilt + d * (1.23 - .66 * u + .12 * Math.sin(i * 12 + d));
      const dx = Math.cos(a) * width, dy = Math.sin(a) * width;
      blade.moveTo(s, h);
      blade.quadraticCurveTo(s + dx * .29, h + dy * .67, s + dx + 2, h + dy);
      blade.quadraticCurveTo(s + dx * .65 + 2, h + dy * .54, s + 1.9, h);
    }
  }
  fill(c, blade, ink);
  line(c, rib, ink, .91);
  line(c, rib, wash(straw, .39), .2);
  c.restore();
}

function fern(c: Pen, x: number, y: number, span: number, ink: string) {
  const rng = brushRandom(70 + Math.floor(x + y));
  fill(c, `M${x - 4} ${y}q6 120 -26 350h22q14 -144 9 -350Z`, ink);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    frond(c, x, y, side * span * (.62 + rng() * .55), side * (.78 - i * .38 - .18 * rng()),
      38 + rng() * 54, mix(ink, straw, .13 * rng()));
  }
}

function trunk(c: Pen, x: number, foot: number, w: number, tilt: number) {
  c.save();
  c.translate(x, foot); c.rotate(tilt); c.scale(w / 60, w / 60);
  const shape = new Path2D("M-26 -950C-24 -401 -48 -159 -37 -38Q-48 -3 -120 9Q-64 15 -22 1L-48 28Q-5 21 10 2Q18 16 88 22L47 1L137 11Q71 -5 45 -23C19 -130 39 -623 27 -950Z");
  fill(c, shape, pine);
  c.save();
  c.clip(shape);
  bloom(c, 27, -215, 28, 430, olive, .45, 33);
  bloom(c, -30, -190, 32, 310, C.ink, .72, 32);
  const scales = new Path2D(), scars = new Path2D();
  for (let i = 0; i < 69; i++) for (let j = -3; j <= 3; j++) {
    const s = 13 * (j + i % 2 / 2), y = -i * 12 - 16 + .003 * s * s;
    scales.moveTo(s, y - 11);
    scales.quadraticCurveTo(s - 12, y, s, y + 10);
    scales.quadraticCurveTo(s + 12, y, s, y - 11);
    scars.moveTo(s - 3, y - 3); scars.lineTo(s, y - 5); scars.lineTo(s + 3, y - 3);
  }
  line(c, scales, wash(C.ink, .58), 1.1);
  line(c, scars, wash(straw, .28), 1.3);
  grain(c, shape, .53);
  c.restore();
  line(c, shape, C.ink, 1.7);
  c.restore();
}

const marsh = () => cached("marsh", () => plate(960, 540, c => {
  c.drawImage(ground("earth"), 0, 0, 960, 540);
  const rng = brushRandom(239);
  bloom(c, 530, 120, 626, 414, C.energy, .52, 82);
  bloom(c, 162, 17, 406, 230, C.proton, .28, 67);
  for (let i = 0; i < 46; i++) {
    const x = rng() * 960, w = 2 + rng() * 14;
    const tree = new Path2D();
    tree.moveTo(x, 411); tree.lineTo(x + rng() * 58 - 28, -12);
    line(c, tree, wash(pine, .08 + rng() * .12), w);
  }
  for (let i = 0; i < 38; i++) fern(c, rng() * 960, 286 + 105 * rng(), 32 + rng() * 52, mix(straw, pine, .17 + .17 * rng()));
  bloom(c, 390, 267, 520, 222, straw, .5, 59);
  bloom(c, 580, 156, 327, 297, C.paper, .63, 28);
  bloom(c, 610, 130, 188, 160, C.paper, .49, 3);
  dot(c, 612, 96, 46, wash(C.paper, .92));
  bloom(c, 508, 38, 214, 62, C.energy, .09, 11);
  for (const [x, y, s] of [[28,180,158],[190,248,123],[326,331,67],[616,338,85],[748,220,104],[980,153,205]]) {
    fern(c, x, y, s, mix(pine, straw, .26 + (y - 140) / 510));
  }
  for (let i = 0; i < 5; i++) {
    const x = 130 + i * 175;
    bloom(c, x, 415, 201, 43 + rng() * 46, olive, .6, 2 + i);
  }
  fill(c, "M0 391Q250 416 400 397T960 399V540H0Z", mix(straw, jade, .43));
  bloom(c, 453, 437, 326, 42, straw, .79, 81);
  for (let i = 0; i < 590; i++) {
    const y = 405 + rng() * 150, x = rng() * 960;
    const tint = Math.abs(x - 518) < rng() * 183 ? C.paper : pine;
    line(c, `M${x} ${y}l${rng() * 74 + 2} ${rng() * 2 - 1}`, wash(tint, rng() * .35), .6 + rng() * 1.8);
  }
  for (const [x, y, w, a] of [[122,411,46,-.08],[874,418,57,.07],[237,388,27,-.06],[810,390,21,.02]]) trunk(c, x, y, w, a);
  bloom(c, 495, 315, 362, 120, straw, .41, 90);
  bloom(c, 415, 380, 262, 48, C.paper, .49, 201);
  bloom(c, 690, 395, 170, 32, straw, .52, 231);
  for (const [x, w] of [[290,57],[390,18],[439,109],[586,44]]) {
    fill(c, `M${x} 0h${w}l-200 420h${-w * 1.6}Z`, wash(C.paper, .105));
  }
  const all = new Path2D(); all.rect(0, 0, 960, 540);
  grain(c, all, .12);
}));

const banks = () => cached("banks", () => plate(1040, 540, c => {
  trunk(c, 85, 486, 108, -.13); trunk(c, 972, 485, 121, .15);
  fern(c, 80, 349, 182, mix(olive, pine, .76));
  fern(c, 963, 368, 168, mix(olive, pine, .52));
  for (const side of [-1, 1]) {
    const x = side > 0 ? 10 : 1020;
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      frond(c, x, 548, side * (310 + 110 * Math.sin(3 * i)), side * (.22 - 1.3 * k), 40 + k * 42, mix(pine, olive, .36 * k));
    }
    frond(c, x, -30, 334 * side, side * .41, -18, pine);
  }
}));

export function forest(c: Pen, age: number) {
  const drift = 1 - Math.exp(-Math.max(0, age) / 8);
  camera(c, 480 + 12 * drift, 270, 1 + .09 * drift, () => c.drawImage(marsh(), 0, 0, 960, 540));
  for (let i = 0; i < 23; i++) {
    const x = 495 + 141 * Math.sin(i + age * .065);
    const y = 422 + 18 * Math.sin(27 * i + age * .51);
    line(c, `M${x} ${y}h${9 + i}`, wash(C.paper, .32 + .3 * Math.sin(i * 3 + age)), 1.6);
  }
  for (let i = 0; i < 48; i++) {
    const x = 60 + (i * 113) % 664 + age * 15 + 10 * Math.sin(age * .6 + i);
    const y = 45 + (193 * i) % 371 + 17 * Math.sin(age * .54 + i);
    dot(c, x, y, 1.1 + .61 * Math.sin(age + i), wash(C.paper, .64));
  }
  camera(c, 480 + 45 * drift, 270, 1 + .19 * drift, () => c.drawImage(banks(), -40, 0, 1040, 540));
}

// Dorsal proportions and wing cells after Anax junius (iNaturalist photos
// 775935479 and 762045347, CC0). The fossil animal's colours are unknown.
function wing(hind: boolean) {
  return cached(hind ? "hindwing" : "forewing", () => plate(340, 160, c => {
    c.translate(4, 56);
    const p = new Path2D(hind
      ? "M3 3C44 10 75 22 128 27C193 33 258 35 299 59C335 81 278 96 224 97C127 96 58 76 32 42Q19 20 3 13Z"
      : "M4 0Q38 -18 117 -19C186 -21 223 -44 281 -37C349 -27 295 12 220 32C154 50 75 36 40 23Q25 14 4 10Z");
    fill(c, p, wash(C.water, .57));
    c.save(); c.clip(p);
    bloom(c, 22, 10, 83, 49, ochre, .76, 30);
    bloom(c, 261, hind ? 74 : -7, 78, 54, C.energy, .3, 4);
    bloom(c, 144, hind ? 32 : 0, 102, 36, C.membrane, .21, 2);
    grain(c, p, .53);
    const ribs = new Path2D(), mesh = new Path2D(), rng = brushRandom(hind ? 494 : 90);
    const y = (x: number, i: number) => {
      const u = x / 310, v = i / 11;
      const lead = hind ? 4 + 71 * u - 43 * u * u + 25 * u ** 6 : -54 * u + 19 * u * u - 6 * Math.sin(10 * u);
      return lead + v * (11 + Math.sin(Math.PI * u * .74) * 83) + 3 * Math.sin(9 * u + v);
    };
    for (let i = 0; i < 13; i++) {
      ribs.moveTo(0, y(0, i));
      for (let x = 4; x <= 324; x += 4) ribs.lineTo(x, y(x, i));
      for (let x = 24 + 3 * (i % 2); x < 319; x += 5 + 5 * rng()) {
        mesh.moveTo(x, y(x, i)); mesh.lineTo(x + rng() * 5 - 1, y(x, i + 1));
      }
    }
    line(c, mesh, wash(pine, .57), .63);
    line(c, ribs, wash(pine, .71), .83);
    const bones = hind
      ? "M4 4Q81 34 160 35T309 66M8 9L73 38Q166 45 216 101M14 10L146 31L215 40M45 20L65 45L132 85"
      : "M4 3Q45 -11 128 -13L223 -27L299 -32M13 6L117 -2Q225 -20 289 12M31 10L64 17L159 1L237 -2M65 17L98 33L142 42";
    line(c, bones, pine, 1.42);
    line(c, hind ? "M12 3C136 41 211 20 307 64" : "M8 0Q65 -14 125 -19L294 -42", straw, 3.2);
    c.restore();
    line(c, p, C.ink, 1.95);
  }));
}

const body = () => cached("griffinfly", () => plate(140, 458, c => {
  c.translate(70, 97);
  for (const side of [1, -1]) {
    c.save(); c.scale(side, 1);
    line(c, "M13 -14L40 -26L37 -56L46 -62M13 2L48 -3L53 -17M13 11L40 30L67 23", C.ink, 3.8);
    line(c, "M39 -26L36 -55M19 10L39 27", olive, 1.25);
    line(c, "M46 -62L49 -67L52 -66M53 -17L57 -18L59 -22M60 25L66 27L68 25", C.ink, 1.7);
    c.restore();
  }
  const gut = new Path2D("M-15 10Q-30 31 -12 67L-11 274Q-15 297 -8 320L-8 346L-2 322H2L8 346L8 320Q15 301 11 275L12 67Q29 37 15 10Z");
  fill(c, gut, C.ink);
  c.save(); c.clip(gut);
  bloom(c, -5, 62, 25, 240, jade, .99, 17);
  bloom(c, 0, 212, 15, 120, C.membrane, .8, 8);
  for (let i = 0; i < 10; i++) {
    const y = 26 + i * 30;
    fill(c, `M-10 ${y}q9 3 17 0l-6 6 -2 17 -3 -17Z`, i < 2 ? C.energy : mix(jade, C.water, .54));
    line(c, `M-15 ${y}q13 4 30 0`, C.ink, 3.8);
    line(c, `M-10 ${y + 3}q8 3 19 0`, straw, 1.1);
  }
  line(c, "M-8 60L-8 310", wash(C.water, .56), 1.4);
  grain(c, gut, .77);
  c.restore();
  line(c, gut, C.ink, 2.4);
  const thorax = new Path2D("M0 -57C-35 -52 -36 21 -14 29Q0 36 14 29C36 21 35 -52 0 -57Z");
  fill(c, thorax, pine);
  c.save(); c.clip(thorax);
  bloom(c, -6, -20, 27, 53, olive, .87, 6);
  bloom(c, 14, 4, 19, 26, jade, .81, 21);
  grain(c, thorax, .77); c.restore();
  line(c, thorax, C.ink, 2);
  for (const s of [1, -1]) {
    c.save(); c.scale(s, 1);
    line(c, "M18 -32Q7 -21 9 -4L23 11M4 16Q14 23 18 19", straw, 3.8);
    line(c, "M0 -39V-10L17 9M10 -3L23 -7M2 19L13 8", C.ink, 1.6);
    const eye = new Path2D("M0 -74C7 -96 34 -83 35 -64C36 -42 23 -37 3 -45L0 -50Z");
    fill(c, eye, C.ink);
    c.save(); c.clip(eye);
    bloom(c, 14, -69, 20, 20, jade, 1, 71);
    bloom(c, 11, -79, 12, 13, C.energy, .79, 90);
    for (let i = 0; i < 110; i++) dot(c, 3 + i % 10 * 3, -81 + Math.floor(i / 10) * 3 + i % 2, .83, wash(C.ink, .62));
    c.restore();
    line(c, eye, C.ink, 2.5);
    c.restore();
  }
  fill(c, "M-12 -75Q0 -98 12 -75Q0 -66 -12 -75Z", C.ink);
  line(c, "M-7 -79L-3 -83L1 -82", olive, 1.4);
  dot(c, -2, -78, 1.5, straw);
}));

/** Looking down on the animal, head towards the top. Supply the spread in frame units. */
export function griffinfly(c: Pen, t: number, x: number, y: number, span: number, turn: number, glide: number) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(span / 650, span / 650);
  for (const side of [-1, 1]) for (const hind of [true, false]) {
    c.save(); c.scale(side, 1); c.translate(15, hind ? 10 : -14);
    const beat = Math.sin(t * 13 + (hind ? 1.22 : 0));
    const angle = (1 - glide) * (.46 * beat + .24 * side);
    c.scale(Math.cos(angle), 1);
    c.transform(1, angle * .29, 0, 1, 0, 0);
    c.drawImage(wing(hind), -4, -56, 340, 160);
    c.restore();
  }
  c.drawImage(body(), -70, -97, 140, 458);
  c.restore();
}

// Sparrowhawk silhouette, rotated to the same axis as the insect.
// iNaturalist photo 755924803 (CC0).
export function hawk(c: Pen, x: number, y: number, span: number) {
  c.save(); c.translate(x, y); c.scale(span / 486, span / 486); c.translate(-371, -295);
  const bird = new Path2D("M376 225C398 204 416 183 428 188Q440 185 442 193L434 197Q431 211 436 225C467 224 487 205 532 209Q576 195 584 202L558 211Q606 212 606 222L569 221Q617 234 614 244L566 232Q613 255 614 268L567 248Q615 285 605 290L564 267Q592 300 588 308L562 293C533 305 503 351 462 354Q422 355 399 344Q381 366 377 389L360 499L347 508L323 511L301 502Q333 419 334 386L334 338Q286 358 248 337C223 318 199 297 175 288Q140 304 155 289L183 268Q121 293 134 276L179 250Q113 271 130 253L176 232Q121 243 139 228L197 213Q145 219 159 208L200 199Q239 187 270 200Q311 198 346 216Z");
  fill(c, bird, mix(C.machine, C.ink, .69));
  c.save(); c.clip(bird);
  fill(c, "M376 225Q422 192 414 264L389 322L361 393L334 381Q347 281 376 225", wash(C.water, .11));
  for (let i = 0; i < 4; i++) {
    line(c, `M${335 + 8 * i} 392L${304 + 15 * i} 517`, wash(C.water, .17), 1.4);
    line(c, `M573 ${224 + 19 * i}L513 ${242 + 14 * i}M167 ${216 + i * 17}L224 ${228 + i * 15}`, wash(C.water, .13), 1.5);
  }
  c.restore();
  line(c, bird, C.ink);
  c.restore();
}
