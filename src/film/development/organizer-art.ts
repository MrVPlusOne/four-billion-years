// Profile and pigment after MarioM's public-domain photograph, Lissotriton helveticus larva
// (Wikimedia Commons). Earlier, limbless stage and yolk after Clarke in Balfour, fig. 84.
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { egg } from "../../sims/organizer";
import { nucleus } from "../cells";
import { oval } from "../cells-art";
import { C, cached, drawn, ease, faded, lerp, mix, wash } from "../kit";

export const amber = mix(C.energy, C.ink, .4), cream = mix(C.energy, C.paper, .78);
const slate = mix(C.ink, C.machine, .84), umber = mix(C.ink, C.energy, .2);
const back = "M7 92Q1 78 19 68C34 62 32 46 91 39L114 38Q125 51 155 48C228 45 254 56 323 51C386 48 459 12 492 27Q501 31 490 35";
const outline = new Path2D(back + "C436 49 365 83 294 90Q271 95 255 106C204 135 144 129 116 110Q108 102 94 106C48 115 14 107 7 92Z");
const dark = new Path2D("M7 91Q6 78 21 72Q42 61 62 57C114 35 209 47 279 56Q374 63 485 29C393 71 298 73 255 87C210 107 149 83 107 94Q31 111 7 91Z");
const axis = "M81 58C135 49 208 62 273 62Q358 64 439 40";

function flank() {
  return cached("newt flank", () => plate(506, 150, c => {
    const rng = brushRandom(4322);
    fill(c, outline, mix(C.machine, C.water, .55));
    c.save();
    c.clip(outline);
    bloom(c, 187, 119, 109, 28, C.energy, .37, 20);
    fill(c, dark, slate);
    bloom(c, 96, 64, 94, 28, C.ink, .65, 7);
    bloom(c, 207, 54, 110, 20, C.ink, .38, 56);
    bloom(c, 296, 85, 175, 16, umber, .3, 83);
    bloom(c, 120, 22, 138, 30, C.water, .57, 21);
    bloom(c, 393, 63, 120, 28, C.paper, .38, 76);
    line(c, axis, wash(C.ink, .56), 5);
    line(c, axis, wash(C.water, .51), 2.1);
    const cuts = new Path2D();
    for (let i = 0; i < 26; i++) {
      const x = 122 + i * 12, y = 61 - .00066 * (x - 240) ** 2;
      const d = 12 - i * .32;
      cuts.moveTo(x, y - d * .66);
      cuts.lineTo(x + d * .68, y + 4);
      cuts.lineTo(x - 2, y + d * 1.95);
    }
    hatch(c, outline, cuts, wash(C.water, .47));
    for (let i = 0; i < 640; i++) {
      const x = rng() * 484 + 7;
      const y = 45 + 57 * rng() - Math.max(0, x - 260) ** 2 * .00072;
      const hue = i % 5 ? C.ink : cream;
      const size = .5 + 2.6 * rng() ** 3;
      for (let j = 0; j < 5; j++) dot(c, x + 8 * rng(), y + 5 * rng(), size * rng(), wash(hue, .49));
    }
    for (let i = 0; i < 8; i++) {
      c.translate(0, -2.8);
      line(c, "M120 109Q171 150 246 109M279 96Q347 89 404 66", wash(C.ink, .38), .66);
    }
    c.restore();
    grain(c, outline, .75);
    line(c, outline, C.ink, 1.9);
    line(c, "M14 77Q21 74 24 77M8 93Q20 101 45 100M76 70Q98 88 81 101", C.ink, 1.36);
    const eye = oval(36, 92, 10.7, 7.4, .35);
    fill(c, eye, mix(C.energy, C.machine, .37));
    line(c, eye, C.ink, 1.7);
    fill(c, oval(36, 92.6, 7.4, 5, .29), C.ink);
    line(c, "M30 89Q34 87 39 90", C.paper, 1.4);
    // The filaments fork off the curved gill stalks.
    for (const [x, y, dx, dy] of [[95,59,52,-36], [93,63,66,-20], [91,66,58,1]]) {
      const gill = `M${x} ${y}q${dx*.54} ${dy*.5+5} ${dx} ${dy}`;
      line(c, gill, C.ink, 5.1);
      line(c, gill, mix(C.proton, C.machine, .57), 3.6);
      line(c, gill, wash(C.paper, .54), .78);
      for (let j = 0; j < 9; j++) {
        const u = .35 + j * .078 + rng() * .02;
        const px = x + dx * u * (1 + .08 * (1 - u)), py = y + dy * u + u * (1 - u) * 10;
        const d = 2.6 + 4.2 * Math.sin(j * .38) + rng() * 2.8;
        for (const f of [-1, 1]) {
          const barb = `M${px} ${py}q${3+f*3} ${f*d*.62} ${6+f*3} ${f*d-3}`;
          line(c, barb, mix(C.ink, C.proton, .46), 1.56);
          line(c, barb, wash(cream, .7), .66);
        }
      }
    }
  }));
}

export function larva(c: Pen) {
  c.drawImage(flank(), -231, -80, 506, 150);
}

export function brain(c: Pen, k: number) {
  c.save();
  c.translate(-231, -80);
  const tube = "M410 48Q332 68 271 62C171 61 120 44 68 61";
  drawn(c, tube, 355, k, C.paper, 14);
  drawn(c, tube, 355, k, C.membrane, 10.5);
  drawn(c, tube, 355, k, mix(C.membrane, C.water, .67), 3);
  faded(c, ease(k, .58, .42), () => {
    const head = new Path2D("M114 52Q103 45 86 47Q64 41 55 53C30 51 22 77 42 80Q53 82 64 73Q76 75 87 68Q106 67 114 60");
    fill(c, head, mix(C.membrane, C.water, .28));
    line(c, head, C.paper, 2.6);
    line(c, "M51 54Q74 58 61 74M85 47Q73 58 87 68M43 69Q53 64 65 64Q76 56 116 56", C.membrane, 2.5);
  });
  c.restore();
}

// Both beads have the same crescent, opposite the prospective belly.
export function bead(c: Pen, pale: boolean, light = 0) {
  c.drawImage(cached(pale ? "donor" : "host", () => egg(pale)), -200, -200, 400, 400);
  const arc = "M137 -130C157 -105 145 -53 100 -34";
  line(c, arc, pale ? amber : C.ink, 11);
  line(c, "M135 -130C151 -103 141 -58 100 -34", pale ? cream : C.machine, 5.6);
  line(c, "M143 -118Q158 -70 107 -36", C.ink, 2.3);
  faded(c, light, () => {
    line(c, arc, wash(C.energy, .54), 27);
    line(c, arc, C.paper, 13);
    line(c, arc, C.energy, 8);
  });
}

// Longitudinal section after Götte in F. M. Balfour, Comparative Embryology,
// vol. III (1885), fig. 71A, with the thicker dorsal lip of the newt.
function section() {
  return cached("gastrula", () => plate(420, 420, c => {
    c.translate(210, 210);
    const shell = new Path2D();
    shell.arc(0, 0, 199, -.29, 2 * Math.PI - .46);
    shell.quadraticCurveTo(174, -64, 141, -72);
    shell.quadraticCurveTo(172, -64, 189, -57);
    const yolk = new Path2D("M-149 98C-118 35 -20 30 -24 -95Q-22 -149 12 -144C53 -129 123 -74 155 -59Q181 -52 212 -63L202 184Q79 234 -124 185Z");
    fill(c, shell, mix(C.paper, C.water, .38));
    c.save();
    c.clip(shell);
    fill(c, yolk, cream);
    c.save();
    c.clip(yolk);
    const cell = cellStamp(cream);
    c.globalAlpha = .63;
    const rng = brushRandom(63);
    for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) {
      const x = -175 + 22 * i + 10 * (j % 2) + 3 * rng();
      c.save();
      c.translate(x + 13, -139 + 20 * j + 5 * rng());
      c.rotate(6 * rng());
      c.drawImage(cell, -13, -13, 26, 26);
      c.restore();
    }
    c.globalAlpha = 1;
    bloom(c, 64, 42, 177, 114, C.energy, .18, 23);
    bloom(c, 60, -44, 74, 56, C.paper, .56, 14);
    c.restore();
    line(c, yolk, amber, 1.4);
    const rim = cellStamp(mix(C.machine, C.paper, .79));
    for (let i = 0; i < 57; i++) {
      const a = .5 + i * .083;
      c.drawImage(rim, 190 * Math.cos(a) - 9, 190 * Math.sin(a) - 9, 18, 18);
    }
    const lip = new Path2D("M-12 -143Q28 -196 67 -187C125 -167 174 -115 178 -92Q178 -53 145 -70C96 -110 45 -127 -12 -129Z");
    fill(c, lip, mix(C.energy, C.paper, .57));
    c.save();
    c.clip(lip);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 17; i++) {
      c.drawImage(cell, -16 + 13 * i + (j%2)*6, -192 + 13*j + 2*rng() + .58*i*i, 16, 16);
    }
    bloom(c, 56, -141, 82, 23, C.energy, .44, 37);
    c.restore();
    grain(c, shell, .32);
    c.restore();
    line(c, shell, amber, 1.45);
  }));
}

// Same outline, wash and nucleus on the turning edge and in close-up.
export function lipCell(lit: boolean) {
  return cached(lit ? "gold lip" : "lip cells", () => plate(88, 88, c => {
    const cell = new Path2D("M5 48C3 18 20 6 41 4Q82 4 83 42C84 67 67 84 43 83Q9 82 5 48Z");
    const edge = lit ? amber : mix(amber, C.ink, .35);
    fill(c, cell, lit ? mix(C.energy, C.paper, .29) : cream);
    c.save();
    c.clip(cell);
    bloom(c, 61, 59, 31, 38, lit ? C.energy : amber, .38, 63);
    bloom(c, 20, 24, 28, 22, C.paper, .58, 18);
    grain(c, cell, .72);
    c.restore();
    line(c, cell, edge, 3.2);
    line(c, "M11 50Q16 77 45 78M17 56Q20 68 30 71M65 14Q74 19 76 29", edge, 1.25);
    for (const [x, y] of [[26,30], [59,18], [38,67], [66,58]]) dot(c, x, y, 2, edge);
    nucleus(c, 47, 42, 33);
  }));
}

// Cells on the outside turn the corner and run back along the underside.
// March along the tissue and fade into the yolk at the inner end.
const roll = [
  [46,-184], [67,-178], [86,-169], [104,-159], [120,-147], [135,-134], [148,-121],
  [160,-106], [169,-90], [164,-77], [148,-81], [131,-94], [113,-106], [95,-118], [77,-126],
  [58,-132], [38,-136], [18,-138], [-2,-137],
];
export function fold(c: Pen, flow: number, light: number) {
  c.drawImage(section(), -210, -210, 420, 420);
  const turn = "M53 -182C118 -158 153 -128 168 -92C174 -67 154 -72 128 -94Q72 -140 2 -137";
  line(c, turn, mix(amber, C.paper, .65), 20);
  const cell = lipCell(false), lit = lipCell(true);
  for (let j = 0; j < roll.length - 1; j++) {
    const u = j + flow % 1;
    const x = lerp(roll[j][0], roll[j+1][0], u - j), y = lerp(roll[j][1], roll[j+1][1], u - j);
    const a = ease(u, 0, 1) * (1 - ease(u, 17, 1));
    faded(c, a, () => {
      c.translate(x, y);
      c.rotate(ease(u, 5, 6) * Math.PI);
      c.drawImage(cell, -12, -12, 24, 24);
      faded(c, light * ease(u, 5, 1.3) * (1 - ease(u, 10, 1.1)), () => c.drawImage(lit, -12, -12, 24, 24));
    });
  }
}
