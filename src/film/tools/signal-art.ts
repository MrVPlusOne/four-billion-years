// The same place at dinner and long after the dishes have been cleared.
import { tr } from "../../i18n";
import { bloom, brushRandom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, capillary, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import { C, H, W, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { cas9, ribosome } from "../molecules";
import { BRAIN, brain } from "../replicators/blindspot-art";
import { hills, ledge, rice } from "../shuffle/pots-art";
import { peptide } from "./borrow-art";

const { sin, cos, PI } = Math;
export const blue = mix(C.membrane, C.ink, .36);
export const green = mix(C.ok, C.ink, .29);
const sienna = mix(C.proton, C.energy, .31), walnut = mix(sienna, C.ink, .71);
const gold = mix(C.oil, C.ink, .45);
const silver = mix(C.machine, C.water, .63);

const table = () => cached("place", () => plate(W, H, p => {
  p.translate(0, -93);
  ledge(p);
}));

// The three signs from the opening. Only the last leaf opens onto dinner.
export function cards(c: Pen, age: number, cut: number, third: number, open: number) {
  c.drawImage(ground(), 0, 0, W, H);
  const names = [tr("造东西", "Build"), tr("剪字母", "Cut"), tr("报信", "Send word")];
  for (let i = 0; i < 3; i++) {
    const last = i === 2;
    faded(c, last ? 1 : 1 - ease(open, 0, .23), () => {
      c.translate(480 + (i - 1) * 297 * (last ? 1 - open : 1), 255);
      const k = last ? 1 + .12 * ease(age, third, .7) + open * 1.25 : 1;
      c.scale(k, k);
      const card = new Path2D();
      card.roundRect(-127, -167, 254, 334, 12);
      fill(c, card, mix(C.card, C.paper, .47));
      line(c, card, last ? green : blue, 2.3);
      bloom(c, -4, -23, 115, 126, last ? C.ok : C.membrane, .13, 51);
      if (!i) ribosome(c, 0, 21, 143, { seq: "AUGGCUUAUGGAACGUUA", codon: 2, t: age });
      else if (!last) {
        cas9(c, 10, -14, 165, { t: age, open: .4, guide: "" });
        line(c, "M-47 -14H65", C.energy, 11);
        line(c, "M-43 -16H61", C.paper, 1.4);
      } else {
        const gut = "M-86 11C-112 7 -101 66 -91 68H-43Q-27 66 -32 43V22Q-32 11 -46 14H-76Q-90 14 -84 29H-58Q-45 31 -51 44H-75Q-85 44 -80 55";
        line(c, gut, walnut, 15);
        line(c, gut, mix(C.proton, C.paper, .57), 11);
        cortex(c, 44, -66, 93);
        const u = (age * .56) % 1;
        for (let j = 0; j < 5; j++) {
          const v = (j + u) / 5;
          dot(c, -65 + 86 * v, -3 - 58 * sin(v * PI / 2), 5, blue);
        }
      }
      if (!last) {
        const check = ease(age, i ? cut : .32, .62);
        drawn(c, "M58 -124l14 16 34-40", 76, check, green, 8);
      }
      say(c, names[i], 0, 114, { size: 31, weight: 680, color: last ? green : blue, halo: false });
    });
  }
}

const sticks = () => cached("chopstick", () => plate(628, 28, p => {
  const shaft = new Path2D("M8 10L613 4Q631 14 613 24L8 18Q0 14 8 10Z");
  fill(p, shaft, sienna);
  p.save(); p.clip(shaft);
  bloom(p, 378, 23, 381, 15, walnut, .85, 41);
  fill(p, "M422 0H628V28H422Z", mix(C.selfish, C.ink, .52));
  for (const x of [425,431,592,600,608]) line(p, 'M' + x + ' 0v28', C.energy, 2);
  line(p, "M8 11L614 8", wash(C.paper, .6), 1.2);
  grain(p, shaft, .52); p.restore();
  line(p, shaft, walnut, 1.7);
}));

const cup = () => cached("tea", () => plate(170, 184, p => {
  p.translate(85, 39);
  const body = new Path2D("M-76 0Q-72 76-52 119Q-11 143 52 119Q72 72 76 0Z");
  fill(p, body, mix(C.card, C.water, .64));
  p.save();
  p.clip(body);
  bloom(p, 61, 77, 60, 100, C.membrane, .46, 14);
  bloom(p, -38, 34, 27, 115, C.card, .83, 18);
  line(p, "M-77 33Q0 89 77 33M-67 98Q0 139 67 98", C.membrane, 4);
  for (let i = 0; i < 11; i++) line(p, 'M' + (37 + 3 * i) + ' 32q-4 53-19 105', wash(blue, .42), .94);
  grain(p, body, .41);
  p.restore();
  line(p, body, blue, 2);
  fill(p, oval(0, 0, 76, 27), C.water);
  line(p, oval(0, 0, 76, 27), blue, 2);
  fill(p, oval(0, 4, 67, 18), mix(sienna, C.energy, .41));
  line(p, "M-58 8Q-53-2-22-5", C.paper, 2.3);
}));

function bite(c: Pen) {
  for (let j = 0; j < 23; j++) {
    const kernel = oval(cos(j * 2.4) * Math.sqrt(j) * 5, sin(j * 2.4) * Math.sqrt(j) * 3, 7, 3.6, j);
    fill(c, kernel, C.card); line(c, kernel, wash(walnut, .58), 1.1);
  }
}

export function dinner(c: Pen, age: number, eaten: number) {
  camera(c, 480, 268, 1.01 + .075 * ease(age, 0, 4.9), () => {
    c.drawImage(ground(), 0, 0, W, H);
    hills(c, age);
    c.drawImage(table(), 0, 0, W, H);
    c.drawImage(cup(), 663, 195, 170, 184);
    c.translate(393, 212); c.scale(1.23, 1.23);
    const step = Math.min(2, Math.floor(3 * eaten)), u = 3 * eaten - step;
    const pinch = ease(u, .19, .22), up = .5 - .5 * cos(PI * clamp((u - .4) / .58));
    c.save();
    c.clip(new Path2D("M-171 0A171 46 0 0 1 171 0V168H-171Z"));
    c.translate(0, -267); rice(c, 0, age, false);
    c.restore();
    const bowl = oval(0, 0, 162, 41);
    fill(c, bowl, mix(C.water, C.machine, .18));
    line(c, bowl, C.paper, 3);
    c.save(); c.clip(bowl);
    bloom(c, 38, -21, 109, 38, blue, .28, 28);
    line(c, "M-118 12Q-9 46 119 10", wash(C.card, .76), 4.5);
    c.restore();
    // Leave one bite in the centre. The sticks lift that very mound.
    const last = step === 2, rise = (177 + 22 * step) * up;
    const portion = last ? 1 : (step + ease(u, .36, .42)) / 2;
    c.save();
    if (last) c.translate(55 * up, -rise);
    else c.clip(new Path2D("M-154 0Q-119 51 41 38Q126 34 154 0V-170H-154Z"));
    c.scale(1 - .82 * portion, 1 - .8 * portion);
    // Keep only the grains and steam above the stamp's own front rim.
    c.clip(new Path2D("M-151 4Q-155 -23 -126 -33Q-117 -56 -94 -61V-215H94V-66Q124 -62 136 -37Q151 -28 151 4C103 46 -110 44 -151 4Z"));
    c.translate(0, -267); rice(c, 0, age, true);
    c.restore();
    faded(c, clamp((1 - eaten) * 40), () => {
      const x = (last ? -6 : 39 * sin(4 * step)) + 55 * up;
      c.translate(x, -54 + 22 * step - (177 + 22 * step) * (1 - ease(u, 0, .32)) - rise);
      c.rotate(-.32);
      for (const side of [-1, 1]) {
        c.save(); c.translate(0, side * lerp(31, 13, pinch)); c.rotate(-side * .035 * (1 - pinch));
        c.drawImage(sticks(), -7, -14, 628, 28); c.restore();
      }
      if (!last) faded(c, pinch, () => bite(c));
    });
    // Keep the individual grains legible against the light sky.
    faded(c, ease(portion, .76, .24), () => {
      c.translate(last ? 55 * up : 0, -7 - (last ? rise : 0));
      c.rotate(-.32);
      bite(c);
    });
  });
}

function cortex(c: Pen, x: number, y: number, width: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-PI / 2);
  c.scale(width / BRAIN.h, width / BRAIN.h);
  c.translate(-BRAIN.w / 2, -BRAIN.h / 2);
  brain(c);
  c.restore();
}

export function signalArcs(c: Pen, x: number, y: number, age: number, light = false) {
  if (age <= 0) return;
  for (let i = 0; i < 3; i++) {
    const wave = (age * .78 + 1 - i / 3) % 1;
    const arc = new Path2D();
    arc.arc(x, y, 15 + 61 * wave, -.79, .79);
    line(c, arc, wash(light ? C.paper : C.membrane, sin(wave * PI) * ease(age, 0, .33)), 4.2);
  }
}

export function message(c: Pen, x: number, y: number, alpha: number, night = false) {
  say(c, tr("“吃的到了”", "“Food is here”"), x, y, {
    color: night ? C.paper : blue, halo: !night, size: night ? 40 : 31, weight: 660, alpha,
  });
}

export function midnight(c: Pen, t: number, heard: number, said: number) {
  c.drawImage(ground("night"), 0, 0, W, H);
  c.drawImage(cached("moon", () => plate(W, H, p => {
    const r = brushRandom(634);
    for (let j = 0; j < 61; j++) dot(p, W * r(), 283 * r(), .5 + r(), wash(C.paper, .27 + .5 * r()));
    const moon = oval(179, 121, 58);
    fill(p, moon, mix(C.paper, C.energy, .25));
    p.clip(moon);
    for (let j = 0; j < 12; j++) bloom(p, 129 + 111 * r(), 77 + 108 * r(), 21, 19, C.machine, .11, 10 * j);
    grain(p, moon, .36);
  })), 0, 0, W, H);
  faded(c, .31, () => {
    c.beginPath();
    c.rect(0, 0, W, 269);
    c.clip();
    hills(c, t);
  });
  faded(c, .45, () => c.drawImage(table(), 0, 0, W, H));
  faded(c, ease(t, heard), () => {
    cortex(c, 737, 166, 235);
    const phase = (t - heard) * .62;
    for (let i = 0; i < 3; i++) {
      const u = (phase + i / 3) % 1;
      const x = 41 + 510 * u, y = 345 - 150 * u + 12 * sin(5 * u);
      faded(c, sin(PI * u) ** .42, () => {
        c.translate(x, y);
        c.rotate(-.39);
        strand(c, 23, { swap: 1, tail: 1 });
      });
    }
    signalArcs(c, 552, 175, t - heard, true);
    message(c, 419, 101, ease(t, said), true);
  });
}

export function vessel(c: Pen, t: number, listen: number, tell: number) {
  c.drawImage(ground(), 0, 0, W, H);
  for (let i = -1; i <= 2; i++)
    animalCell(c, 126 + 87 * i, 88, 197, { t: t + i, shape: "gut", cut: i === 1 ? .2 : 1 });
  say(c, tr("肠壁", "Gut wall"), 211, 67, { size: 24, weight: 660 });
  capillary(c, u => [1080 * u - 60, 333 + 15 * sin(5 * u)], 231, { t });
  for (let i = 0; i < 6; i++) {
    const x = (i * 206 + 71 * t + 31 * sin(i * 5)) % 1236 - 112;
    redBloodCell(c, x, 388 + 13 * sin(x * .006) + 7 * cos(i + t), 113 + 19 * sin(i), { angle: .27 * sin(t + i), t });
  }
  say(c, tr("血液", "Blood"), 85, 295, { size: 22, color: walnut, weight: 620 });
  faded(c, ease(t, listen), () => {
    cortex(c, 820, 87, 153);
    say(c, tr("大脑", "Brain"), 671, 90, { size: 24, weight: 660 });
    signalArcs(c, 671, 167, t - listen - .3);
    message(c, 511, 57, ease(t, tell, .4));
  });
}

// GLP-1 in the opening and in satiety-signal has a two-bead head and
// three pale beads behind. Distances here are in units of one bond.
interface Changes {
  swap?: number;
  tail?: number;
  loose?: number;
  cut?: number;
}

export function strand(c: Pen, d: number, { swap = 0, tail = 0, loose = 0, cut = 0 }: Changes = {}) {
  c.save();
  c.scale(d, d);
  const r = 1 / 2.2;
  if (!cut && !swap) {
    peptide(c, r, s => [2 - s, 0]);
    c.restore();
    return;
  }
  if (tail) {
    const path = new Path2D();
    let x = -1, y = 0;
    path.moveTo(x, y);
    for (let j = 1; j <= 7; j++) {
      const a = (j % 2 ? -.47 : .47) + .215 * loose + .069;
      x += .33 * tail * sin(a);
      y += .33 * tail * cos(a);
      path.lineTo(x, y);
    }
    line(c, path, gold, .177);
    line(c, path, C.oil, .11);
    c.drawImage(cached("oil", () => disc(C.oil, "hatched")), x - .32, y - .32, .64, .64);
  }
  const cord = cut ? "M0 0H-2" : "M2 0H-2";
  line(c, cord, C.ink, .37 * r);
  line(c, cord, silver, .15 * r);
  const grey = cached("spent", () => disc(C.dead));
  const head = cached("signal-head", () => disc(C.membrane));
  const rest = cached("signal-tail", () => disc(mix(C.membrane, C.paper, .5)));
  const bead = (tile: HTMLCanvasElement, x: number, y = 0) => c.drawImage(tile, x - r, y - r, 2 * r, 2 * r);
  for (let j = 0; j <= 2; j++) {
    if (cut < 1) bead(rest, -j);
    faded(c, cut, () => bead(grey, -j));
  }
  if (!cut) {
    bead(head, 2);
    faded(c, 1 - swap, () => bead(head, 1, .94 * swap));
    faded(c, swap, () => {
      c.translate(1, -1.18 * (1 - swap));
      // The extra bump also distinguishes the changed bead in monochrome.
      const face = new Path2D("M-.44-.01Q-.6-.34-.41-.48Q-.27-.59-.11-.43A.44.44 0 1 1-.44-.01Z");
      fill(c, face, C.ok);
      line(c, face, green, .049);
      line(c, oval(0, 0, .26), mix(C.ok, C.paper, .74), .06);
    });
  }
  c.restore();
}

// The two leading beads separate as a pair and keep their bond.
export function fragment(c: Pen, x: number, y: number, angle: number, d: number, cut: number) {
  const r = d / 2.2;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  line(c, "M0 0H" + d, C.inkSoft, .37 * r);
  const grey = cached("spent", () => disc(C.dead));
  const head = cached("signal-head", () => disc(C.membrane));
  for (const u of [0, d]) {
    if (cut < 1) c.drawImage(head, u - r, -r, 2 * r, 2 * r);
    faded(c, cut, () => c.drawImage(grey, u - r, -r, 2 * r, 2 * r));
  }
  c.restore();
}
