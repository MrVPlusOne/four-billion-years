// A section through a fingerprint ridge. The cells that still divide sit
// on the wavy seam. By the time a scale lifts it has lost its nucleus.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, nucleus } from "../cells";
import { oval, surface } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { egg } from "../symbiosis/mothers-art";

export const segment = "AGTCA";
const { sin, cos, PI } = Math;
const sepia = mix(C.proton, C.ink, .58);
const peach = mix(C.proton, C.paper, .7);
const jade = mix(C.ok, C.ink, .27);
const ridge = (x: number) => 16 * cos((x - 502) / 68) + 5 * sin(x / 37) - .047 * (x - 480);
const base = (x: number) => 428 + 1.5 * ridge(x);
const slant = (x: number) => (ridge(x + 3) - ridge(x - 3)) / 6;

function dermis() {
  return plate(960, 540, c => {
    const skin = new Path2D(), seam = new Path2D();
    for (let x = -10; x < 980; x += 4) {
      skin.lineTo(x, 151 + ridge(x));
      seam.lineTo(x, base(x));
    }
    skin.lineTo(970, 550); skin.lineTo(-10, 550);
    fill(c, skin, mix(C.ok, C.paper, .75));
    c.save(); c.clip(skin);
    const r = brushRandom(7691);
    for (let i = 0; i < 24; i++) {
      const x = r() * 960;
      bloom(c, x, 156 + ridge(x), 155, 100, peach, .58, i + 4);
      bloom(c, x, base(x) - 62, 87, 61, C.ok, .19, i + 6);
    }
    c.restore();
    line(c, seam, jade, 9);
    line(c, seam, C.water, 4);
    seam.lineTo(970, 550); seam.lineTo(-10, 550);
    fill(c, seam, peach);
    c.clip(seam);
    for (let i = 0; i < 22; i++) {
      const x = r() * 960, y = base(x) + 140 * r();
      bloom(c, x, y, 130, 74, i % 3 ? C.proton : C.paper, .19, 14 + i);
    }
    // Collagen bundles change direction together below each ridge.
    for (let i = 0; i < 65; i++) {
      const x = r() * 1090 - 131, y = base(x) + r() * 160;
      c.save(); c.translate(x, y); c.rotate(.99 * sin(x / 114) + .7 * r());
      for (let j = 0; j < 5; j++) {
        const d = "M0 0 Q64 -36 135 8 T269 11";
        line(c, d, wash(j === 0 ? C.paper : sepia, .24), j === 0 ? 8 : .9);
        c.translate(0, 2 + r());
      }
      if (i % 3 === 0) fill(c, oval(88, -26, 15, 3, .23), wash(sepia, .55));
      c.restore();
    }
    grain(c, seam, .78);
  });
}

function scale(index: number) {
  return cached("scale" + index, () => plate(164, 33, c => {
    const r = brushRandom(index * 8521 + 73), bend = 11 * r();
    const p = new Path2D(`M6 17C36 ${9 + bend} 40 6 76 7S133 16 156 10Q163 10 157 14
      Q137 22 109 22C78 ${22 - bend} 57 33 7 22Q0 20 6 17Z`);
    fill(c, p, mix(C.energy, C.paper, .76 + r() * .12));
    c.save(); c.clip(p);
    bloom(c, 103, 24, 72, 13, C.proton, .4, 9 + index);
    bloom(c, 39, 9, 57, 13, C.card, .69, 32 + index);
    for (let j = 0; j < 28; j++) {
      const x = 32 + 4 * j, y = 22 - 2 * sin(x / 18);
      line(c, `M${x} ${y}l${5 + r() * 6} ${-r() * 7 - 2}`, wash(sepia, .38), .8);
    }
    grain(c, p, .73); c.restore();
    line(c, p, wash(sepia, .86), 1.55);
  }));
}

function flakes(c: Pen, lift: number) {
  const r = brushRandom(4389);
  for (let row = 4; row >= 0; row--) for (let j = -1; j < 10; j++) {
    const x = 52 + j * 108 + (row % 2) * 46 + 15 * (r() - .5);
    const y = 144 + row * 14 + ridge(x) + r() * 5;
    const k = !row && j === 4 ? lift : !row && j === 7 ? ease(lift, .29, .71) : 0;
    const angle = slant(x) + .08 * (r() - .5) + k * (j === 7 ? .63 : -.74);
    faded(c, 1 - ease(k, .68, .32), () => {
      c.translate(x + (j === 7 ? 97 : -72) * k, y - 147 * k);
      c.rotate(angle); c.scale(1, 1 + .46 * sin(k * PI));
      c.drawImage(scale((j + 2 + row * 3) % 7), -82, -16, 164, 33);
    });
  }
}

function neighbours() {
  return plate(960, 540, c => {
    const r = brushRandom(24634);
    for (let row = 0; row < 3; row++) for (let j = -1; j < 9; j++) {
      const width = [162, 150, 129][row];
      const x = 28 + width * (j + (row % 2) * .52) * .84 + 14 * (r() - .5);
      const y = [226, 266, 319][row] + ridge(x) * (1 + .13 * row);
      c.save();
      c.translate(x, y); c.rotate(slant(x) * .85);
      c.scale(1, .54 + .33 * row);
      animalCell(c, 0, 0, width * 1.13, { t: x, shape: "skin", cut: .59 + .16 * row });
      c.restore();
    }
  });
}

export function epidermis(c: Pen, t: number, divide: number, lift: number) {
  c.drawImage(cached("dermis", dermis), 0, 0, 960, 540);
  c.drawImage(cached("upper", neighbours), 0, 0, 960, 540);
  for (let i = -6; i <= 6; i++) {
    const x = 480 + 87 * i + Math.sign(i) * (8 + divide * 27);
    const y = base(x) - 48 + 4 * sin(i * 27);
    if (i) {
      c.save(); c.translate(x, y);
      c.rotate(slant(x) * .49 + .13 * sin(i * 25.7));
      c.scale(i % 2 ? .98 : -.98, 1.16 + .07 * sin(i * 27));
      c.drawImage(cached("basal", () => plate(108, 108, q => animalCell(q, 54, 54, 101))), -54, -54, 108, 108);
      c.restore();
    } else animalCell(c, x, y, 109 + divide * 3, { t, divide, angle: slant(x) });
  }
  flakes(c, lift);
}

// Carry the same little ridge onto the end of the green branch.
export function skinTip(c: Pen, t: number, care: number) {
  c.save(); c.translate(128, 349); c.scale(.266, .266);
  const edge = new Path2D("M-336 -314H315L354 -77L326 144Q211 228 131 220T-131 222Q-260 198 -343 167L-354 -27Z");
  c.clip(edge);
  c.translate(-480, -285);
  epidermis(c, t, ease(care, 0, .7), ease(care, .22, .78));
  c.restore();
}

export function phalanx(c: Pen) {
  c.drawImage(cached("phalanx", () => plate(130, 74, q => {
    const p = new Path2D(`M12 14Q21 7 32 19C47 25 74 25 91 20Q115 6 121 22
      Q126 31 120 36Q126 51 115 57Q104 62 91 54C77 47 48 48 33 53
      Q18 62 11 54Q4 48 9 36Q4 24 12 14Z`);
    fill(q, p, mix(C.paper, C.energy, .13));
    q.save(); q.clip(p);
    bloom(q, 93, 49, 77, 17, C.energy, .42, 32);
    bloom(q, 33, 57, 68, 16, sepia, .48, 129);
    for (let i = 0; i < 5; i++) line(q, `M15 ${47 + i * 3}Q63 ${30 + i * 3} 109 ${45 + i * 3}`, wash(sepia, .6), .85);
    line(q, "M91 33Q107 24 119 35M119 36Q111 49 96 48M16 18Q26 36 14 52", wash(sepia, .79), 1.3);
    grain(q, p, .75); q.restore();
    line(q, p, sepia, 2);
  })), 353, 308, 130, 74);
}

const eggPlate = () => cached("ovum", () => plate(420, 420, q => {
  q.translate(210, 210); q.scale(.538, .538);
  egg(q, 0, 0, 0, 0);
}));

export function ovum(c: Pen, t: number, x: number, y: number, d: number, fertilized = false) {
  c.drawImage(eggPlate(), x - d * .51, y - d * .51, d * 1.02, d * 1.02);
  if (fertilized) {
    for (const side of [-1, 1]) {
      nucleus(c, x + side * d * .113, y - side * d * .018, d * .22, { t: t + side });
    }
  } else nucleus(c, x, y, d * .27, { t });
}

// Cleavage within the egg coat, before either branch is specified.
export function cleavage(c: Pen, t: number, x: number, y: number, diameter: number, phase: number) {
  c.save(); c.translate(x, y); c.scale(diameter / 400, diameter / 400);
  ovum(c, t, 0, 0, 400, true);
  const a = clamp(phase), b = clamp(phase - 1);
  faded(c, ease(a, 0, .34), () => {
    surface(c, oval(0, 0, 171), 173, 173, mix(C.water, C.membrane, .16));
    animalCell(c, 0, 0, lerp(322, 218, a), { t, divide: a, alpha: 1 - ease(b, 0, .18) });
    for (const s of [-1, 1]) animalCell(c, s * 78, 0, lerp(151, 175, b), { t, divide: b, angle: PI / 2, alpha: ease(b, 0, .18) });
  });
  c.restore();
}
