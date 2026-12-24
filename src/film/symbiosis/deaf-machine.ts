// One view of protein synthesis, then a magnification of the drug-binding
// pocket in the small subunit. The same two teeth fit the same two recesses.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import { blue, oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { chain, dnaThread, letter, ribosome } from "../molecules";
import { ribbon, type Point } from "../molecules-art";

const red = mix(C.selfish, C.proton, .28), rim = mix(C.selfish, C.ink, .54);
const slate = mix(C.machine, C.ink, .47);

function medicine(c: Pen, x: number, y: number, scale: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.drawImage(cached("medicine", () => plate(146, 172, p => {
    p.scale(2.6, 2.6); p.translate(28, 15);
    const d = new Path2D("M-16 11V-3Q-16-9-11-9H-6V1H4V-11H10Q16-11 16-5V11L25 16L24 31L10 38L1 34L-11 42L-25 35L-26 20Z");
    fill(p, d, red);
    p.save(); p.clip(d);
    bloom(p, -14, 2, 19, 27, C.paper, .49, 32);
    bloom(p, 17, 41, 28, 24, rim, .58, 43);
    grain(p, d, .56);
    line(p, "M-16 11L-3 17L1 34M-3 17L8 8L16 11M8 8V1", rim, .94);
    line(p, "M-16 16L-7 20L-5 30M5 31L10 34L20 28M-20 32L-12 36", wash(C.paper, .63), .93);
    p.restore();
    line(p, d, rim, 1.6);
  })), -28, -15, 56, 66);
  c.restore();
}

export function ampoule(c: Pen, x: number, y: number, size: number, t: number) {
  c.save(); c.translate(x, y); c.rotate(.022 + .012 * Math.sin(1.7 * t)); c.scale(size, size);
  c.drawImage(cached("ampoule", () => plate(152, 398, p => {
    p.translate(76, 193);
    const d = new Path2D("M-53 163V-3C-53-35-15-44-15-72L-22-150Q-23-180 0-180Q23-180 22-150L15-72C15-44 53-35 53-3V163Q53 182 0 182T-53 163Z");
    fill(p, d, mix(C.water, C.paper, .3));
    p.save(); p.clip(d);
    bloom(p, 48, 67, 38, 136, C.membrane, .37, 31);
    bloom(p, -21, -132, 39, 161, C.machine, .37, 42);
    const liquid = new Path2D("M-47 160V21Q0 8 47 21V160Q43 174 0 174T-47 160Z");
    fill(p, liquid, mix(C.paper, red, .43));
    p.save(); p.clip(liquid);
    bloom(p, 20, 136, 72, 87, red, .83, 27);
    bloom(p, -41, 35, 38, 107, C.energy, .4, 38);
    for (let j = 0; j < 13; j++) line(p, `M${3 * j} 178q28-33 28-67`, wash(rim, .55), .83);
    p.restore();
    line(p, liquid, rim, 1.5);
    fill(p, oval(0, 21, 47, 7), mix(red, C.paper, .76));
    line(p, oval(0, 21, 47, 7), rim, 1.3);
    line(p, "M-22-86Q0-80 22-86", red, 8);
    line(p, "M-23-101Q0-95 23-101", blue, 5);
    line(p, "M-9-157L-6-108M-34-15Q-21-40-10-43M-35 7V140", wash(C.card, .76), 8);
    line(p, d, wash(C.membrane, .25), 12);
    grain(p, d, .52);
    p.restore(); line(p, d, slate, 2.7);
    line(p, "M-53 160Q0 174 53 160M-13-74Q0-70 13-74", slate, 1.7);
  })), -76, -193, 152, 398);
  c.restore();
}

export function dose(c: Pen, t: number, move: number, show: number) {
  const x = lerp(480, 323, move);
  ampoule(c, x, 261, 1.14, t);
  const link = `M${x + 51} 351L521 159M${x + 44} 391L543 385`;
  faded(c, ease(move, .55, .45), () => {
    line(c, link, slate, 1.6);
    const crop = oval(626, 262, 148);
    fill(c, crop, mix(red, C.paper, .92));
    line(c, crop, rim, 2);
    medicine(c, 626 + Math.sin(t * 2.1) * 3, 198 + Math.cos(t * 1.8) * 5, 3.83);
    say(c, tr("抗生素", "Antibiotic"), 626, 65, { size: 35, weight: 660, alpha: show });
  });
}

// This segment of the lower jaw is shallow in the unaltered mitochondrial
// machine. The letter changes the contour, independently of the mRNA above it.
function pocket(c: Pen, fit: number) {
  const y = lerp(5, -12, fit), end = lerp(5, -14, fit);
  const d = new Path2D(`M-59 6Q-65-27-43-29C-22-35 5-25 31-32C65-41 72-2 52 12Q34 26 18 14V${end + 7}Q18 ${end} 10 ${end}H2V${3 + 3 * (1 - fit)}H-4V${y}H-12Q-18 ${y}-18 ${y + 6}V14Q-45 27-59 6Z`);
  fill(c, d, mix(C.machine, C.membrane, .13));
  c.save(); c.clip(d);
  bloom(c, -36, -22, 54, 25, C.paper, .57, 18);
  bloom(c, 14, 11, 39, 32, C.ink, .42, 19);
  line(c, d, wash(C.ink, .31), 6);
  line(c, d, wash(C.water, .36), 2.8);
  line(c, "M-29-31C-32-18-48-22-47-6Q-46 5-30 3M-54-25Q-41-10-31-14T-21-27M31-29C20-16 45-24 46-13Q48-3 27 3", wash(slate, .76), 1.15);
  for (let i = 0; i < 7; i++) line(c, `M${24 + i * 4} 23q10-10 11-20`, slate, .56);
  const site = `M-29 13Q-22 5-24 ${y}Q-23 ${y - 5} -16 ${y - 5}L14 ${end - 5}Q24 ${end - 6} 24 ${end + 4}T29 14`;
  line(c, site, slate, 4.2);
  line(c, site, mix(C.energy, C.paper, .46), 2.5);
  grain(c, d, .62); c.restore();
  line(c, d, slate, 1.3);
}

function jam(c: Pen, x: number, y: number, scale: number, fit: number, arrival: number, close = 0) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  pocket(c, fit);
  if (arrival > 0) {
    const off = 1 - arrival;
    // Keep both teeth aligned with their slots all the way up to the stop.
    faded(c, clamp(4 * arrival), () => medicine(c, 0, 3 + off * 42, 1 - .44 * off * close));
    const squeeze = Math.sin(Math.PI * clamp((arrival - .65) / .35));
    faded(c, squeeze, () => line(c, "M-33 28l-13 7M-29 40l-7 9M32 28l13 5M27 39l9 11", rim, 2.7));
  }
  c.restore();
}

function machine(c: Pen, x: number, y: number, size: number, t: number, run: number) {
  // One bead emerges at a time from the end of the same tunnel as in episode 4.
  const n = Math.floor(run), step = run - n;
  ribosome(c, x, y, size, {
    t, seq: "",
    inside: (p, { tunnel }) => {
      // At this scale show the moving stock of the message, below the
      // scale of print. The only legible letter belongs to the DNA loop.
      const strip = new Path2D();
      strip.moveTo(x - .72 * size, y + .019 * size);
      strip.bezierCurveTo(x - .32 * size, y - .038 * size, x + .29 * size, y + .042 * size, x + .72 * size, y - .016 * size);
      p.save();
      p.lineDashOffset = run * size * .204;
      ribbon(p, strip, size * .093, true);
      p.restore();
      const path: Point[] = [tunnel(.65), tunnel(.86)];
      const [ex, ey] = tunnel(1);
      for (let i = 0; i <= n + 2; i++) {
        const u = (i + step) * .099;
        path.push([ex - size * (u - .095 * Math.sin(u * 6)), ey - size * (.02 + .15 * Math.sin(u * 4.5))]);
      }
      chain(p, path, size * .053, { seq: "YGKTTQFGLAP".slice(6 - n), t });
    },
  });
}

export function magnify(c: Pen) {
  const rays = "M337 223L515 184M349 249L531 364";
  line(c, rays, C.paper, 5); line(c, rays, slate, 1.7);
  dot(c, 340, 234, 22, C.paper);
  ribosome(c, 340, 242, 33, { seq: "" });
}

export function bacterialTarget(c: Pen, t: number, run: number, arrival: number, label: number) {
  const x = 620, y = 324, size = 254;
  bacterium(c, 224, 262, 350, { t, bend: .18, angle: -.25 });
  magnify(c);
  say(c, tr("细菌", "Bacterium"), 226, 401, { size: 30, weight: 640 });
  machine(c, x, y, size, t, run);
  jam(c, x + 38, y + 48, 1.52, 1, arrival);
  say(c, tr("抗生素", "Antibiotic"), 798, 431, { size: 27, weight: 630, alpha: ease(arrival, .55, .45), color: rim });
  faded(c, label, () => {
    line(c, "M704 66H615L568 96", slate, 1.6);
    say(c, tr("蛋白质", "Protein"), 770, 66, { size: 27, weight: 630 });
  });
}

/** The first large view is identical to that of the bacterial target.
 * As the two come together each machine stays under its parent. */
export function specimen(c: Pen, t: number, pair: number, close: number, fit: number, arrival: number, run: number, microbe: boolean, context: number) {
  const x = microbe ? 713 : 247;
  const u = lerp(620, lerp(x - 19, x + 24, close), pair);
  const v = lerp(324, lerp(352, 214, close), pair) + 42 * Math.sin(pair * Math.PI), s = lerp(254, lerp(209, 103, close), pair);
  const ax = u + s * .15, ay = v + s * .19;
  const px = lerp(ax, x + 12, close), py = lerp(ay, 349, close);
  faded(c, context, () => {
    if (microbe) {
      bacterium(c, x - 106, 66, 152, { t, angle: -.12 });
      say(c, tr("细菌", "Bacterium"), x - 8, 66, { align: "left", size: 26, weight: 620 });
    }
    machine(c, u, v, s, t, run);
    faded(c, ease(close, .56, .43), () => {
      line(c, `M${ax - 22} ${ay}L${px - 103} ${py - 66}M${ax + 22} ${ay}L${px + 103} ${py - 66}`, slate, 1.3);
    });
  });
  jam(c, px, py, lerp(.0059 * s, 2.63, close), fit, arrival, close);
}

/** A separate letter on the DNA ring, out of the way of the strip being translated. */
export function mutation(c: Pen, t: number, flip: number, highlight: number, point: number) {
  const loop = oval(99, 207, 50, 55, .26);
  dnaThread(c, loop, 7, { t });
  say(c, "DNA", 100, 130, { size: 25, weight: 660 });
  c.save(); c.translate(99, 204);
  c.scale(Math.max(.02, Math.abs(Math.cos(Math.PI * flip))), 1);
  letter(c, 0, 0, 61, { base: flip < .5 ? "A" : "G", highlight });
  c.restore();
  faded(c, point, () => ring(c, 259, 349, 69, 56, point, C.proton));
}
