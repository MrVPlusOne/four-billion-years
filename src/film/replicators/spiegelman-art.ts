// Things on Spiegelman's bench and in his tubes: glass, a stopwatch, the RNA at
// its true relative lengths, the enzyme that copies it, the virus it came from.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, say, wash } from "../kit";

/** The pond's colours, slow to fast. The race's lines wear them too. */
export const SPEEDS = [mix(mix(C.membrane, C.ok, .42), C.paper, .3), C.energy, C.proton, C.selfish];
const WOOD = "#b98a55";

/** A repeatable number from 0 to 1 for thing `j` of place `i`. */
export const chance = (i: number, j: number) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- Glass ----

/** A test tube's height and width at full size. It hangs from its lip at y 0. */
export const TUBE = { h: 388, r: 47, level: 176 };

const glass = (r: number) => new Path2D(`M${-r} 4V${TUBE.h - r}A${r} ${r} 0 0 0 ${r} ${TUBE.h - r}V4`);

/** An open glass tube with water in it, its lip centred on the origin. `cloud` is the tint of the liquid. */
export function tube(c: Pen, cloud: string, contents?: () => void) {
  const { h, r, level } = TUBE;
  const part = (name: string, paint: (c: Pen) => void) => cached(`tube-${name}-${cloud}`, () => plate(130, 410, c => {
    c.translate(65, 14);
    paint(c);
  }));
  c.drawImage(part("back", c => {
    fill(c, glass(r), wash(C.paper, .5));
    fill(c, glass(r), wash(C.membrane, .07));
    const water = new Path2D(`M${-r + 5} ${level}V${h - r}A${r - 5} ${r - 5} 0 0 0 ${r - 5} ${h - r}V${level}Z`);
    fill(c, water, mix(cloud, C.paper, .72));
    c.save();
    c.clip(water);
    bloom(c, 24, h - 60, 40, 90, cloud, .28, 5);
    bloom(c, -14, level + 40, 50, 40, cloud, .16, 9);
    bloom(c, 0, h - 12, 60, 30, mix(cloud, C.ink, .4), .25, 3);
    grain(c, water, .3);
    c.restore();
    const top = new Path2D();
    top.ellipse(0, level, r - 5, 7, 0, 0, 7);
    fill(c, top, mix(cloud, C.paper, .84));
    line(c, top, wash(mix(cloud, C.ink, .5), .7), 1.2);
  }), -65, -14, 130, 410);
  contents?.();
  c.drawImage(part("front", c => {
    line(c, glass(r), mix(C.ink, C.membrane, .25), 2.4);
    line(c, `M${-r + 5} 12V${h - r}A${r - 5} ${r - 5} 0 0 0 0 ${h - 5}`, wash(C.membrane, .35), 1);
    line(c, `M${-r + 14} 30V${h - r - 26}`, wash(C.paper, .95), 7);
    line(c, `M${-r + 25} 30V${h - r - 90}`, wash(C.paper, .8), 2.5);
    const cuts = new Path2D();
    for (let y = 20; y < h; y += 5) cuts.addPath(new Path2D(`M${r - 13 - 5 * Math.sin(y / 23)} ${y}L${r} ${y - 5}`));
    hatch(c, glass(r), cuts, wash(C.ink, .3));
    const lip = new Path2D();
    lip.ellipse(0, 4, r + 7, 9, 0, 0, 7);
    fill(c, lip, wash(C.paper, .65));
    line(c, lip, mix(C.ink, C.membrane, .25), 2.2);
  }), -65, -14, 130, 410);
}

/** A cork that sits in the lip of a tube whose lip is at the origin. */
export function cork(c: Pen) {
  c.drawImage(cached("cork", () => plate(110, 80, c => {
    c.translate(55, 44);
    const body = new Path2D("M-45 -34Q0 -44 45 -34L37 26Q0 36 -37 26Z");
    fill(c, body, mix(WOOD, C.paper, .25));
    c.save();
    c.clip(body);
    bloom(c, 26, 4, 30, 44, WOOD, .6, 3);
    const rand = brushRandom(31);
    for (let i = 0; i < 46; i++) dot(c, 90 * rand() - 45, 70 * rand() - 38, .8 + 2 * rand(), wash(mix(WOOD, C.ink, .6), .5));
    c.restore();
    grain(c, body, .5);
    line(c, body, mix(WOOD, C.ink, .65), 2.2);
    line(c, "M-44 -33Q0 -22 44 -33", mix(WOOD, C.ink, .55), 1.4);
  })), -55, -44, 110, 80);
}

/** A glass dropper with a rubber bulb. Its tip is at the origin. `full` is how much it holds. */
export function pipette(c: Pen, full: number, tint: string) {
  const barrel = new Path2D("M-4 0L-12 -70V-300H12V-70L4 0Z");
  fill(c, barrel, wash(C.paper, .75));
  if (full > 0) {
    c.save();
    c.clip(barrel);
    fill(c, `M-20 0H20V${-20 - 130 * full}H-20Z`, mix(tint, C.paper, .35));
    c.restore();
  }
  c.drawImage(cached("pipette", () => plate(60, 440, c => {
    c.translate(30, 430);
    line(c, barrel, mix(C.ink, C.membrane, .25), 2.2);
    line(c, "M-6 -80V-290", C.paper, 3);
    line(c, "M4 -110h8M4 -140h8M4 -170h8M4 -200h8M4 -230h8", C.ink, 1.2);
    const bulb = new Path2D("M-15 -296H15C15 -320 25 -335 25 -365C25 -400 14 -420 0 -420S-25 -400 -25 -365C-25 -335 -15 -320 -15 -296Z");
    fill(c, bulb, mix(C.machine, C.paper, .3));
    c.save();
    c.clip(bulb);
    bloom(c, 14, -340, 22, 70, mix(C.machine, C.ink, .4), .6, 5);
    c.restore();
    grain(c, bulb, .5);
    line(c, bulb, mix(C.machine, C.ink, .6), 2.2);
  })), -30, -430, 60, 440);
}

/** The same dropper's mouth, seen by a molecule. The opening is at the origin. */
export function mouth(c: Pen) {
  c.drawImage(cached("mouth", () => plate(320, 420, c => {
    c.translate(160, 400);
    const bore = new Path2D("M-54 0C-60 -90 -100 -200 -112 -420H112C100 -200 60 -90 54 0Z");
    fill(c, bore, wash(C.paper, .62));
    c.save();
    c.clip(bore);
    bloom(c, 60, -200, 50, 230, C.membrane, .16, 7);
    c.restore();
    for (const side of [-1, 1]) {
      const wall = new Path2D(`M${side * 54} 0Q${side * 66} 6 ${side * 74} -4C${side * 82} -90 ${side * 124} -200 ${side * 136} -420H${side * 112}C${side * 100} -200 ${side * 60} -90 ${side * 54} 0Z`);
      fill(c, wall, mix(C.membrane, C.paper, .7));
      grain(c, wall, .3);
      line(c, wall, mix(C.ink, C.membrane, .25), 2.4);
    }
    line(c, "M-54 0Q0 16 54 0", mix(C.ink, C.membrane, .25), 2);
    line(c, "M-54 0Q0 -14 54 0", wash(C.ink, .4), 1.4);
    line(c, "M-84 -170Q-92 -230 -98 -330", C.paper, 7);
  })), -160, -400, 320, 420);
}

/**
 * A lab timer whose whole dial is twenty minutes, centred on the origin.
 * `allowed` minutes are shaded and `spent` of them, from 0 to 1, have gone.
 */
export function timer(c: Pen, allowed: number, spent: number, hand = 1) {
  c.drawImage(cached("timer", () => plate(180, 200, c => {
    c.translate(90, 108);
    const knob = new Path2D("M-9 -84V-98H-16V-106H16V-98H9V-84Z");
    fill(c, knob, mix(C.machine, C.paper, .4));
    line(c, knob, mix(C.machine, C.ink, .6), 2);
    const rim = new Path2D();
    rim.arc(0, 0, 82, 0, 7);
    fill(c, rim, mix(C.machine, C.paper, .35));
    c.save();
    c.clip(rim);
    bloom(c, 40, 50, 80, 60, C.machine, .7, 3);
    c.restore();
    grain(c, rim, .5);
    line(c, rim, mix(C.machine, C.ink, .6), 2.4);
    dot(c, 0, 0, 69, C.paper);
    const face = new Path2D();
    face.arc(0, 0, 69, 0, 7);
    line(c, face, mix(C.machine, C.ink, .6), 1.6);
  })), -90, -108, 180, 200);
  const turn = allowed / 20 * 2 * Math.PI, top = -Math.PI / 2;
  const slice = (a: number, b: number, ink: string) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 60, top + a, top + b);
    c.closePath();
    c.fillStyle = ink;
    c.fill();
  };
  slice(0, turn, mix(C.membrane, C.paper, .45));
  slice(0, turn * spent, mix(C.membrane, C.paper, .78));
  for (let i = 0; i < 20; i++) {
    c.save();
    c.rotate(i * Math.PI / 10);
    line(c, i % 5 ? "M0 -65V-60" : "M0 -66V-54", C.ink, i % 5 ? 1.2 : 2.4);
    c.restore();
  }
  if (hand > .01) {
    c.save();
    c.globalAlpha *= hand;
    c.rotate(turn * spent);
    line(c, "M0 12V-56", C.ink, 3.4);
    c.restore();
  }
  dot(c, 0, 0, 5, C.ink);
}

// ---- Molecules ----

/** Letters are drawn as marks of four kinds along the strand, one mark for each `BAR` units. */
const BAR = 4;
/** Whole length of the original at the scale of the side-by-side view. */
export const LONG = 864;

/**
 * A stretch of the original RNA, from fraction `a` to `b` of its length, laid
 * from `x` at its true relative length. The same letters always carry the same marks.
 */
export function strip(c: Pen, x: number, y: number, a: number, b: number, t: number, ink: string, o: { h?: number; amp?: number; scale?: number } = {}) {
  const h = (o.h ?? 28) / 2, amp = o.amp ?? 3, scale = o.scale ?? 1, w = (b - a) * LONG * scale;
  if (w < .5) return;
  const up = (u: number) => y + amp * Math.sin(u / 47 + t * 1.6) + amp * .5 * Math.sin(u / 21 - t * 1.1);
  const band = new Path2D(), edges = new Path2D(), marks = new Path2D();
  const n = Math.max(1, Math.ceil(w / 6));
  for (let i = 0; i <= n; i++) band.lineTo(x + w * i / n, up(x + w * i / n) - h);
  for (let i = n; i >= 0; i--) band.lineTo(x + w * i / n, up(x + w * i / n) + h);
  band.closePath();
  edges.addPath(band);
  const first = Math.ceil(a * LONG / BAR), last = b * LONG / BAR;
  for (let i = first; i < last; i++) {
    const u = x + (i * BAR - a * LONG + 1.6) * scale;
    if (u > x + w - 1) break;
    const kind = Math.floor(chance(i, 3) * 4), v = up(u);
    marks.moveTo(u, v + h - 3);
    marks.lineTo(u, v + h - 3 - (h * 2 - 6) * [.4, .62, .82, 1][kind]);
  }
  fill(c, band, mix(ink, C.paper, .34));
  line(c, marks, mix(ink, C.ink, .5), 1.7 * scale);
  line(c, edges, mix(ink, C.ink, .62), 2);
}

/** A long strand folded to a box, at the same scale as a short one `unit` long. Centred on the origin. */
export function folded(c: Pen, unit: number, ink: string, times = 1 / .17, rows = 5) {
  const w = unit * 1.36, h = unit * .74;
  c.drawImage(cached(`folded-${ink}-${times.toFixed(1)}-${rows}`, () => plate(150, 90, c => {
    c.translate(75, 45);
    // Five passes and the turns between them add up to `times` lengths of 100.
    const gap = 72 / 5, turn = Math.PI * gap / 2, run = Math.min(118, (times * 100 - (rows - 1) * turn) / rows);
    const top = -gap * (rows - 1) / 2;
    let d = `M${-run / 2} ${top}`;
    for (let i = 0; i < rows; i++) {
      const s = i % 2 ? -1 : 1;
      d += `H${s * run / 2}`;
      if (i < rows - 1) d += `a${gap / 2} ${gap / 2} 0 0 ${i % 2 ? 0 : 1} 0 ${gap}`;
    }
    line(c, d, wash(C.paper, .8), 17);
    rope(c, d, ink, 9);
  })), -w * 75 / 136, -h * 45 / 74, w * 150 / 136, h * 90 / 74);
}

/** A strand of the winner's length, `unit` long and centred on the origin. */
export function short(c: Pen, unit: number, ink = SPEEDS[3]) {
  const k = unit / 100;
  c.drawImage(cached(`short-${ink}`, () => plate(130, 30, c => {
    c.translate(65, 15);
    rope(c, "M-50 0C-32 -9 -18 9 0 0S32 -9 50 0", ink, 9);
  })), -65 * k, -15 * k, 130 * k, 30 * k);
}

function rope(c: Pen, d: string, ink: string, width: number) {
  const path = new Path2D(d);
  line(c, path, mix(ink, C.ink, .62), width + 2.6);
  line(c, path, mix(ink, C.paper, .34), width);
  c.save();
  c.lineCap = "butt";
  c.setLineDash([1.5, 2.6]);
  line(c, path, wash(mix(ink, C.ink, .5), .85), width - 4);
  c.restore();
}

/** The enzyme that copies RNA: a round clamp that closes on the strand. Paint the strand between its two halves. */
export function copier(c: Pen, half: "back" | "front", x: number, y: number, k: number) {
  c.drawImage(cached(`copier-${half}`, () => plate(130, 130, c => {
    c.translate(65, 65);
    const jaw = new Path2D(half === "back"
      ? "M-47 16C-52 40 -27 60 2 59C32 59 53 40 48 16C40 9 26 13 12 11C-6 8 -36 10 -47 16Z"
      : "M-52 -9C-60 -38 -30 -60 0 -59C34 -60 60 -36 52 -9C44 -1 32 -12 15 -11C-4 -10 -14 -2 -30 -6C-40 -9 -46 -2 -52 -9Z");
    fill(c, jaw, mix(C.machine, C.paper, half === "back" ? .3 : .42));
    c.save();
    c.clip(jaw);
    bloom(c, 26, half === "back" ? 44 : -14, 46, 26, C.machine, .6, 5);
    bloom(c, -22, -38, 26, 16, C.paper, .5, 8);
    c.restore();
    grain(c, jaw, .5);
    const cuts = new Path2D();
    for (let i = 0; i < 9; i++) cuts.addPath(new Path2D(half === "back" ? `M${18 + 3.4 * i} ${54 - i * 1.5}q${7 - i * .2} -12 5 -24` : `M${20 + 3.6 * i} ${-55 + i * 3.4}q${8} 14 4 ${30 - i}`));
    hatch(c, jaw, cuts, wash(mix(C.machine, C.ink, .7), .55));
    line(c, jaw, mix(C.machine, C.ink, .68), 2.6);
  })), x - 65 * k, y - 65 * k, 130 * k, 130 * k);
}

/** A strand rolled up small, as it looks from across the room. */
export function ball(c: Pen, x: number, y: number, r: number, ink: string) {
  c.drawImage(cached(`ball-${ink}`, () => plate(40, 40, c => {
    c.translate(20, 20);
    const body = new Path2D();
    body.arc(0, 0, 17, 0, 7);
    fill(c, body, mix(ink, C.paper, .18));
    c.save();
    c.clip(body);
    line(c, "M-18 -6C-6 -16 10 -12 17 -3M-17 3C-4 -9 9 -4 16 6M-13 11C-6 -2 8 4 10 15M-9 -16C-13 -2 -8 10 0 18M6 -17C-2 -6 0 8 8 17", mix(ink, C.ink, .45), 1.7);
    c.restore();
    line(c, body, mix(ink, C.ink, .58), 2.2);
  })), x - r * 1.17, y - r * 1.17, r * 2.35, r * 2.35);
}

/** A virus shell of flat plates. `open` shows the strand folded inside. Radius 50. */
export function virus(c: Pen, r: number, open = false) {
  c.drawImage(cached(`virus-${open}`, () => plate(120, 120, c => {
    c.translate(60, 60);
    const at = (i: number, r: number) => [Math.sin(i * Math.PI / 3) * r, -Math.cos(i * Math.PI / 3) * r];
    const shell = new Path2D(), folds = new Path2D();
    for (let i = 0; i < 6; i++) shell.lineTo(...at(i, 50) as [number, number]);
    shell.closePath();
    for (let i = 0; i < 3; i++) {
      const [ax, ay] = at(i * 2, 28), [bx, by] = at(i * 2 + 2, 28);
      folds.moveTo(ax, ay);
      folds.lineTo(bx, by);
      for (const j of [-1, 0, 1]) {
        folds.moveTo(ax, ay);
        folds.lineTo(...at(i * 2 + j, 50) as [number, number]);
      }
    }
    fill(c, shell, mix(C.machine, C.paper, .5));
    c.save();
    c.clip(shell);
    bloom(c, 18, 22, 40, 36, C.machine, .6, 4);
    bloom(c, -20, -24, 24, 20, C.paper, .5, 8);
    c.restore();
    grain(c, shell, .5);
    if (open) {
      const window = new Path2D();
      window.arc(0, 0, 30, 0, 7);
      fill(c, window, mix(C.water, C.paper, .3));
      c.save();
      c.clip(window);
      folded(c, 40, SPEEDS[0]);
      c.restore();
      line(c, window, mix(C.machine, C.ink, .55), 1.4);
    } else line(c, folds, mix(C.machine, C.ink, .55), 1.6);
    line(c, shell, mix(C.machine, C.ink, .65), 2.6);
    for (let i = 0; i < 6; i++) dot(c, ...at(i, 50) as [number, number], 4, mix(C.machine, C.ink, .35));
  })), -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
}

/** A rod-shaped bacterium, 260 × 110, centred on the origin, with the hairs a virus holds on to. */
export function bacterium(c: Pen, w = 260) {
  const k = w / 260;
  c.drawImage(cached("bacterium", () => plate(320, 170, c => {
    c.translate(160, 85);
    const ink = mix(C.ok, C.energy, .3);
    for (let i = 0; i < 18; i++) {
      const x = -110 + 13 * i, s = i % 2 ? 1 : -1;
      line(c, `M${x} ${s * 48}q${6 * s} ${s * 12} ${-2 + 7 * chance(i, 1)} ${s * (22 + 10 * chance(i, 2))}`, wash(mix(ink, C.ink, .4), .7), 1.4);
    }
    const body = new Path2D("M-75 -52H75A52 52 0 0 1 75 52H-75A52 52 0 0 1 -75 -52Z");
    fill(c, body, mix(ink, C.paper, .62));
    c.save();
    c.clip(body);
    bloom(c, 60, 30, 90, 40, ink, .4, 3);
    bloom(c, -60, -10, 70, 50, ink, .22, 9);
    const rand = brushRandom(77);
    for (let i = 0; i < 90; i++) dot(c, 250 * rand() - 125, 100 * rand() - 50, 1 + rand(), wash(mix(ink, C.ink, .5), .35));
    line(c, "M-60 4C-40 -26 -24 22 -2 -6S34 18 56 -8 74 14 60 20 -40 28 -60 4", wash(C.ink, .35), 1.8);
    c.restore();
    grain(c, body, .5);
    line(c, body, mix(ink, C.ink, .6), 2.8);
    line(c, "M-75 -45H75A45 45 0 0 1 75 45H-75A45 45 0 0 1 -75 -45Z", wash(mix(ink, C.ink, .4), .6), 1.2);
  })), -160 * k, -85 * k, 320 * k, 170 * k);
}

/** A loose letter, one of the raw materials. */
export function letter(c: Pen, x: number, y: number, k: number, kind: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.drawImage(cached(`letter-${kind}`, () => plate(30, 34, c => {
    const tile = new Path2D();
    tile.roundRect(4, 4, 22, 26, 6);
    fill(c, tile, mix(SPEEDS[0], C.paper, .72));
    line(c, tile, mix(SPEEDS[0], C.ink, .6), 1.8);
    say(c, "AUGC"[kind], 15, 17.5, { size: 16, weight: 700, halo: false });
  })), -15 * k, -17 * k, 30 * k, 34 * k);
  c.restore();
}

export function crown(c: Pen, k: number) {
  c.save();
  c.scale(k, k);
  const d = new Path2D("M-26 12L-32 -18L-14 -4L0 -26L14 -4L32 -18L26 12Z");
  fill(c, d, C.energy);
  line(c, d, mix(C.energy, C.ink, .65), 2.4);
  line(c, "M-25 6H25", mix(C.energy, C.ink, .5), 1.4);
  for (const [x, y] of [[-32, -18], [0, -26], [32, -18]]) {
    dot(c, x, y, 4.2, mix(C.energy, C.ink, .65));
    dot(c, x, y, 2.6, C.energy);
  }
  c.restore();
}

// ---- The room ----

/** The far wall of the laboratory, wider than the frame so that it can slide by. */
export function wall() {
  return cached("lab-wall", () => plate(1400, 540, c => {
    c.fillStyle = C.paper;
    c.fillRect(0, 0, 1400, 540);
    const rand = brushRandom(19);
    for (let i = 0; i < 12; i++) bloom(c, 1400 * rand(), 230 * rand(), 220, 90, mix(C.membrane, C.ok, .4), .06, 20 + i);
    const soft = wash(mix(C.ink, C.paper, .3), .55);
    // Two shelves of bottles, pale with distance.
    for (const y of [62, 168]) {
      const shelf = new Path2D(`M0 ${y}H1400V${y + 9}H0Z`);
      fill(c, shelf, mix(WOOD, C.paper, .6));
      line(c, `M0 ${y}H1400M0 ${y + 9}H1400`, wash(mix(WOOD, C.ink, .5), .5), 1.2);
      for (let x = 20 + 30 * rand(); x < 1380; x += 14 + 46 * rand()) {
        const w = 22 + 20 * rand(), h = Math.min(y - 8, 36 + 38 * rand()), neck = 5 + 3 * rand();
        const flask = rand() > .6;
        const b = new Path2D(flask
          ? `M${x} ${y}L${x + w / 2 - neck} ${y - h * .6}V${y - h}H${x + w / 2 + neck}V${y - h * .6}L${x + w} ${y}Z`
          : `M${x} ${y}V${y - h * .66}Q${x} ${y - h * .8} ${x + w / 2 - neck} ${y - h * .82}V${y - h}H${x + w / 2 + neck}V${y - h * .82}Q${x + w} ${y - h * .8} ${x + w} ${y - h * .66}V${y}Z`);
        const ink = [C.membrane, C.ok, WOOD, C.energy, C.machine][Math.floor(5 * rand())];
        fill(c, b, mix(ink, C.paper, .86));
        c.save();
        c.clip(b);
        c.fillStyle = mix(ink, C.paper, .62);
        c.fillRect(x, y - h * (.2 + .35 * rand()), w, h);
        c.restore();
        line(c, b, soft, 1.2);
        x += w;
      }
    }
    // The bench top.
    const top = new Path2D("M0 214H1400V540H0Z");
    fill(c, top, mix(WOOD, C.paper, .74));
    c.save();
    c.clip(top);
    for (let i = 0; i < 26; i++) bloom(c, 1400 * rand(), 240 + 300 * rand(), 300, 20 + 26 * rand(), WOOD, .08, 40 + i);
    const lines = new Path2D();
    for (let y = 222, d = 5; y < 540; y += d, d *= 1.32) lines.addPath(new Path2D(`M0 ${y}C400 ${y + d * .2} 900 ${y - d * .2} 1400 ${y}`));
    line(c, lines, wash(mix(WOOD, C.ink, .3), .22), 1.1);
    c.restore();
    grain(c, top, .16);
    line(c, "M0 214H1400", mix(WOOD, C.ink, .45), 1.8);
  }));
}

/** A wooden bar between two points of the rack, `h1` and `h2` thick at its ends. */
export function bar(c: Pen, x1: number, y1: number, h1: number, x2: number, y2: number, h2: number) {
  const d = new Path2D(`M${x1} ${y1}L${x2} ${y2}V${y2 + h2}L${x1} ${y1 + h1}Z`);
  fill(c, d, mix(WOOD, C.paper, .2));
  line(c, `M${x1} ${y1 + h1 * .55}L${x2} ${y2 + h2 * .55}`, wash(mix(WOOD, C.ink, .5), .3), 1.2);
  line(c, d, mix(WOOD, C.ink, .55), 2);
}

/** The year's laboratory notebook, open on the bench. */
export function notebook(c: Pen) {
  c.drawImage(cached("notebook", () => plate(420, 200, c => {
    c.translate(210, 100);
    const cover = new Path2D("M-150 -72L142 -66L196 80L-198 74Z");
    fill(c, cover, mix(C.machine, C.ink, .25));
    line(c, cover, C.ink, 2.2);
    for (const [d, s] of [["M-4 -66C-40 -76 -100 -74 -144 -70L-188 64C-130 58 -50 56 -4 72Z", 1], ["M-4 -66C36 -76 96 -72 136 -66L186 70C130 60 40 58 -4 72Z", 2]] as const) {
      const leaf = new Path2D(d);
      fill(c, leaf, C.paper);
      c.save();
      c.clip(leaf);
      bloom(c, s === 1 ? -20 : 14, 10, 30, 90, WOOD, .2, 3);
      for (let y = -48; y < 66; y += 13) line(c, `M-200 ${y}H200`, wash(C.membrane, .3), 1);
      c.restore();
      line(c, leaf, C.inkSoft, 1.8);
    }
    // A row of tubes, sketched, with arrows between them.
    for (let i = 0; i < 5; i++) line(c, `M${22 + 26 * i} 0v26a5 5 0 0 0 10 0v-26M${36 + 26 * i} 14h7`, C.ink, 1.8);
    c.save();
    c.transform(1, 0, -.18, 1, 0, 0);
    say(c, "1967", -92, -18, { size: 46, weight: 600, serif: true, halo: false });
    c.restore();
    line(c, "M-150 22q14 -7 28 0t28 0 28 0 22 0M-156 40q14 -7 28 0t28 0 28 0", C.inkSoft, 1.6);
  })), -210, -100, 420, 200);
}

/** A paper tag with a tube's number. */
export function tag(c: Pen, n: number, x: number, y: number, k: number) {
  if (k < .12) return;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const d = new Path2D();
  d.roundRect(-33, -20, 66, 40, 5);
  fill(c, d, C.paper);
  line(c, d, C.inkSoft, 2);
  say(c, String(n), 0, 2, { size: 31, weight: 700, halo: false });
  c.restore();
}

export const minutes = (round: number) => round < 14 ? 20 : round < 30 ? 15 : round < 39 ? 10 : round < 53 ? 7 : 5;
