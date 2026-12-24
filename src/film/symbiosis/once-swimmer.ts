// The gut and its flagellates. For the proportions of Monocercomonoides
// exilis see Karnkowska et al. (2019), fig. 1, doi:10.1093/molbev/msz147.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, bacterium, nucleus } from "../cells";
import { blue, oval } from "../cells-art";
import { C, cached, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos } = Math;
const sea = mix(C.membrane, C.ok, .61);
const dark = mix(sea, C.ink, .53);
const pink = mix(C.selfish, C.paper, .63);

function lumen(c: Pen) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const r = brushRandom(91);
  for (let i = 0; i < 21; i++) bloom(c, 960 * r(), 540 * r(), 90 + 130 * r(), 60 + 50 * r(),
    i % 3 ? sea : C.energy, .064, i + 170);
  for (const side of [-1, 1]) {
    c.save(); c.translate(480, 270); c.scale(side, side);
    const y = (x: number) => 281 - 91 * cos(x / 154 + 2.81 * side) - .16 * x;
    for (let x = -570; x < 580; x += 24) bloom(c, x, y(x) + 70, 76, 129, pink, .42, x + 800);
    for (let x = -565; x < 566; x += 63) {
      c.save(); c.translate(x, y(x) + 63);
      c.rotate(Math.atan((y(x + 8) - y(x - 8)) / 16));
      animalCell(c, 0, 0, 170, { shape: "gut", t: r() * 6, cut: .14 });
      c.restore();
    }
    for (let x = -546; x < 580; x += 57) bloom(c, x, y(x) + 49, 117, 114, pink, .32, x + 612);
    c.restore();
  }
  for (let i = 0; i < 230; i++) dot(c, 960 * r(), 540 * r(), .6 + 1.68 * r(), wash(dark, .13));
}

const body = new Path2D(`M-121-12C-117-59-69-91-14-89C49-87 86-58 118-12
  Q123-5 133 0Q120 6 116 15C98 63 35 89-31 78C-95 68-129 28-121-12Z`);

function cytoplasm(c: Pen) {
  c.translate(140, 96);
  const r = brushRandom(594);
  fill(c, body, mix(C.paper, sea, .13));
  c.save(); c.clip(body);
  bloom(c, -63, 49, 97, 74, C.membrane, .33, 91);
  bloom(c, 86, 34, 108, 102, sea, .61, 5);
  bloom(c, -27, -86, 103, 46, sea, .32, 62);
  bloom(c, -44, -38, 113, 63, C.card, .76, 25);
  line(c, body, wash(dark, .12), 26);
  for (let i = 0; i < 1300; i++) {
    const x = 243 * r() - 121, y = 178 * r() - 89;
    dot(c, x, y, .29 + 1.48 * r() ** 3, wash(i % 4 ? dark : C.card, .11 + .35 * r()));
  }
  // Small vesicles and refractile food vacuoles in the posterior half.
  for (const [x, y, size] of [[51, 34, 21], [6, 54, 8], [85, 12, 7], [24, -59, 10], [-93, 12, 5], [14, 28, 6]]) {
    const v = oval(x, y, size, .9 * size, -.46);
    fill(c, v, wash(C.paper, .44));
    line(c, v, wash(dark, .57), 1.2);
    for (let i = 0; i < size; i++) dot(c, x + size * (r() - .5), y + size * (r() - .5), .8 + 1.46 * r(), wash(dark, .44));
  }
  for (let i = 0; i < 11; i++) line(c, `M${-104 + 4 * i} 25q53 ${85 - 4 * i} 173 ${30 - 3 * i}`, wash(dark, .43), .59);
  grain(c, body, .45);
  line(c, body, wash(sea, .4), 13);
  line(c, body, C.paper, 7);
  c.restore();
  line(c, body, dark, 3.4);
  line(c, body, C.water, 1.2);
}

// Three anterior flagella. A fourth runs back along the cell and trails it.
// A travelling bend propagates out from each fixed attachment.
function whips(c: Pen, t: number, fold: number) {
  for (let j = 0; j < 4; j++) {
    const wave = new Path2D(), trailing = j === 3;
    let x = trailing ? 113 : -120, y = trailing ? 33 : -8 + 4 * (j - 1);
    wave.moveTo(-120, -6);
    if (trailing) wave.bezierCurveTo(-133, 61, 27, 137, x, y);
    // Integrate the local angle so that a beat bends the filament without stretching it.
    const step = [154, 190, 166, 208][j] * (1 - .59 * fold) / 64;
    for (let i = 0; i < 64; i++) {
      const u = i / 64;
      const heading = trailing ? .28 - .93 * (1 - u) ** 9 : Math.PI - .09 - (j - 1) * .74;
      const angle = heading + (.44 + .51 * u) * sin(8.7 * u - 3.8 * t + 2 * j);
      x += step * cos(angle);
      y += step * sin(angle);
      wave.lineTo(x, y);
    }
    line(c, wave, dark, 3.2 + fold);
    line(c, wave, mix(C.water, sea, .26), 1.5);
  }
}

/** The same swimmer in the lumen, in the comparison, and at the end of its branch. */
export function swimmer(c: Pen, x: number, y: number, length: number, t: number, angle: number, relative = 0) {
  c.save();
  c.translate(x, y); c.rotate(angle);
  const scale = length / 254;
  c.scale(scale, scale * (1 + .017 * sin(t * 3) + [0, -.24, .22][relative]));
  whips(c, t, Math.min(1, Math.max(0, 1.78 - 1.1 * scale)));
  c.drawImage(cached("body", () => plate(280, 192, cytoplasm)), -140, -96, 280, 192);
  if (relative) {
    fill(c, body, wash(relative === 1 ? C.membrane : C.ok, .17));
  } else {
    // The rigid axostyle extends a little beyond the cell.
    line(c, "M-115-11Q-38 27 150 1", wash(blue, .64), 5);
    line(c, "M-115-11Q-38 27 150 1", C.water, 2.1);
  }
  nucleus(c, -55, -17, 75, { t });
  c.restore();
}

/** Leave a pale strip of the gut lining under the tree when the water clears. */
export function gut(c: Pen, t: number, clear: number) {
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - .72 * clear, () => c.drawImage(cached("gut", () => plate(960, 540, lumen)), 0, 0, 960, 540));
  faded(c, 1 - clear, () => {
    for (let j = 0; j < 21; j++) {
      const x = 1070 - (93 * j + t * (11 + 6 * cos(j))) % 1160;
      const y = 59 + 410 * (.5 + .47 * sin(j * 11.8)) + 9 * sin(j + t * 1.67);
      bacterium(c, x, y, 37 + 22 * cos(j * 7), { t, cut: 0, colour: C.machine, alpha: .19, angle: j + .33 * sin(t + j) });
    }
    faded(c, .51, () => {
      swimmer(c, 195 - 19 * t, 438 + 10 * cos(t), 126, t + 1, -.39);
      swimmer(c, 962 - 18 * t, 134 - 8 * t + 6 * sin(t), 110, t + 4, .39);
    });
    for (let i = 0; i < 75; i++) {
      const x = 970 - (i * 143.2 + t * (21 + 7 * sin(i))) % 970;
      dot(c, x, lerp(21, 511, .5 + .5 * cos(i * 7.7)) + 8 * sin(i + t), 1.6 + .94 * cos(i), wash(C.card, .72));
    }
  });
}
