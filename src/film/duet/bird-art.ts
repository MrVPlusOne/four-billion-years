// The desk toy in sims/songbird.ts, with an articulated bill and a one-note dial.
// Profile and folded flights after Dan Sudia / USFWS, Eastern bluebird, public
// domain (https://www.fws.gov/media/eastern-bluebird-1), turned up to sing.
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, mix, wash } from "../kit";

const teal = mix(C.membrane, C.ok, .52), sea = mix(C.reporterA, C.ok, .2);
const edge = mix(teal, C.ink, .7), mint = mix(sea, C.paper, .66);
const gold = mix(C.energy, C.paper, .39), brass = mix(C.energy, C.ink, .45);
const copper = mix(C.proton, C.ink, .31);

export const middle = C.membrane, low = mix(C.proton, C.selfish, .45);
export const dial = { x: 58, y: 9, step: 12 };

/** Coordinates refer to the head of the note, as on the score in sims/fork.ts. */
export function note(c: Pen, x: number, y: number, r: number, ink = C.ink) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  const head = new Path2D();
  head.ellipse(0, 0, 1.08, .75, -.44, 0, 2 * Math.PI);
  fill(c, head, ink);
  line(c, "M.9 -.19V-2.89", ink, .24);
  c.restore();
}

function ferrule(c: Pen, x: number, y: number, r: number, ink = gold) {
  dot(c, x, y, r, edge);
  dot(c, x, y, r * .78, ink);
}

function screw(c: Pen, x: number, y: number, r = 2.8) {
  ferrule(c, x, y, r);
  line(c, `M${x - .48 * r} ${y + .38 * r}l${.96 * r} ${-.76 * r}`, brass, r * .32);
}

function metal(c: Pen, d: string, base: string, pools: [number, number, number, number, string, number][]) {
  const p = new Path2D(d);
  fill(c, p, base);
  c.save();
  c.clip(p);
  pools.forEach(([x, y, w, h, ink, a], i) => bloom(c, x, y, w, h, ink, a, 331 + i));
  grain(c, p, .85);
  c.restore();
  line(c, p, edge, 1.6);
  return p;
}

function base(c: Pen) {
  for (const x of [5, 48]) {
    c.save();
    c.translate(x, 0);
    const leg = "M-3 49L-13 80L-20 95H-15L-8 84L3 95H11L-5 80L7 49Z";
    fill(c, leg, gold);
    line(c, leg, edge, 1.6);
    line(c, "M-2 57L-9 80L5 95", brass, 1.3);
    screw(c, -9, 80, 5.5);
    c.restore();
  }
  const foot = "M-44 111V106L-34 101V95H78V101L88 106V111Z";
  metal(c, foot, gold, [[-32, 109, 80, 9, brass, .66], [83, 105, 32, 15, C.energy, .65]]);
  line(c, "M-34 101H78M-44 106H88", brass, 1.4);
  line(c, "M-26 98H66M-38 108H16", C.card, .9);
}

function shell(c: Pen) {
  const body = metal(c, `M-76 41Q-52 3 3-24L19-48Q41-85 71-85Q105-86 118-62
    Q99-48 100-19Q107 24 77 51Q57 71 12 64C-12 61-42 47-76 41Z`, mix(gold, C.paper, .33), [
    [9, 13, 83, 57, C.energy, .77], [74, 42, 59, 25, copper, .51],
    [72, -28, 52, 43, C.paper, .69], [0, 65, 48, 19, brass, .62],
  ]);
  const cuts = new Path2D();
  for (let i = -10; i < 83; i += 3.1) {
    cuts.moveTo(i, 75);
    cuts.lineTo(i + 8, 50 + 4 * Math.cos(.09 * i));
  }
  hatch(c, body, cuts, wash(copper, .75));
  line(c, "M-30 46Q23 71 60 56Q94 44 97 12", copper, 1.1);
  screw(c, 13, 53);

  // Blue hood, a folded band of brass at the collar and an ivory cheek.
  metal(c, "M-48 11Q-34-14 10-42C30-61 32-88 74-89Q106-90 118-62L105-44Q87-23 38-30L10 5Z",
    mint, [[30, -47, 73, 38, teal, .86], [64, -84, 31, 18, sea, .58],
      [12, -22, 66, 26, edge, .62], [97, -58, 25, 18, C.paper, .66]]);
  fill(c, "M53-58Q75-84 112-69Q90-65 76-51Q70-43 52-43Q59-50 53-58Z", wash(edge, .77));
  fill(c, "M37-39Q68-37 86-50Q97-56 114-58Q91-26 37-39Z", wash(C.paper, .82));
  line(c, "M38-35Q91-28 109-52", edge, 1.3);
  line(c, "M44-32Q87-25 105-45", gold, 2.6);
  line(c, "M29-54Q54-97 95-81M37-57Q61-91 88-80", wash(C.paper, .68), .84);
  for (let i = 0; i < 8; i++) line(c, `M${34 + i * 2.5} -40l9 -12`, wash(mint, .49), .75);
  screw(c, 43, -39);
  ferrule(c, 112, -59, 6.6);

  // Enamel primaries with separate brass shafts.
  const wing = metal(c, "M23-24C-2-50-53-8-89 23Q-102 35-123 42Q-119 49-95 49Q-64 47-12 34Q36 18 23-24Z",
    mint, [[-52, 35, 68, 27, teal, .88], [-103, 40, 40, 13, edge, .71], [6, -5, 56, 29, sea, .54]]);
  c.save();
  c.clip(wing);
  for (let j = 0; j < 5; j++) {
    const x = -118 + j * 18;
    const rib = `M${x} 49Q${x + 37} ${36 - j * 6} 7 ${-28 + 11 * j}`;
    line(c, rib, edge, 2.8);
    line(c, rib, gold, 1.18);
    for (let k = 1; k < 6; k++) {
      line(c, `M${x + k * 4} ${46 - j * 1.3 - k * 1.9}l8 -1`, wash(C.card, .43), .67);
    }
  }
  c.restore();
  metal(c, "M28-22Q4-52-64 10Q-70 19-59 17Q-64 28-43 23Q-40 34-15 30Q29 24 28-22Z",
    teal, [[-44, 5, 41, 20, mint, .71], [-26, 20, 31, 16, edge, .73], [1, -21, 26, 10, C.card, .44]]);
  line(c, "M-59 17Q-34 9-22-6M-43 23Q-34 21-21 11M-51 3Q-27-19-5-25", gold, 1);
  ferrule(c, -1, 1, 21);
  dot(c, -1, 1, 18.8, edge);

  // One unbroken, bright opening. Its three ruled pitches match the large score.
  const { x, y, step } = dial;
  dot(c, x, y, 39, C.ink);
  dot(c, x, y, 37.5, brass);
  dot(c, x, y, 36, gold);
  dot(c, x, y, 32.6, edge);
  dot(c, x, y, 31, C.card);
  for (const i of [-1, 0, 1]) {
    const h = y + i * step, w = i ? 26 : 29;
    line(c, `M${x - w} ${h}h${2 * w}`, wash(C.machine, .5), 1.1);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) screw(c, x + a * 24.5, y + b * 24.5, 1.71);
}

function tail(c: Pen) {
  for (const [i, angle] of [-.2, -.04, .14].entries()) {
    c.save();
    c.rotate(angle);
    metal(c, "M-54 15Q-86 43-146 55Q-159 61-148 68Q-121 76-44 44Z",
      i === 1 ? sea : mint, [[-94, 61, 74, 21, teal, .87], [-136, 55, 42, 13, edge, .65]]);
    line(c, "M-141 63Q-90 54-55 31", gold, 1.3);
    line(c, "M-145 58Q-107 52-92 44M-145 66Q-121 69-96 58", mint, .8);
    c.restore();
  }
}

function cog(c: Pen, turn: number) {
  c.save();
  c.translate(-1, 1);
  c.rotate(turn);
  for (let k = 0; k < 14; k++) {
    c.rotate(Math.PI / 7);
    line(c, "M0-13V-16", gold, 3.1);
    if (!(k % 2)) line(c, "M0 0V-13", gold, 2.4);
  }
  const p = new Path2D();
  p.arc(0, 0, 13, 0, Math.PI * 2);
  line(c, p, gold, 3);
  screw(c, 0, 0, 5.3);
  c.restore();
}

function head(c: Pen, sing: number, blink: number) {
  for (const upper of [false, true]) {
    c.save();
    c.translate(112, -59);
    c.rotate(sing * (upper ? -.15 : .34));
    const bill = upper ? "M0-6Q27-15 38-9L1 1Z" : "M0 6Q13 7 38-9L1 0Z";
    fill(c, bill, upper ? gold : C.energy);
    line(c, bill, edge, 1.4);
    if (upper) line(c, "M7-6L23-9", C.card, 1);
    c.restore();
  }
  screw(c, 112, -59, 4);
  ferrule(c, 89, -64, 12.2);
  dot(c, 89, -64, 8.7, edge);
  dot(c, 90, -64, 6.5, C.ink);
  dot(c, 92, -67, 2.5, C.card);
  if (blink > 0) {
    c.save();
    c.beginPath();
    c.arc(89, -64, 9, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = teal;
    c.fillRect(79, -73, 20, 19 * blink);
    line(c, `M79 ${-75 + 13 * blink}q10 6 20 0`, edge, 1.5);
    c.restore();
  }
}

type Pose = {
  t?: number;
  antenna?: boolean;
  sing?: number;
  listen?: number;
  broken?: number;
  pitch?: number;
};

/** Clockwork singer facing right, centred on (x,y). At width 320 the foot is
 * at +111, bill at (+150,-68), aerial near (-9,-119). Pitch -1/0/1 means
 * low/middle/high, omitted means empty. Sing, listen and broken run 0–1. */
export function bird(c: Pen, x: number, y: number, width: number, pose: Pose = {}) {
  const { t = 0, antenna = true, sing = 0, listen = 0, broken = 0, pitch } = pose;
  c.save();
  c.translate(x, y);
  c.scale(width / 320, width / 320);
  c.drawImage(cached("bird-foot", () => plate(144, 75, q => {
    q.translate(50, -44);
    base(q);
  })), -50, 44, 144, 75);
  c.save();
  c.translate(-42, 36);
  c.rotate(.036 * Math.sin(t * 2) + .09 * sing);
  c.translate(42, -36);
  c.drawImage(cached("bird-tail", () => plate(186, 158, q => {
    q.translate(170, 18);
    tail(q);
  })), -170, -18, 186, 158);
  c.restore();
  c.drawImage(cached("bird-shell", () => plate(264, 184, q => {
    q.translate(132, 100);
    shell(q);
  })), -132, -100, 264, 184);
  cog(c, t * .26 + sing * .14);
  head(c, sing, Math.max(broken, Math.pow(Math.max(0, Math.sin(1.43 * t - 1)), 240)));
  if (antenna) {
    c.save();
    c.translate(50, -79);
    c.rotate(.04 * Math.sin(t * 2.4) + listen * .29 - broken * 1.52);
    line(c, "M0 0Q-19-33-58-40", edge, 4.2);
    line(c, "M0-1Q-19-34-58-41", gold, 1.7);
    ferrule(c, -58, -40, 8.2);
    dot(c, -58, -40, 4.9, mix(sea, C.energy, listen));
    c.restore();
    screw(c, 50, -79, 5.7);
  }
  if (pitch !== undefined) {
    c.save();
    c.translate(dial.x - 4, dial.y - dial.step * pitch);
    if (pitch > 0) c.rotate(Math.PI);
    note(c, 0, 0, 9, pitch < 0 ? low : middle);
    c.restore();
  }
  faded(c, broken, () => {
    line(c, "M36-13L52 6L48 15L65 24L68 39M52 6L70 4L78-14M48 15L30 21", edge, 2.2);
    line(c, "M53 5L69 3L77-13M50 15L65 22", C.card, 1);
  });
  c.restore();
}
