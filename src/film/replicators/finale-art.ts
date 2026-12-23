// What the closing shot is painted with: someone at a mirror, the back of the
// eye seen through its pupil, a coin with two sides, and the dark warm water
// where the first wall is still to be built.
import { bloom, brushRandom, disc, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { density } from "../../sims/lib";
import { C, H, W, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { black, iris, lids, sclera } from "./blindspot-art";

const TAU = 2 * Math.PI;
// The same person as in the opening experiment.
const rust = mix(C.proton, C.selfish, .3);
const skin = mix(mix(C.proton, C.energy, .35), C.paper, .52);
const skinDark = mix(mix(C.proton, C.selfish, .4), C.ink, .5);
const warm = mix(rust, C.ink, .2);
const coat = mix(C.machine, C.paper, .35);
const hair = mix(C.ink, skinDark, .25);
const brass = mix(C.energy, C.ink, .22);

// ------------------------------------------------------- someone at a mirror

/** Half the distance between the eyes, and how large the opening shot's eye is in this face. */
export const APART = 50, EYE = 1 / 31;
/** Where the point between the eyes falls in the frame, before the camera moves. */
export const FACE = { x: 592, y: 236 };
const GLASS = 254;

/** The reflection, its origin between the eyes. `scale` is how large it is being painted. */
function face(c: Pen, scale = 1) {
  const body = new Path2D("M-250 330C-240 262-190 238-128 222C-84 210-62 200-54 176H54C62 200 84 210 128 222C190 238 240 262 250 330Z");
  fill(c, body, coat);
  c.save();
  c.clip(body);
  bloom(c, -150, 290, 110, 60, C.machine, .4, 5);
  bloom(c, 160, 300, 90, 60, C.machine, .22, 9);
  grain(c, body, .4);
  c.restore();
  line(c, body, C.ink, 1.8);
  const neck = new Path2D("M-54 100C-52 150-54 190-78 212C-40 246 40 246 78 212C54 190 52 150 54 100Z");
  fill(c, neck, mix(skin, skinDark, .12));
  c.save();
  c.clip(neck);
  bloom(c, 0, 152, 70, 34, skinDark, .34, 12);
  bloom(c, -40, 200, 34, 40, skinDark, .16, 3);
  c.restore();
  line(c, neck, C.ink, 1.6);
  line(c, "M-24 226Q-10 218-4 226M24 226Q10 218 4 226", wash(skinDark, .7), 1.6);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const ear = new Path2D("M112 -14C124 -34 140 -26 137 -2C135 22 128 46 116 50C108 52 106 40 106 30Z");
    fill(c, ear, mix(skin, C.proton, .12));
    line(c, ear, C.ink, 1.6);
    line(c, "M116 -8C126 -18 131 -8 128 4C126 16 122 20 118 24", wash(skinDark, .75), 1.4);
    c.restore();
  }
  const head = new Path2D("M0 164C-34 164-58 148-82 114C-103 84-113 44-116 -8C-120 -96-76 -178 0 -178C76 -178 120 -96 116 -8C113 44 103 84 82 114C58 148 34 164 0 164Z");
  fill(c, head, skin);
  c.save();
  c.clip(head);
  c.save();
  c.filter = `blur(${7 * scale * density()}px)`;
  bloom(c, -100, 40, 40, 130, skinDark, .22, 6);
  // The palest wash of blood in the cheeks, without an edge anywhere.
  c.filter = `blur(${13 * scale * density()}px)`;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(s * 62, 54, 25, 15, 0, 0, TAU);
    c.fillStyle = wash(C.selfish, .1);
    c.fill();
  }
  c.restore();
  bloom(c, 0, -150, 130, 48, skinDark, .22, 17);
  bloom(c, 104, 70, 26, 90, skinDark, .12, 8);
  bloom(c, 34, 20, 60, 90, C.paper, .16, 23);
  bloom(c, 0, 138, 34, 13, skinDark, .13, 31);
  // Cuts turn with the shaded cheek.
  const cuts = new Path2D();
  for (let i = 0; i < 70; i++) {
    const y = -62 + i * 2.9;
    cuts.moveTo(-122, y);
    cuts.quadraticCurveTo(-104, y + 9, -90 + 7 * Math.sin(i * 1.7) + i * .5, y + 13);
  }
  line(c, cuts, wash(skinDark, .22), .5);
  grain(c, head, .12);
  c.restore();
  line(c, head, C.ink, 1.9);
  // Nose: one side in wash, the rest in three short strokes.
  c.save();
  c.filter = `blur(${4 * scale * density()}px)`;
  bloom(c, -15, 28, 7, 38, warm, .34, 4);
  bloom(c, 0, 66, 20, 6, warm, .24, 5);
  for (const s of [-1, 1]) bloom(c, s * 27, -14, 12, 10, warm, .26, 6);
  c.restore();
  line(c, "M-19 57C-22 61-21 66-16 66M-8 67C-3 70 3 70 8 67M16 66C21 66 22 61 19 57", mix(skinDark, C.ink, .22), 1.3);
  // Mouth, on the edge of a smile.
  const lips = mix(mix(C.selfish, skin, .42), C.paper, .06);
  const upper = new Path2D("M-40 101C-26 95-13 88-6 88C-3 88-2 91 0 91C2 91 3 88 6 88C13 88 26 95 40 101C24 104 12 105 0 105C-12 105-24 104-40 101Z");
  const lower = new Path2D("M-40 101C-24 104-12 105 0 105C12 105 24 104 40 101C28 116 14 121 0 121C-14 121-28 116-40 101Z");
  fill(c, upper, mix(lips, C.ink, .16));
  fill(c, lower, lips);
  bloom(c, 4, 113, 15, 4, C.paper, .4, 9);
  line(c, "M-44 99C-24 105-12 105 0 105C12 105 24 105 44 99", mix(skinDark, C.ink, .5), 2);
  line(c, "M-26 118Q0 126 26 118", wash(skinDark, .4), 1.2);
  // Brows, hair by hair.
  const rand = brushRandom(29);
  for (const s of [-1, 1]) for (let i = 0; i < 230; i++) {
    const k = i / 229, thick = 4.6 * (1 - k ** 3), x = s * lerp(21, 86, k), y = -30 - 8 * Math.sin(k * 2.6) + 6 * k + thick * (rand() - .5) * 1.7;
    line(c, `M${x} ${y + 2}q${s * 3} ${-3.4 + 3 * k} ${s * (6 + 3 * rand())} ${-3 + 5.4 * k}`, wash(hair, .72), .62);
  }
  const cap = new Path2D("M-118 24C-128 8-124 -20-120 -40C-150 -60-150 -140-112 -178C-76 -218-24 -226 22 -216C78 -214 126 -176 134 -120C138 -84 130 -56 121 -38C124 -16 126 6 117 22C113 2 112 -24 110 -44C104 -70 92 -92 74 -106C60 -98 10 -98-26 -126C-46 -104-84 -92-98 -66C-108 -48-112 -14-118 24Z");
  fill(c, cap, hair);
  c.save();
  c.clip(cap);
  bloom(c, 60, -170, 80, 40, C.machine, .3, 7);
  bloom(c, -80, -120, 60, 60, C.ink, .5, 19);
  const locks = new Path2D();
  for (let i = 0; i < 58; i++) {
    const k = i / 57, right = i % 2;
    // Everything falls away from the parting.
    if (right) locks.addPath(new Path2D(`M${-26 + 4 * rand()} ${-222 + 96 * k}C${30 + 40 * k} ${-228 + 92 * k} ${96 + 14 * k} ${-190 + 60 * k} ${134 - 18 * k} ${-60 + 40 * rand()}`));
    else locks.addPath(new Path2D(`M${-28 - 4 * rand()} ${-222 + 94 * k}C${-70 - 10 * k} ${-206 + 90 * k} ${-128 + 20 * k} ${-150 + 60 * k} ${-134 + 20 * k} ${-30 + 40 * rand()}`));
  }
  line(c, locks, wash(C.paper, .2), .9);
  c.translate(2, 3);
  line(c, locks, wash(black, .5), 1.6);
  c.restore();
  line(c, cap, C.ink, 1.7);
}

/** The person themselves, their back to us and close enough to run out of the picture. */
const back = () => plate(560, 540, c => {
  const body = new Path2D("M-20 560V452C40 424 84 414 112 390L262 388C300 420 372 424 428 470C452 494 462 524 466 560Z");
  fill(c, body, coat);
  c.save();
  c.clip(body);
  bloom(c, 90, 500, 130, 70, C.machine, .5, 15);
  bloom(c, 380, 520, 80, 60, C.machine, .3, 19);
  grain(c, body, .5);
  c.restore();
  line(c, body, C.ink, 2.4);
  const neck = new Path2D("M112 340C114 372 110 392 96 408C150 438 236 434 282 404C262 392 256 370 258 336Z");
  fill(c, neck, mix(skin, skinDark, .2));
  line(c, neck, C.ink, 2.2);
  for (const [x, s] of [[58, 1], [312, -1]]) {
    c.save();
    c.translate(x, 226);
    c.scale(s, 1);
    const ear = new Path2D("M8 -26C-16 -44-26 -18-20 10C-16 36-4 58 12 54Z");
    fill(c, ear, mix(skin, C.proton, .12));
    line(c, ear, C.ink, 2.2);
    c.restore();
  }
  const cap = new Path2D("M185 22C98 20 52 82 54 176C54 236 70 276 92 316C100 344 112 356 128 362C164 374 208 374 244 360C262 352 270 338 280 314C302 274 316 234 316 176C318 82 272 22 185 22Z");
  fill(c, cap, hair);
  c.save();
  c.clip(cap);
  bloom(c, 240, 110, 80, 70, C.machine, .34, 27);
  bloom(c, 100, 260, 60, 100, C.ink, .55, 29);
  const rand = brushRandom(47), locks = new Path2D();
  for (let i = 0; i < 90; i++) {
    const k = clamp(i / 89 + .05 * (rand() - .5)), x = lerp(52, 318, k), y = 330 + 46 * Math.sin(k * Math.PI);
    locks.addPath(new Path2D(`M${206 + 8 * rand()} ${86 + 8 * rand()}C${lerp(20, 330, k)} ${lerp(40, 60, k) + 60 * rand()} ${x + 26 * (.5 - k)} ${220} ${lerp(x, 185, .26)} ${y}`));
  }
  line(c, locks, wash(C.paper, .26), 1.1);
  c.translate(4, 1);
  line(c, locks, wash(black, .5), 2);
  c.restore();
  line(c, cap, C.ink, 2.4);
});

const room = () => plate(W, H, c => {
  const all = new Path2D();
  all.rect(0, 0, W, H);
  fill(c, all, mix(mix(C.paper, C.energy, .26), C.proton, .1));
  const rand = brushRandom(83);
  for (let i = 0; i < 12; i++) bloom(c, W * rand(), H * rand(), 120 + 160 * rand(), 80 + 120 * rand(), [C.proton, C.energy, C.paper][i % 3], [.07, .12, .2][i % 3], 40 + i);
  grain(c, all, .35);
  c.translate(FACE.x, FACE.y);
  const glass = new Path2D(), rim = new Path2D();
  glass.arc(0, 26, GLASS, 0, TAU);
  rim.arc(0, 26, GLASS + 19, 0, TAU);
  bloom(c, 14, 44, GLASS + 24, GLASS + 22, skinDark, .13, 5);
  fill(c, rim, mix(C.energy, C.paper, .12));
  c.save();
  c.clip(rim);
  for (let i = 0; i < 9; i++) bloom(c, (GLASS + 8) * Math.cos(i * .7), 26 + (GLASS + 8) * Math.sin(i * .7), 60, 40, brass, .35, 61 + i);
  grain(c, rim, .6);
  c.restore();
  line(c, rim, C.ink, 2);
  fill(c, glass, mix(mix(C.water, C.membrane, .1), C.paper, .2));
  c.save();
  c.clip(glass);
  bloom(c, -150, -120, 130, 160, C.membrane, .13, 12);
  bloom(c, 190, 60, 110, 200, C.membrane, .1, 22);
  face(c);
  // What makes it glass: long bands of light across everything in it.
  for (const [x, w] of [[-236, 38], [-184, 12], [176, 26]]) fill(c, `M${x} 300L${x + 190} -260h${w}L${x + w} 300Z`, wash(C.card, .3));
  c.restore();
  line(c, glass, C.ink, 2.2);
});

/** The middle of the reflection again, painted large enough to come close to. */
export const NEAR = { w: 252, h: 144, x: 126, y: 66 };
const near = () => plate(NEAR.w * 4, NEAR.h * 4, c => {
  c.scale(4, 4);
  c.translate(NEAR.x, NEAR.y);
  face(c, 4);
});

/** One eye with its lids, its edges melting into the face round it. */
const eye = () => plate(840, 560, c => {
  c.scale(.5, .5);
  c.translate(840, 560);
  c.save();
  const all = new Path2D();
  all.rect(-840, -560, 1680, 1120);
  c.clip(all);
  // Pink where the white of the eye runs out, in the corners.
  fill(c, all, mix(C.selfish, C.paper, .7));
  sclera(c);
  iris(c, PUPIL);
  c.fillStyle = skin;
  c.fillRect(-840, -900, 1680, 40);
  lids(c, 0);
  c.globalCompositeOperation = "destination-in";
  c.scale(1, .64);
  const soft = c.createRadialGradient(0, 0, 640, 0, 0, 838);
  soft.addColorStop(0, "#000");
  soft.addColorStop(1, "#0000");
  c.fillStyle = soft;
  c.fillRect(-840, -900, 1680, 1800);
  c.restore();
});
/** The pupil of the painted eyes. */
export const PUPIL = 118;

/** Both eyes and the face between them, in the face's own units. `far` strengthens the colours of eyes too small to show their fibres. */
export function gaze(c: Pen, far = 0) {
  c.drawImage(cached("finale-near", near), -NEAR.x, -NEAR.y, NEAR.w, NEAR.h);
  const art = cached("finale-eye", eye);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.drawImage(art, APART - 840 * EYE, -560 * EYE, 1680 * EYE, 1120 * EYE);
    if (far > 0) for (const [r, w, ink] of [[300, 170, wash(mix(C.membrane, C.ok, .4), .4 * far)], [172, 96, wash(C.proton, .75 * far)]] as const) {
      c.beginPath();
      c.arc(APART, 0, r * EYE, 0, TAU);
      c.lineWidth = w * EYE;
      c.strokeStyle = ink;
      c.stroke();
    }
    c.restore();
  }
}

/** The whole scene at the mirror, in the face's units. */
export function atMirror(c: Pen, far: number) {
  c.drawImage(cached("finale-room", room), -FACE.x, -FACE.y, W, H);
  gaze(c, far);
}
export function onlooker(c: Pen) {
  c.drawImage(cached("finale-back", back), 0, 0, 560, 540);
}

// --------------------------------------- through the pupil: the back of an eye

/** Radius of the place where the nerve leaves, and from there to the middle of what the eye looks at. True to each other: 2.75° and 15.5°. */
export const DISC = 40, STARE = DISC * 15.5 / 2.75;

type Curve = [number, number, number, number, number, number, number, number];
const on = (b: Curve, k: number): [number, number] => {
  const q = 1 - k, w = [q ** 3, 3 * q * q * k, 3 * q * k * k, k ** 3];
  return [0, 1].map(i => w[0] * b[i] + w[1] * b[2 + i] + w[2] * b[4 + i] + w[3] * b[6 + i]) as [number, number];
};
const path = (b: Curve) => `M${b[0]} ${b[1]}C${b[2]} ${b[3]} ${b[4]} ${b[5]} ${b[6]} ${b[7]}`;

let wires: { b: Curve; ink: string; width: number }[] | undefined;
/** Nerve fibres run over the retina to the one way out. On the side of the stare they bend round its middle. */
function bundle() {
  const rand = brushRandom(311), out: typeof wires = [];
  for (let i = 0; i < 560; i++) {
    const a = TAU * (i + rand()) / 560 - Math.PI, u = Math.abs(a), s = Math.sign(a) || 1;
    const x = Math.cos(a), y = Math.sin(a), from = DISC * (.28 + .5 * rand());
    const start = [from * x, from * y], bend = clamp((1.9 - u) / 1.5);
    const far = 330 + 260 * rand(), high = lerp(52, 330, clamp((u - .5) / 1.3)) * (.8 + .4 * rand());
    const b: Curve = u < .5
      ? [start[0], start[1], 90, 125 * y, 150, 120 * y + 8, STARE - 28 - 90 * rand() * (1 - u), 62 * y + 14]
      : [start[0], start[1], lerp(150, 120, bend) * x, lerp(150, 175, bend) * y,
        lerp(far * .7 * x, STARE - 40, bend), lerp(far * .7 * y, s * high, bend), lerp(far * x, STARE + 260 * rand() + 40, bend), lerp(far * y, s * high * .5 + 14, bend)];
    out.push({ b, ink: wash(i % 4 ? mix(C.membrane, C.paper, .12 + .5 * rand()) : C.membrane, .3 + .35 * rand()), width: .6 + 1.3 * rand() ** 2 });
  }
  return out;
}

let vessels: { p: Path2D; w: number; vein: boolean }[] | undefined;
function branches() {
  const rand = brushRandom(97), out: typeof vessels = [];
  const grow = (x: number, y: number, a: number, turn: number, w: number, vein: boolean, left: number) => {
    const p = new Path2D();
    p.moveTo(x, y);
    const n = 9 + Math.floor(7 * rand());
    for (let i = 0; i < n; i++) {
      a += turn + .22 * (rand() - .5);
      x += 11 * Math.cos(a);
      y += 11 * Math.sin(a);
      p.lineTo(x, y);
    }
    out.push({ p, w, vein });
    if (left <= 0 || Math.hypot(x, y) > 700) return;
    grow(x, y, a, turn, w * .84, vein, left - 1);
    grow(x, y, a + (rand() > .5 ? .62 : -.62), turn * .3, w * .5, vein, left - 2.4);
  };
  for (const s of [-1, 1]) for (const vein of [true, false]) {
    const o = vein ? 3 : -3;
    grow(o, s * 4, s * (vein ? 1.36 : 1.2), -s * .021, vein ? 6.4 : 4.6, vein, 5);
    grow(o, s * 4, s * (vein ? 2.2 : 2.45), s * .012, vein ? 4.8 : 3.6, vein, 4);
  }
  return out;
}

const back_wall = () => plate(1000, 760, c => {
  const all = new Path2D();
  all.rect(0, 0, 1000, 760);
  fill(c, all, mix(rust, C.ink, .3));
  c.translate(400, 380);
  const rand = brushRandom(19);
  for (let i = 0; i < 22; i++) bloom(c, 900 * (rand() - .42), 680 * (rand() - .5), 90 + 120 * rand(), 70 + 90 * rand(), [rust, C.proton, skinDark][i % 3], [.3, .16, .24][i % 3], 5 + i);
  bloom(c, STARE, 16, 74, 60, mix(C.selfish, C.ink, .6), .5, 7);
  bloom(c, 0, 0, 78, 84, mix(C.proton, C.energy, .5), .3, 9);
  c.translate(-400, -380);
  grain(c, all, .8);
});

/** The back of the eye, its origin where the nerve leaves. News keeps running in from everywhere. */
export function retina(c: Pen, t: number) {
  c.drawImage(cached("finale-retina", back_wall), -400, -380, 1000, 760);
  vessels ??= branches();
  wires ??= bundle();
  for (const v of vessels) line(c, v.p, wash(v.vein ? mix(C.selfish, C.ink, .68) : mix(C.selfish, C.proton, .25), .95), v.w);
  // The way out, deep blue, where no light is caught.
  const hole = new Path2D();
  for (let i = 0; i < 120; i++) {
    const a = TAU * i / 120, r = DISC * (1 + .02 * Math.sin(a * 5) + .014 * Math.sin(a * 11 + 1));
    hole.lineTo(.94 * r * Math.cos(a), r * Math.sin(a));
  }
  hole.closePath();
  fill(c, hole, mix(C.membrane, C.paper, .34));
  for (const w of wires) line(c, path(w.b), w.ink, w.width);
  c.save();
  c.clip(hole);
  for (let i = 0; i < 16; i++) {
    c.beginPath();
    c.arc(0, 0, 35 - i * 1.3, 0, TAU);
    c.fillStyle = wash(mix(C.membrane, black, .85), .2);
    c.fill();
  }
  c.restore();
  line(c, hole, mix(C.membrane, C.ink, .5), 1.6);
  for (let i = 0; i < 34; i++) {
    const k = (t * .42 + i * .618) % 1, w = wires[(i * 83 + 17) % wires.length];
    const [x, y] = on(w.b, 1 - k), [u, v] = on(w.b, clamp(1.02 - k));
    line(c, `M${x} ${y}L${u} ${v}`, wash(C.energy, Math.min(1, 6 * k, 9 * (1 - k))), 3);
  }
}

// ------------------------------------------------------------------ the coin

const minted = () => plate(200, 200, c => {
  c.translate(100, 100);
  const all = new Path2D(), inner = new Path2D(), teeth = new Path2D();
  all.arc(0, 0, 98, 0, TAU);
  inner.arc(0, 0, 80, 0, TAU);
  fill(c, all, C.energy);
  c.save();
  c.clip(all);
  bloom(c, 34, 40, 80, 60, brass, .5, 5);
  bloom(c, -36, -34, 60, 50, C.paper, .4, 8);
  for (let i = 0; i < 72; i++) {
    const a = TAU * i / 72;
    teeth.moveTo(86 * Math.cos(a), 86 * Math.sin(a));
    teeth.lineTo(93 * Math.cos(a), 93 * Math.sin(a));
  }
  line(c, teeth, wash(C.ink, .5), 1.4);
  grain(c, all, .7);
  c.restore();
  fill(c, inner, wash(C.paper, .34));
  line(c, inner, wash(C.ink, .75), 1.6);
  line(c, all, C.ink, 2.6);
});

/** A coin turned `turn` radians head over heels. Its two sides say different things. */
export function coin(c: Pen, x: number, y: number, r: number, turn: number, sides: [string, string]) {
  const tall = Math.max(.012, Math.abs(Math.cos(turn))), thick = r * .13 * Math.abs(Math.sin(turn)), side = Math.cos(turn) > 0 ? 0 : 1;
  c.save();
  c.translate(x, y);
  c.scale(r / 98, r / 98);
  const h = thick * 98 / r, edge = new Path2D();
  edge.ellipse(0, h / 2, 98, 98 * tall, 0, 0, Math.PI);
  edge.ellipse(0, -h / 2, 98, 98 * tall, 0, Math.PI, TAU);
  edge.closePath();
  fill(c, edge, mix(brass, C.ink, .25));
  line(c, edge, C.ink, 2.6);
  c.translate(0, -h / 2);
  c.scale(1, tall);
  c.drawImage(cached("finale-coin", minted), -100, -100, 200, 200);
  say(c, sides[side], 0, 1, { size: 62, weight: 700, serif: true, halo: false });
  c.restore();
}

// ------------------------------------------------------- the dark warm water

/** Height of the water's surface. */
export const SURFACE = 158;
const depths = () => plate(W, H, c => {
  const all = new Path2D(), sea = new Path2D(), rand = brushRandom(59);
  all.rect(0, 0, W, H);
  fill(c, all, mix(C.ink, black, .6));
  c.save();
  c.filter = `blur(${22 * density()}px)`;
  for (let i = 0; i < 9; i++) bloom(c, W * i / 8, SURFACE - 6, 130, 60 + 50 * rand(), mix(C.membrane, C.water, .35), .16, 31 + i);
  c.restore();
  sea.rect(0, SURFACE, W, H);
  c.save();
  c.clip(sea);
  fill(c, sea, mix(mix(C.ink, C.membrane, .34), C.ok, .12));
  c.filter = `blur(${26 * density()}px)`;
  for (let i = 0; i < 10; i++) bloom(c, W * i / 9, SURFACE + 14 + 50 * rand(), 130, 50 + 40 * rand(), mix(C.membrane, C.water, .4), .2, 71 + i);
  for (let i = 0; i < 14; i++) bloom(c, W * rand(), 440 + 130 * rand(), 150 + 90 * rand(), 80 + 60 * rand(), black, .3, 13 + i);
  for (let i = 0; i < 6; i++) bloom(c, W * rand(), 300 + 160 * rand(), 130, 60, mix(C.membrane, C.ok, .4), .16, 43 + i);
  c.filter = "none";
  grain(c, sea, .1);
  c.restore();
});
/** One wisp, curling as it goes up. */
const vapour = (i: number) => plate(200, 300, c => {
  const s = i === 2 ? -1 : 1, p = `M100 270C${100 + s * (18 + 6 * i)} 215 ${100 - s * 26} 170 ${100 - s * 4} 120S${100 + s * (34 - 4 * i)} 70 ${100 + s * 6} 36`;
  for (const [width, soft, k] of [[58, 20, .34], [30, 13, .3], [9, 7, .3]]) {
    c.filter = `blur(${soft * density()}px)`;
    line(c, p, wash(mix(C.water, C.paper, .4), k), width);
  }
  // It thins out at both ends.
  c.filter = "none";
  c.globalCompositeOperation = "destination-in";
  const thin = c.createLinearGradient(0, 300, 0, 0);
  for (const [at, ink] of [[.04, "#0000"], [.5, "#000"], [.95, "#0000"]] as const) thin.addColorStop(at, ink);
  c.fillStyle = thin;
  c.fillRect(0, 0, 200, 300);
});

/** Hot water in the dark, its steam rising. Never quite still. */
export function water(c: Pen, t: number) {
  c.drawImage(cached("finale-depths", depths), 0, 0, W, H);
  for (let i = 0; i < 17; i++) {
    const life = 7 + i % 5, k = (t / life + i * .381) % 1, x = (i * 257 + 60) % 1060 - 50 + 18 * Math.sin(k * 4 + i);
    const w = 110 + 150 * k, h = 130 + 90 * k;
    faded(c, .54 * Math.sin(Math.PI * k ** .7), () => c.drawImage(cached(`finale-steam-${i % 4}`, () => vapour(i % 4)), x - w / 2, SURFACE + 24 - 90 * k - h, w, h));
  }
  // Steam starts at the surface, not below it.
  for (const [y, a, n] of [[0, .6, 1], [9, .2, 2], [22, .1, 3]]) {
    const p = new Path2D();
    for (let x = 0; x <= W; x += 12) p.lineTo(x, SURFACE + y + 2.6 * Math.sin(x * .017 * n + t * .8) + 1.6 * Math.sin(x * .041 - t * 1.1 + n));
    line(c, p, wash(mix(C.membrane, C.water, .7), a), 1.8);
  }
}

const KINDS: [number, number][][] = [[[0, 0]], [[-6, 0], [6, 1]], [[-7, 4], [6, 5], [0, -7]], [[-20, 3], [-7, -3], [7, 2], [20, -4]], [[0, 0]], [[-6, 1], [7, -1]]];
/** Small molecules, few and far between. */
export function molecules(c: Pen, t: number, strength = 1) {
  const inks = [C.dead, C.energy, mix(C.membrane, C.water, .5), C.machine].map(ink => mix(ink, C.ink, .16));
  for (let i = 0; i < 30; i++) {
    const v = (k: number) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s); };
    const near = .5 + 1 * v(1) ** 2, wide = W + 120;
    const x = (((v(2) * wide + t * (v(3) - .5) * 26 * near) % wide) + wide) % wide - 60 + 7 * Math.sin(t * .9 + i);
    const y = SURFACE + 34 + 350 * v(4) + 9 * Math.sin(t * .5 * (1 + v(5)) + i);
    faded(c, strength * (.34 + .4 * (near - .5)), () => {
      c.save();
      c.translate(x, y);
      c.rotate(6 * v(6) + t * (v(7) - .5) * .8);
      c.scale(near, near);
      const kind = KINDS[i % KINDS.length];
      line(c, kind.map(([a, b], j) => `${j ? "L" : "M"}${a} ${b}`).join(""), mix(C.dead, C.ink, .5), 3);
      kind.forEach(([a, b], j) => c.drawImage(cached(`finale-bead-${(i + j) % 4}`, () => disc(inks[(i + j) % 4])), a - 6.5, b - 6.5, 13, 13));
      c.restore();
    });
  }
}

const PLACES = 26, OPEN = [3, 4, 5, 6];
/** The first wall, as far as anyone knows: strokes that drift together into a ring and leave it open. */
export function wall(c: Pen, t: number, k: number, r: number) {
  const ink = mix(C.membrane, C.water, .62);
  for (let i = 0; i < PLACES; i++) {
    if (OPEN.includes(i)) continue;
    const a = TAU * i / PLACES - Math.PI / 2, late = ease(k, .3 * ((i * 7) % PLACES) / PLACES, .7);
    const away = 1 - late, stray = 2.1 * Math.sin(i * 5.3), out = r + away * (70 + 120 * Math.abs(Math.sin(i * 2.7)));
    const b = a + away * stray * .5 + .012 * Math.sin(t * 1.6 + i * 2.3);
    c.save();
    // None of them ever leaves the water.
    c.translate(out * Math.cos(b), Math.max(-1.12 * r, out * Math.sin(b) * lerp(.8, 1, late)));
    c.rotate(b + Math.PI / 2 + away * stray + .05 * Math.sin(t * 2.1 + i * 1.9));
    faded(c, clamp(k * 5) * lerp(.5, 1, late), () => line(c, `M${-r * .078} 0H${r * .078}`, ink, r * .058));
    c.restore();
  }
}


