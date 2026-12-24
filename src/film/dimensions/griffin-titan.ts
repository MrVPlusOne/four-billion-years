import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, mix, say, wash } from "../kit";

// Titanus giganteus. Contours after Dru Drury, Illustrations of Exotic
// Entomology III, plate XLIX, fig. 1 (1782, public domain). Measure to
// the ends of the wing cases, excluding antennae and protruding ovipositor.
// Stance on the wood and patches of light from a related longhorn,
// Derobrachus, iNaturalist photo 697518593 (CC0).
const umber = mix(C.proton, C.ink, .57), chestnut = mix(C.selfish, C.proton, .43);
const bark = () => cached("fallen", () => plate(960, 540, c => {
  c.drawImage(ground("earth"), 0, 0, 960, 540);
  const rand = brushRandom(427);
  const wood = new Path2D("M-12 -2H970V560H-12Z");
  fill(c, wood, mix(umber, C.paper, .62));
  c.save(); c.clip(wood);
  bloom(c, 402, 80, 420, 240, C.paper, .69, 39);
  bloom(c, 921, 350, 450, 154, umber, .56, 33);
  for (let i = 0; i < 490; i++) {
    const x = rand() * 1220 - 255, y = rand() * 550;
    const p = new Path2D(); p.moveTo(x, y);
    for (let j = 1; j <= 7; j++) p.lineTo(x + j * 35 + rand() * 25, y - j * 1.1 - 5 * Math.sin(j) + 5 * rand());
    const w = 1 + rand() ** 4 * 16;
    line(c, p, wash(rand() < .49 ? C.paper : umber, .07 + rand() * .16), w);
    if (w > 11) {
      c.save(); c.translate(0, w / 2);
      line(c, p, wash(C.ink, .46), 1.5);
      c.translate(0, 3); line(c, p, wash(C.paper, .55), 2); c.restore();
    }
  }
  for (let i = 0; i < 22; i++) {
    const y = i * 25 + rand() * 13, x = 1130 * rand() - 250;
    const p = new Path2D();
    p.moveTo(x, y);
    for (let j = 0; j < 32; j++) {
      p.lineTo(x + 10 * j + rand() * 11, y + 4 * Math.sin(j * .31) + 3 * rand() - .54 * j);
    }
    line(c, p, wash(umber, .39), 4.4);
    line(c, p, wash(C.ink, .44), 1.6);
  }
  for (let i = 0; i < 125; i++) {
    const x = (i % 2 ? 909 : 46) + rand() * 219 - 110, y = rand() * 511;
    bloom(c, x, y, 7 + 30 * rand(), 6 + 11 * rand(), i % 4 ? C.ok : C.energy, .28, i + 10);
  }
  bloom(c, 830, 51, 126, 48, C.paper, .77, 21);
  grain(c, wood, .4); c.restore();
}));

function leg(c: Pen, from: number[], knee: number[], foot: number[], turn: number) {
  const [x, y] = from, [u, v] = knee, [a, b] = foot;
  const femur = `M${x} ${y}L${u} ${v}`;
  const tibia = `M${u} ${v}Q${(u + a) / 2 - 4} ${(v + b) / 2} ${a} ${b}`;
  for (const [path, w] of [[femur, 15], [tibia, 8]] as const) {
    line(c, path, C.ink, w);
    line(c, path, umber, w * .58);
    line(c, path, wash(C.paper, .4), 1.5);
  }
  dot(c, u, v, 5, C.ink);
  dot(c, u - 1, v - 1, 2.6, umber);
  const angle = Math.atan2(b - v, a - u);
  c.save(); c.translate(u, v); c.rotate(angle);
  const length = Math.hypot(b - v, a - u);
  for (let j = 1; j < 6; j++) {
    const px = length * (.45 + .085 * j);
    line(c, `M${px} 1l${j * 1.3} ${3 + j * .73}M${px} -2l${j} -5`, C.ink, 1.25);
  }
  c.restore();
  c.save(); c.translate(a, b); c.rotate(turn);
  for (let j = 0; j < 3; j++) {
    fill(c, "M0 -5Q-9 4 -7 12L0 9L7 12Q8 0 0 -5Z", C.ink);
    line(c, "M-1 0L-3 8", umber, 3);
    c.translate(0, 9);
  }
  line(c, "M0 0L1 19Q-2 19 -4 25M1 19Q5 21 6 23", C.ink, 3);
  c.restore();
}

const specimen = () => cached("titan", () => plate(445, 550, c => {
  c.translate(222, -42);
  const rng = brushRandom(2007);
  fill(c, "M-22 121Q-87 136 -77 217C-117 239 -156 431 -84 533Q-31 613 34 550Q109 441 69 219Z", wash(C.ink, .25));
  leg(c, [-38,183], [-126,161], [-134,208], .91);
  leg(c, [38,183], [111,147], [130,155], -1.19);
  leg(c, [-66,254], [-129,293], [-155,337], .33);
  leg(c, [66,256], [131,294], [132,214], -.96);
  leg(c, [-74,374], [-140,415], [-143,513], .23);
  leg(c, [74,368], [139,420], [129,507], .47);
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1);
    fill(c, "M12 108L14 91L20 92L17 85Q34 76 30 63Q47 72 43 90L31 116L22 125H0V99Z", C.ink);
    line(c, "M33 72Q42 84 26 105M24 108L17 113", umber, 3.5);
    line(c, "M25 118L49 104L58 107", C.ink, 4.7);
    c.restore();
  }
  const head = new Path2D("M-39 146Q-51 118 -26 116L-26 98Q0 89 26 98L26 116Q51 118 39 146Z");
  const neck = new Path2D("M-39 135L-60 151L-68 153L-57 163L-67 174L-58 185L-60 199L-44 197L-39 216H39L44 197L60 199L58 185L67 174L57 163L68 153L60 151L39 135Q0 116 -39 135Z");
  const shell = new Path2D("M0 215Q-32 202 -55 220Q-76 225 -79 248C-86 304 -114 372 -102 454Q-94 522 -46 558Q-13 582 0 570Q13 582 46 558Q94 522 102 454C114 372 86 304 79 248Q76 225 55 220Q32 202 0 215Z");
  for (const p of [head, neck, shell]) {
    const wings = p === shell;
    fill(c, p, C.ink);
    c.save(); c.clip(p);
    if (wings) {
      bloom(c, 7, 341, 113, 331, umber, .96, 1);
      bloom(c, 44, 412, 88, 216, chestnut, .4, 9);
      bloom(c, 31, 255, 107, 119, C.proton, .48, 16);
      bloom(c, 19, 235, 60, 45, C.paper, .38, 7);
      fill(c, "M8 277Q14 236 38 225C69 228 83 235 90 290L53 262Q31 240 8 277Z", wash(C.water, .26));
      fill(c, "M13 256Q22 233 35 240L47 252Q23 247 13 256Z", wash(C.paper, .54));
      fill(c, "M-6 227L-21 257Q-44 276 -52 351L-48 474Q-16 363 -9 314Z", wash(C.ink, .42));
      bloom(c, -79, 404, 65, 202, C.ink, .7, 31);
    } else {
      bloom(c, 0, 133, 57, 52, umber, .92, 7);
      bloom(c, 13, 161, 28, 32, C.machine, .93, 13);
      fill(c, "M1 137Q27 150 26 178Q9 189 -6 168Z", wash(C.water, .25));
      fill(c, "M7 174Q20 150 21 172Q14 177 7 174Z", wash(C.paper, .44));
    }
    for (let i = 0; i < (wings ? 3600 : 490); i++) {
      const x = (rng() - .5) * (wings ? 212 : 138), y = wings ? 203 + 365 * rng() : 89 + rng() * 128;
      dot(c, x, y, .46 + rng() * .84, wash(i % 4 ? C.ink : C.paper, .25));
    }
    grain(c, p, .58); c.restore();
    line(c, p, C.ink, 2.8);
  }
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1);
    const cuts = new Path2D();
    for (let j = 0; j < 28; j++) {
      const x = 3.7 * j;
      cuts.moveTo(x * .72, 213); cuts.bezierCurveTo(x * .79, 289, x * 1.44, 469, x * .26, 579);
    }
    hatch(c, shell, cuts, wash(C.ink, .72));
    line(c, "M9 227Q6 495 5 555Q6 571 29 563M46 229Q73 316 67 421", wash(C.energy, .49), 1.5);
    line(c, "M4 128Q34 128 52 146M0 184Q25 179 42 198", wash(C.paper, .59), 1.5);
    line(c, "M26 104L34 122", C.ink, 7);
    c.restore();
  }
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1);
    fill(c, "M33 110Q44 109 40 131Q24 125 33 110Z", C.ink);
    line(c, "M35 112Q41 115 39 122", C.machine, 1.8);
    line(c, "M23 102L20 113Q10 108 2 117M17 125L24 102", C.ink, 1.5);
    line(c, "M1 140C14 145 39 144 38 175L54 184", wash(C.ink, .66), 2.3);
    c.restore();
  }
  line(c, "M0 214Q-2 419 0 571", C.ink, 4);
  fill(c, "M-21 209Q0 255 21 209Z", C.ink);
  line(c, "M-15 212Q0 243 15 212", umber, 3);
}));

export function titan(c: Pen, t: number, m: Moments) {
  const real = m("richair", "今天真有", "There's a real beetle"), age = t - real;
  const measured = ease(t, m("richair", "十七厘米", "nearly seven"), .5);
  c.drawImage(bark(), 0, 0, 960, 540);
  c.save();
  c.translate(205, 222); c.rotate(-Math.PI / 2); c.scale(1.06, 1.06);
  c.drawImage(specimen(), -222, -21, 445, 550);
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1); c.translate(31, 46); c.scale(.62, 1); c.rotate(.09 * Math.cos(age * 2.4 + s));
    const antenna = "M0 0Q41 -22 90 -39Q151 -66 184 -55Q207 -47 195 -15";
    line(c, antenna, C.ink, 3.5);
    c.setLineDash([18, 3]);
    line(c, antenna, C.ink, 6.1);
    line(c, antenna, umber, 2.8);
    line(c, "M0 0Q14 -10 27 -12", C.ink, 9);
    c.restore();
  }
  c.restore();
  say(c, tr("泰坦大天牛", "Titan beetle"), 820, 57, { size: 28, weight: 680 });
  faded(c, measured, () => {
    const ruler = new Path2D("M173 419H778V478H173Z");
    fill(c, ruler, C.paper); line(c, ruler, C.inkSoft, 1.8);
    for (const x of [205,749]) {
      line(c, `M${x} 408V455`, C.paper, 5.4);
      line(c, `M${x} 408V455`, C.ink, 2.3);
    }
    const cm = lang() === "zh", step = cm ? 6.4 : 32 * 2.54 / 8;
    for (let i = 0; i * step <= 544; i++) {
      const major = i % (cm ? 5 : 8) === 0;
      line(c, `M${205 + i * step} 420v${major ? 18 : 8}`, C.ink, major ? 2.3 : 1);
    }
    say(c, tr("17 厘米", "6.7 in"), 477, 456, { size: 34, weight: 720, halo: false });
  });
}
