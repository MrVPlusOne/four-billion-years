// The two brass wheels and punched strip of the lecture's tape machine.
// The blue mark in the middle of the strip specifies the hub of the large wheel.
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, during, faded, lerp, mix, wash } from "../kit";

export const blue = mix(C.membrane, C.ink, .18);
const enamel = mix(C.machine, C.membrane, .59), steel = mix(C.machine, C.ink, .51);
const brass = mix(C.energy, C.ink, .31), cream = mix(C.energy, C.paper, .53);
const { sin, cos, PI } = Math;

function piece(c: Pen, d: string, hue: string, stroke = C.ink, width = 2) {
  const p = new Path2D(d);
  fill(c, p, hue);
  line(c, p, stroke, width);
  return p;
}

function pin(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 1.4, C.ink);
  dot(c, x, y, r, C.line);
  line(c, `M${x - .62 * r} ${y + .34 * r}l${1.24 * r} ${-.68 * r}`, steel, 1.5);
}

function casting(c: Pen, d: string, x: number, y: number, w: number, h: number) {
  const shape = new Path2D(d);
  fill(c, shape, mix(enamel, C.paper, .73));
  c.save();
  c.clip(shape);
  bloom(c, x + .24 * w, y + .09 * h, .94 * w, h, enamel, .39, 288);
  bloom(c, x + .76 * w, y + .42 * h, .46 * w, h, C.membrane, .38, 31);
  bloom(c, x + .3 * w, y + .87 * h, 1.22 * w, .4 * h, steel, .51, 167);
  grain(c, shape, .78);
  c.restore();
  const cuts = new Path2D();
  for (let u = x - 5; u <= x + w; u += 4) {
    cuts.moveTo(u, y + h);
    cuts.lineTo(u + 10, y + h - 11 - 3 * sin(u * .13));
  }
  hatch(c, shape, cuts, wash(C.ink, .7));
  line(c, shape, C.ink, 2.3);
}

function casework(c: Pen) {
  casting(c, "M-149 93L-143 65V-61Q-142-93-106-100L-86-104H94Q136-103 141-65L146 71L151 93Z", -149, -104, 300, 197);
  line(c, "M-136 55V-54Q-137-88-103-92L-79-96H85Q114-95 125-80", wash(C.paper, .75), 2);
  const pit = piece(c, "M-66-82C-27-89-8-64 25-64L68-63C108-63 131-33 131 0C132 44 104 64 73 64H30C-11 64-13 84-54 83C-164 81-161-72-66-82Z", steel);
  c.save(); c.clip(pit);
  bloom(c, -44, -41, 194, 92, C.ink, .61, 16);
  bloom(c, 10, 44, 154, 69, enamel, .42, 43);
  grain(c, pit, .58);
  line(c, pit, wash(C.paper, .34), 7);
  c.restore();
  line(c, pit, C.ink, 2.2);
  for (let i = 0; i < 7; i++) line(c, `M${4 + i * 10} -75l6 -13`, steel, 4);
  for (const x of [-122, 121]) for (const y of [-69, 71]) {
    dot(c, x, y, 8, wash(C.ink, .23));
    pin(c, x, y, 4.5);
  }
  // Short dry cuts follow the return on the bent metal.
  for (let i = 0; i < 15; i++) {
    const y = i * 5 - 34;
    line(c, `M137 ${y}l${-5 - .004 * y * y} 5`, wash(C.ink, .64), .85);
    line(c, `M-140 ${y}l4 -5`, wash(C.paper, .63), .8);
  }
}

function gear(c: Pen, large: boolean) {
  // Pitch radius 3 per tooth. Keep the pinion half a tooth out of phase.
  const radius = large ? 72 : 48, step = 6 * PI / radius;
  const teeth = new Path2D();
  for (let i = 0; i < radius / 3; i++) {
    for (const [offset, depth] of [[-.34, -5], [-.19, 4], [.19, 4], [.34, -5]]) {
      const a = step * (i + offset);
      teeth.lineTo((radius + depth) * cos(a), (radius + depth) * sin(a));
    }
  }
  teeth.closePath();
  fill(c, teeth, cream);
  c.save(); c.clip(teeth);
  bloom(c, 18, 38, 76, 58, C.energy, .77, 112);
  bloom(c, -33, -23, 39, 54, C.energy, .55, 33);
  bloom(c, -23, 59, 91, 28, brass, .74, 258);
  grain(c, teeth, .65);
  c.restore();
  line(c, teeth, C.ink, 1.9);
  c.beginPath(); c.arc(0, 0, radius - 8, 0, PI * 2); c.strokeStyle = brass; c.lineWidth = 1.3; c.stroke();
  c.rotate(-step);
  for (let i = 0; i < radius / 3; i++) {
    c.rotate(step);
    for (let j = 0; j < 3; j++) line(c, `M${radius - 3 + 3 * j} 3l-3 -5`, brass, .7);
    if (i % 4) continue;
    const hole = new Path2D(large
      ? "M30 6H54Q60 6 57 15Q52 35 39 44Q35 48 31 42L20 22Q16 17 24 10Q26 6 30 6Z"
      : "M18 5H31Q36 5 34 12Q30 29 11 35Q5 35 5 31V18Q6 6 18 5Z");
    c.globalCompositeOperation = "destination-out";
    fill(c, hole, C.paper);
    c.globalCompositeOperation = "source-over";
    line(c, hole, C.ink, 1.8);
  }
  dot(c, 0, 0, large ? 26 : 12, C.ink);
  dot(c, 0, 0, large ? 24 : 10, C.paper);
  if (!large) pin(c, 0, 0, 6);
}

function wheel(c: Pen, x: number, y: number, large: boolean, angle: number) {
  c.save(); c.translate(x, y); c.rotate(angle);
  const r = large ? 79 : 55;
  c.drawImage(cached(large ? "flywheel" : "pinion", () => plate(2 * r, 2 * r, q => {
    q.translate(r, r);
    gear(q, large);
  })), -r, -r, 2 * r, 2 * r);
  c.restore();
}

function cradle(c: Pen) {
  casting(c, "M-121-105L-110-129H110L121-105Z", -121, -129, 242, 24);
  piece(c, "M-142-123V-134H142V-123Z", cream);
  line(c, "M-132-128H132", brass, 1.7);
  line(c, "M-91-114H91", steel, 5);
  for (const x of [-122, 122]) {
    dot(c, x, -135, 12, C.ink);
    dot(c, x, -135, 10, steel);
    pin(c, x, -135, 4);
  }
}

function base(c: Pen) {
  casting(c, "M-161 116V106L-151 90H151L161 106V116Z", -161, 90, 322, 26);
  piece(c, "M-154 91h308v8h-308Z", cream);
  for (const x of [-142, -104, 104, 142]) pin(c, x, 107, 3.8);
}

function shoe(c: Pen, x: number) {
  c.save();
  c.translate(x, 0);
  piece(c, "M-21 100H21V132H-21Z", brass);
  piece(c, "M-45 145V136Q-45 127-24 124L23 124Q38 127 46 141V145Z", steel);
  line(c, "M-40 140H38", C.dead, 2);
  pin(c, 0, 131, 4);
  c.restore();
}

function piston(c: Pen, angle: number) {
  const x = 69 + 31 * cos(angle), y = 31 * sin(angle);
  const u = x + Math.sqrt(99 ** 2 - y ** 2);
  line(c, `M${x} ${y}L${u} 0`, C.ink, 14);
  line(c, `M${x} ${y}L${u} 0`, C.line, 10);
  pin(c, x, y, 7);
  const tip = 205 + .49 * (u - 168);
  piece(c, `M132-10H${tip}V10H132Z`, cream);
  line(c, `M132 4H${tip}`, brass, 2);
  line(c, `M132-6H${tip}`, wash(C.paper, .72), 1.4);
  c.save(); c.translate(tip, 0);
  piece(c, "M-8-21H6V21H-8Z", enamel);
  pin(c, -1, 0, 4);
  c.restore();
  c.drawImage(cached("sleeve", () => plate(52, 52, q => {
    q.translate(-129, 26);
    casting(q, "M133-21H172L177-12V12L172 21H133Z", 133, -21, 44, 42);
    piece(q, "M139-23H147V23H139Z", cream);
    line(q, "M155-12H171M155-5H171M155 2H171M155 9H171", steel, 2.2);
  })), 129, -26, 52, 52);
}

// Parts feed along the edge of the bench. Each row gives the installed
// position, distance along the queue and height at pickup.
const modules = [
  [0, 0, 0, 258], [-51, 0, 285, 275], [69, 0, 450, 299], [0, -127, 786, 329],
];
const pick = -159;
const glide = (u: number) => .5 - .5 * cos(PI * clamp(u));

function part(c: Pen, i: number, turn: number) {
  if (!i) c.drawImage(cached("case", () => plate(312, 212, q => {
    q.translate(156, 111); casework(q);
  })), -156, -111, 312, 212);
  if (i === 1) {
    wheel(c, 0, 0, true, turn);
    dot(c, 0, 0, 17, blue);
  }
  if (i === 2) {
    const angle = PI / 16 - turn * 1.5;
    wheel(c, 0, 0, false, angle);
    c.translate(-69, 0);
    piston(c, angle);
  }
  if (i === 3) c.drawImage(cached("rack", () => plate(298, 52, q => {
    q.translate(149, 151); cradle(q);
  })), -149, -24, 298, 52);
}

export function press(c: Pen, turn: number, built?: number) {
  for (const x of [-96, 96]) shoe(c, x);
  c.drawImage(cached("plinth", () => plate(330, 32, q => {
    q.translate(165, -87); base(q);
  })), -165, 87, 330, 32);
  const stage = modules.length * (built ?? 1);
  const next = Math.min(modules.length - 1, Math.floor(stage)), phase = stage - next;
  // Lift clear of the following part before swinging across to the seat.
  // The rail is last, so the arm can swing out as soon as it grips it.
  const rail = next === modules.length - 1;
  const lift = glide((phase - .08) / (rail ? .54 : .49));
  const swing = glide((phase - (rail ? .08 : .24)) / .4);
  const feed = glide((phase - .46) / .48);
  const roll = lerp(modules[next][2], modules[next + 1]?.[2] ?? 0, feed);
  for (const [i, [u, v, queue, low]] of modules.entries()) {
    const x = i === next ? lerp(pick, u, swing) : i < next ? u : pick + queue - roll;
    const y = i === next ? lerp(low, v, lift) : i < next ? v : low;
    c.save();
    c.translate(x, y);
    part(c, i, turn);
    c.restore();
    if (i === next && built !== undefined) claw(c, x, y, phase, next);
  }
}

function claw(c: Pen, x: number, y: number, phase: number, next: number) {
  // After the rail, fold back beside the first machine and stay there.
  const last = next === modules.length - 1;
  const back = glide((phase - .68) / (last ? .74 : .32));
  const wristX = lerp(x - 35, last ? -222 : pick - 35, back);
  const wristY = lerp(y, last ? 133 : modules[next + 1][3], back);

  // Pivot on the front bolt of the first plinth. The elbow of two
  // equal rigid links lies on the perpendicular bisector of the reach.
  const baseX = -330, baseY = 107, length = 197;
  const dx = wristX - baseX, dy = wristY - baseY;
  const bend = Math.sqrt(length ** 2 / (dx * dx + dy * dy) - .25);
  const elbowX = baseX + dx / 2 + dy * bend;
  const elbowY = baseY + dy / 2 - dx * bend;
  const bar = `M${baseX} ${baseY}L${elbowX} ${elbowY}L${wristX} ${wristY}`;
  line(c, bar, C.ink, 26); line(c, bar, brass, 20);
  line(c, bar, cream, 6);
  pin(c, baseX, baseY, 13);
  pin(c, elbowX, elbowY, 15);
  const spread = .98 - .34 * during(phase, 0, .69, .08);
  for (const side of [-1, 1]) {
    const jaw = `M${wristX} ${wristY}l${30 * cos(spread)} ${30 * sin(spread) * side}h23`;
    line(c, jaw, C.ink, 12); line(c, jaw, C.line, 7);
  }
  pin(c, wristX, wristY, 12);
}

const edge = "M-144-36H144L139-25L144-12L139 0L144 12L139 25L144 36H-144L-139 24L-144 12L-139 0L-144-12L-139-25Z";
export const track = -170;

export function tape(c: Pen, x: number, y: number, printed = 1) {
  c.save();
  c.translate(x, y);
  fill(c, edge, C.card);
  line(c, edge, blue, 2.6);
  for (let j = -2; j <= 2; j++) {
    const u = 48 * j;
    if (j < 2) line(c, `M${u + 24} -30v60`, C.line, 1.2);
    faded(c, clamp((5 * printed - j - 2.28) * 2.4), () => {
      if (!j) {
        dot(c, u, 0, 17, blue);
        return;
      }
      for (let bit = 0; bit < 3; bit++) dot(c, u, 16 * (bit - 1), 6, ((j + 4) >> bit) & 1 ? C.ink : C.line);
    });
  }
  c.restore();
}

// Both carriages index one pitch at a time. They dwell over the
// centre of each mark while the corresponding part or hole appears.
function column(u: number) {
  const pitch = 5 * u - .5;
  const i = Math.floor(pitch);
  const step = .5 - .5 * cos(PI * clamp((pitch - i - .14) / .72));
  return 48 * clamp(i + step, 0, 4) - 96;
}

/** Read the tape from below. On the second pass a separate punch
 * straddles both strips so each set of holes registers directly above its source. */
export function carriage(c: Pen, read: number, lift: number, copy = 0, punch = 0) {
  faded(c, 1 - punch, () => {
    c.translate(column(read), track);
    piece(c, "M-15 35H15L20 55H-20Z", cream);
    pin(c, 0, 46, 4);
    faded(c, lift, () => {
      line(c, "M-23 38V-39H23V38Z", C.ink, 7);
      line(c, "M-23 38V-39H23V38Z", C.energy, 4);
      piece(c, "M-7 41L0 31L7 41Z", brass, C.ink, 1.2);
    });
  });
  faded(c, punch, () => {
    c.translate(column(copy), track);
    for (const h of [0, -85]) {
      line(c, `M-21 ${h - 33}h42v66h-42Z`, C.ink, 7);
      line(c, `M-21 ${h - 33}h42v66h-42Z`, C.membrane, 4);
    }
    piece(c, "M-12 33H12L17 50H-17Z", enamel);
    pin(c, 0, 42, 4);
    piece(c, "M-13-65H13V-27H-13Z", enamel);
    piece(c, "M-18-54H18V-38H-18Z", C.line);
    pin(c, 0, -46, 5);
  });
}
