// The blue cloth and gold helix from the opening, now small enough to carry
// three copies. Each has the same block of leaves on either side of the hinge.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";
import { machine, polymerase, roadblock } from "../molecules";

const cloth = mix(C.ink, C.reporterA, .48), gold = mix(C.energy, C.paper, .44);
const edge = mix(C.ink, C.energy, .34);

const cover = () => cached("recap-cover", () => plate(120, 146, c => {
  const shape = new Path2D("M2 11Q39 -1 116 5V136Q47 130 2 144Z");
  fill(c, shape, cloth);
  c.save();
  c.clip(shape);
  bloom(c, 81, 4, 100, 82, C.reporterA, .53, 31);
  bloom(c, 35, 120, 86, 52, C.ink, .51, 76);
  grain(c, shape, .55);
  c.restore();
  line(c, shape, C.ink, 2);
  line(c, "M10 10V139", C.ink, 1.5);
  line(c, "M17 19Q57 10 107 14V125Q48 123 17 131Z", gold, 1.7);
  c.translate(62, 70);
  c.rotate(.31);
  for (let i = -9; i <= 9; i++) {
    const x = 17 * Math.cos(i * Math.PI / 8);
    line(c, `M${-x} ${5 * i}h${2 * x}`, gold, 1.5);
  }
  for (const s of [-1, 1]) {
    const p = new Path2D();
    for (let y = -47; y <= 47; y++) p.lineTo(s * 17 * Math.cos(y * Math.PI / 40), y);
    line(c, p, gold, 3.4);
  }
}));

const leaf = () => cached("recap-leaf", () => plate(120, 146, c => {
  c.drawImage(cover(), 0, 0, 120, 146);
  const block = "M2 9Q44 -2 111 4V132Q54 126 2 141Z";
  fill(c, block, gold);
  for (let j = 0; j < 4; j++) line(c, `M2 ${130 + j * 3}Q44 ${112 + j * 4} 111 ${122 + j * 3}`, edge, .62);
  const page = new Path2D("M2 9Q44 -2 111 4V122Q46 115 2 132Z");
  fill(c, page, C.paper);
  line(c, page, edge, .85);
  c.clip(page);
  bloom(c, 8, 93, 76, 91, C.energy, .13, 41);
  bloom(c, -9, 83, 19, 132, C.ink, .32, 17);
  grain(c, page, .25);
}));

// The pictures on the right are details of the same iris, gut coil and fin
// visible through the animal below. The blue line on the left changes place.
type Part = "eye" | "gut" | "tail";
function miniature(c: Pen, part: Part) {
  c.save();
  c.translate(56, 63);
  if (part === "eye") {
    dot(c, 0, 0, 34, C.ink);
    dot(c, 0, 0, 30, C.energy);
    for (let i = 0; i < 54; i++) {
      c.rotate(Math.PI / 27);
      line(c, `M0 18V${24 + 5 * Math.sin(i * 17)}`, edge, 1.2);
    }
    dot(c, -2, -1, 21, C.ink);
  } else if (part === "gut") {
    const coil = "M-42 -41Q-23 -29 -4 -33C48 -43 54 33 3 34C-45 35 -43 -21 -3 -21C36 -21 32 23 1 22C-27 20 -26 -9 -2 -9Q15 -9 10 5Q6 13 -6 8";
    line(c, coil, edge, 11);
    line(c, coil, mix(C.proton, C.energy, .36), 8.5);
    line(c, coil, gold, 4);
    line(c, coil, wash(edge, .65), 1.5);
  } else {
    c.rotate(-.4);
    const fin = "M-44 -22C-9 -15 20 -32 48 6C11 -12 -10 34 -44 19Z";
    fill(c, fin, mix(gold, C.paper, .22));
    line(c, fin, edge, 1.5);
    const spine = new Path2D("M-44 -13C-13 -5 12 -24 44 4C11 -16 -14 19 -44 10Z");
    fill(c, spine, mix(C.ok, C.energy, .39));
    line(c, spine, C.ink, 1.3);
    c.clip(spine);
    for (let j = 0; j < 12; j++) line(c, `M${7 * j - 39} -15l-4 13 4 14`, C.paper, 1.4);
  }
  c.restore();
}

export function book(c: Pen, part: Part, turn: number) {
  const a = Math.cos(turn * Math.PI);
  c.save();
  c.translate(-57 * (1 + Math.min(a, 0)), -72);
  if (turn > 0) {
    c.drawImage(leaf(), -2, 0, 120, 146);
    miniature(c, part);
  }
  c.scale(Math.abs(a), 1);
  if (a > 0) c.drawImage(cover(), -2, 0, 120, 146);
  else {
    c.scale(-1, 1);
    c.drawImage(leaf(), -2, 0, 120, 146);
    const mark = { eye: 1, gut: 4, tail: 7 }[part];
    for (let i = 0; i < 9; i++) {
      line(c, `M15 ${29 + 10 * i}q32 -8 ${i === 8 ? 50 : 78} -4`, i === mark ? C.membrane : C.dead, i === mark ? 7 : 2.2);
    }
  }
  c.restore();
}

// Each short DNA track shows the contact that matters. The first enzyme
// stops short, the second holds on and begins a copy beside the blue helper.
export function switches(c: Pen, t: number, starts: number[]) {
  const [block, help, tilt, luck] = starts;
  const seq = "ATGCTTAGGACGAGTACAAGTCGTGCCATCGAGCATCAT";
  faded(c, ease(t, block, .4), () => {
    const k = ease(t, block, .54);
    const progress = .23 + .12 * k;
    polymerase(c, 46 + 210 * progress, 132, 84, { seq, t, bound: 0, copied: progress });
    roadblock(c, 199, 126 - 33 * (1 - k), 84, { t });
  });
  faded(c, ease(t, help, .4), () => {
    const k = ease(t, help, .45);
    const progress = .466 + .18 * ease(t, help + .57, .86);
    polymerase(c, 294 + 210 * progress, 132, 84, { seq, copied: progress, t, bound: k });
    roadblock(c, 324, 126 - 34 * (1 - k), 76, { t, ink: C.membrane });
  });
  faded(c, ease(t, tilt, .4), () => {
    c.translate(632, 124);
    const foot = "M0 0L-19 36H19Z";
    fill(c, foot, gold);
    line(c, foot, edge, 2);
    c.rotate(lerp(-.25, .25, ease(t, tilt, .93)));
    line(c, "M-87 0H87", C.ink, 7);
    line(c, "M-87 0H87", gold, 3.4);
    machine(c, -58, -22, 53, { shape: "double", ink: C.membrane });
    const tip = ease(t, tilt, .52);
    machine(c, 69, -21, 46, { shape: "round", ink: C.proton });
    machine(c, 23, -46 + 26 * tip, 42, { shape: "round", ink: C.proton, alpha: tip });
    dot(c, 0, 0, 5, C.ink);
  });
  faded(c, ease(t, luck, .41), () => {
    const k = ease(t, luck, .84);
    c.translate(827, 111 - 23 * Math.sin(Math.PI * k));
    c.rotate(.37 - k * .5);
    die(c, k);
  });
}

// Turn the die in the air. Opposite faces sum to seven.
function die(c: Pen, k: number) {
  const theta = lerp(-2.4, .45, k), tilt = .38, r = 39;
  const s = Math.sin(tilt), h = Math.cos(tilt);
  const face = (a: number, n: number) => {
    const x = Math.cos(a), z = Math.sin(a);
    if (x <= 0) return;
    c.save();
    c.transform(x, -s * z, 0, h, r * z, r * s * x);
    pips(c, n, r, mix(C.paper, C.energy, .32 * (1 - x)));
    c.restore();
  };
  [5, 3, 2, 4].forEach((n, i) => face(theta + i * Math.PI / 2, n));
  c.save();
  c.transform(Math.cos(theta), -s * Math.sin(theta), Math.sin(theta), s * Math.cos(theta), 0, -h * r);
  pips(c, 1, r, C.paper);
  c.restore();
}

function pips(c: Pen, n: number, r: number, shade: string) {
  const tile = new Path2D();
  tile.roundRect(-r, -r, r * 2, r * 2, 5);
  fill(c, tile, shade);
  line(c, tile, C.ink, 2.3);
  const d = r * .52;
  for (let i = 0; i < n; i++) {
    const x = n % 2 && i === n - 1 ? 0 : i % 2 ? -d : d;
    dot(c, x, i < 2 ? x : -x, 6.6, C.ink);
  }
}
