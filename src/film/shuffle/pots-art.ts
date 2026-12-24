import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";
import { earth, spray } from "./peas-plant";
import { pea } from "./peas-pod";

const blue = mix(C.membrane, C.machine, .38);
const clay = mix(C.selfish, C.energy, .41);
const ochre = mix(earth, C.energy, .59);
const dark = mix(earth, C.ink, .54);

function oval(x: number, y: number, a: number, b: number) {
  const p = new Path2D();
  p.ellipse(x, y, a, b, 0, 0, 2 * Math.PI);
  return p;
}

export function hills(c: Pen, t: number) {
  for (let i = 0; i < 2; i++) {
    const x = 31 * Math.sin(t * .13 + i * 2);
    c.drawImage(cached("mountains" + i, () => plate(1080, 350, p => {
      const ridge = new Path2D();
      const ink = i ? mix(C.ok, C.machine, .8) : blue;
      const r = brushRandom(52 + i);
      let jitter = 0;
      for (let a = 0; a < 1084; a += 2) {
        jitter = jitter * .88 + (r() - .5) * 5;
        const y = 133 + i * 57 + Math.cos(a * .013 + i * 2) * 34 + Math.cos(a * .032) * 11 + jitter;
        ridge.lineTo(a, y);
        if (i && r() < .51) {
          const size = 3 + 8 * r();
          fill(p, `M${a - 2} ${y + 1}l2 -${size}l2 ${size}Z`, wash(ink, .21));
        }
      }
      ridge.lineTo(1083, 348); ridge.lineTo(-1, 348); ridge.closePath();
      p.clip(ridge);
      fill(p, ridge, wash(ink, i ? .2 : .11));
      for (let j = 0; j < 22; j++) bloom(p, r() * 1080, 140 * r() + 104 * i, 50 + 130 * r(), 91, ink, .071, 13 + j);
      grain(p, ridge, .1);
      for (let j = 0; j < 20; j++) bloom(p, 57 * j, 264 + i * 47 - r() * 34, 151, 70, C.paper, .8, j + 108);
    })), x - 60, 69 + i * 31, 1080, 350);
  }
}

// A single ledge under both the porcelain and the earthenware.
export function ledge(c: Pen) {
  c.drawImage(cached("ledge", () => plate(1120, 310, p => {
    const wood = new Path2D("M0 3L1120 1V310H0Z");
    fill(p, wood, mix(C.paper, ochre, .18));
    const r = brushRandom(40);
    for (let j = 0; j < 13; j++) bloom(p, r() * 1120, r() * 310, 224, 29, j % 2 ? earth : C.paper, .12, 552 + j);
    for (let j = 0; j < 49; j++) line(p, `M${r() * 1250 - 160} ${r() * 310}q129 ${8 * r() - 4} ${20 + r() * 280} -1`, wash(earth, .21), .84);
    line(p, "M0 3L1120 1M0 152L1120 150M0 158L1120 155", wash(earth, .49), 1.4);
    grain(p, wood, .15);
  })), -80, 360, 1120, 310);
}

function portion(c: Pen, full: boolean) {
  const rim = mix(blue, C.ink, .51), rice = mix(C.paper, C.energy, .19);
  const mouth = oval(0, 0, 168, 44);
  fill(c, mouth, mix(C.water, C.machine, .33));
  line(c, mouth, rim, 3);
  line(c, oval(0, 0, 160, 39), C.paper, 6);
  const food = full
    ? new Path2D("M-151 5Q-150 -20 -126 -32Q-116 -54 -89 -58Q-62 -83 -28 -77Q-15 -90 14 -84Q57 -85 85 -68Q118 -62 134 -37Q155 -28 151 8Q109 53 -101 35Q-142 29 -151 5Z")
    : oval(0, 21, 117, 19);
  fill(c, food, full ? C.card : rice);
  const r = brushRandom(171);
  c.save(); c.clip(food);
  bloom(c, 111, -7, 69, 113, dark, .19, 77);
  bloom(c, 18, 28, 165, 40, ochre, .24, 29);
  c.restore();
  line(c, food, wash(earth, .74), 1.65);
  const brush = c.getTransform();
  for (let i = 0; i < (full ? 420 : 39); i++) {
    const x = (r() * 2 - 1) * (full ? 151 : 110), y = full ? r() * 116 - 80 : 12 + 17 * r();
    if (!c.isPointInPath(food, x * brush.a + brush.e, y * brush.d + brush.f)) continue;
    c.save(); c.translate(x, y); c.rotate((r() * 2 - 1) * (full ? 1.61 : .34));
    const kernel = oval(0, 0, 7 + 2 * r(), 3.6);
    fill(c, kernel, mix(C.card, rice, r() * .7));
    line(c, kernel, wash(earth, .24 + r() * .35), .84); c.restore();
  }
  const cup = new Path2D("M-168 0C-107 60 121 56 168 0Q155 102 59 131L57 147Q3 161 -57 147L-59 131Q-148 100 -168 0Z");
  fill(c, cup, mix(C.water, C.paper, .42));
  c.save(); c.clip(cup);
  bloom(c, 94, 110, 91, 93, blue, .54, 17);
  bloom(c, 15, 136, 151, 52, C.machine, .37, 56);
  bloom(c, -89, 47, 50, 81, C.card, .72, 42);
  line(c, "M-169 26C-95 83 119 75 171 24M-63 137Q4 154 70 136", blue, 7);
  line(c, "M-169 36C-95 93 119 85 171 34M-63 130Q4 147 70 129", rim, 1.8);
  for (let j = 0; j < 17; j++) line(c, `M${120 + j * 3.1} 19q-14 87 -85 107`, wash(rim, .36), .92);
  grain(c, cup, .22); c.restore();
  line(c, cup, rim, 2.1);
}

export function rice(c: Pen, x: number, t: number, full: boolean) {
  c.save(); c.translate(x, 267);
  c.drawImage(cached("rice-" + full, () => plate(370, 262, p => {
    p.translate(185, 98); portion(p, full);
  })), -185, -98, 370, 262);
  for (let i = -1; i < 2; i++) {
    const vapour = new Path2D();
    for (const side of [-1, 1]) for (let j = 0; j <= 40; j++) {
      const k = side < 0 ? j / 40 : 1 - j / 40;
      const x = i * 55 + 9 * Math.sin(k * 9 - 1.58 * t + i * 5) + 29 * k;
      const w = (1.7 + 4.9 * k) * Math.sin(Math.PI * k);
      vapour.lineTo(x + side * w, (full ? -87 : -5) - k * (112 + 15 * i));
    }
    fill(c, vapour, wash(C.machine, .27));
  }
  c.restore();
}

export function packet(c: Pen) {
  c.drawImage(cached("packet", () => plate(189, 161, p => {
    const sleeve = new Path2D("M4 8L176 3L184 135L150 151L130 147L93 155L54 150L28 157L10 144Z");
    fill(p, sleeve, mix(C.energy, C.paper, .59));
    p.save(); p.clip(sleeve);
    bloom(p, 167, 128, 85, 79, ochre, .59, 38);
    bloom(p, 20, 30, 90, 49, C.paper, .62, 34);
    line(p, "M1 23L185 18M4 28L184 23M13 137L188 126", earth, 1.6);
    grain(p, sleeve, .24); p.restore();
    line(p, sleeve, dark, 2);
    spray(p, 27, 99, -.23, .46);
    for (let i = 0; i < 3; i++) pea(p, 98 + i * 27, 113 - i * 8, 13, 0, i);
    fill(p, "M10 144L89 145L184 135L150 151L130 147L93 155L54 150L28 157Z", wash(earth, .7));
  })), -94, -151, 189, 161);
}

export function vessel(c: Pen, rich: boolean) {
  c.drawImage(cached("terra-" + rich, () => plate(379, 211, p => {
    p.translate(189, 36);
    const pot = new Path2D("M-169 9L-129 143C-112 170 107 172 130 143L170 9Z");
    fill(p, pot, mix(clay, C.paper, .27));
    p.save(); p.clip(pot);
    const r = brushRandom(rich ? 27 : 93);
    bloom(p, 149, 95, 119, 103, earth, .58, 38);
    bloom(p, -154, 82, 133, 79, C.energy, .32, 37);
    bloom(p, -65, 103, 78, 66, C.paper, .29, 33);
    for (let j = 0; j < 30; j++) bloom(p, 350 * r() - 175, r() * 180, 6 + r() * 30, 7 * r() + 3, j % 3 ? clay : C.paper, .12, j + 3);
    for (let j = 0; j < 19; j++) line(p, `M${172 - 3.6 * j} 2l-47 ${161 - j * 1.5}`, wash(dark, .32), .78);
    line(p, "M-161 26C-122 71 133 75 160 26", wash(earth, .69), 14);
    line(p, "M-139 131C-91 156 81 157 142 131", wash(earth, .46), 2);
    grain(p, pot, .28); p.restore(); line(p, pot, dark, 2);
    const lip = new Path2D("M-183 0V32C-177 66 166 77 182 30V0Z");
    fill(p, lip, mix(clay, C.paper, .32)); p.save(); p.clip(lip);
    bloom(p, 111, 54, 125, 56, earth, .51, 12);
    bloom(p, -113, 27, 58, 27, C.paper, .38, 11);
    line(p, "M-181 23C-146 57 142 60 182 22", wash(C.paper, .57), 2);
    grain(p, lip, .24); p.restore();
    line(p, lip, dark, 1.8);
    const rim = oval(0, 0, 183, 27), bed = oval(0, 1, 172, 22);
    fill(p, rim, mix(clay, C.paper, .6)); line(p, rim, dark, 1.9);
    fill(p, bed, rich ? dark : mix(ochre, C.paper, .48)); line(p, bed, earth, 1.7);
    p.clip(bed);
    for (let j = 0; j < 700; j++) {
      const x = (r() - .5) * 340, y = (r() - .5) * 45;
      const s = .5 + (rich ? 4.6 : 2.7) * r();
      const dirt = `M${x - s} ${y}l${s} ${-s * r()}l${s} ${s * .74}l${-s * r()} ${s}Z`;
      fill(p, dirt, wash([C.paper, earth, dark, ochre][j % 4], j % 4 ? .42 : .21));
    }
    if (!rich) line(p, "M-150 -16l31 13l14 -2l23 25M-119 -3l-30 26M103 32l-16 -25l26 -14l4 -13M87 7l-29 -17", earth, 1.4);
    grain(p, bed, .36);
  })), -189, -36, 379, 211);
}

// Leaves unfurl one node at a time from the tip. Let only the small
// terminal leaves reach the measured height, even when the stem nods.
const sap = mix(C.ok, C.energy, .32), shade = mix(C.ok, C.ink, .51);

function leaf(c: Pen, side: number, angle: number, size: number, yellow: boolean) {
  if (size < .01) return;
  c.save(); c.scale(side * size, size); c.rotate(angle);
  c.drawImage(cached("leaf-" + yellow, () => plate(75, 43, p => {
    p.translate(3, 25);
    const blade = new Path2D("M1 0C4 -22 28 -23 52 -12Q60 -8 68 -12C52 15 17 24 1 0Z");
    fill(p, blade, mix(sap, C.paper, .18));
    p.save(); p.clip(blade);
    bloom(p, 18, 1, 27, 16, C.ok, .72, 41);
    bloom(p, 54, -11, 29, 21, yellow ? C.energy : C.ok, .64, 37);
    fill(p, "M1 0Q36 1 68 -12V24H0Z", wash(shade, .28));
    for (let x = 9; x <= 55; x += 8) line(p, `M${x} ${-x * x / 400}q8 -5 11 -15m-11 15q9 2 14 14`, wash(C.paper, .51), .93);
    grain(p, blade, .29); p.restore();
    line(p, blade, shade, 1.54);
    line(p, "M-2 0Q34 1 63 -10", mix(C.energy, C.paper, .66), 1.53);
  })), -3, -25, 75, 43);
  c.restore();
}

export function seedling(c: Pen, t: number, i: number, h: number, k: number) {
  if (!k) return;
  const top = (h - 19) * k, side = i % 2 ? 1 : -1;
  const bow = (v: number) => side * (6 + i) * Math.sin(v * (5 + i * .6)) + v * ((i - 2) * 5 + 3.4 * Math.sin(t * 1.7 + .8 * i));
  const stem = new Path2D();
  for (let j = 0; j <= 24; j++) {
    const y = top * j / 24;
    stem.lineTo(bow(y / h), -y);
  }
  line(c, stem, shade, 6.4); line(c, stem, sap, 3.6);
  line(c, stem, wash(C.paper, .62), 1.2);
  const nodes = Math.max(1, Math.floor((h - 10) / 40));
  for (let j = 0; j < nodes; j++) {
    const y = (h - 30) * (j + .45 + .18 * Math.cos(4 * i + j * 1.2)) / nodes;
    const node = Math.min(1, Math.max(0, (top - y) / 28));
    c.save(); c.translate(bow(y / h), -y);
    leaf(c, side * (j % 2 ? 1 : -1), -1.08 + .95 * node + .33 * Math.sin(4 * i + j * 9) + .08 * Math.sin(t * 1.86 + i + j), node * (.76 + .12 * Math.sin(i * 4 + j)), i % 3 === 2);
    c.restore();
  }
  c.save(); c.translate(bow(top / h), -top);
  const open = Math.min(1, k * 3);
  leaf(c, -side, -.48 - .6 * (1 - open) + .06 * Math.cos(i * 5 + t * 1.5), .46 * open, true);
  leaf(c, side, -.12 + .22 * Math.cos(5 * i), .49 * open, false);
  c.restore();
}
