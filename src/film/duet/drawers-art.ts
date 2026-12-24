// The cabinet seen from above. The drawer and everything in it travel together
// behind the lip of the case, even when it is opened a second time.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { worm } from "./ice-worm";

const amber = mix(C.proton, C.energy, .4);
const oak = mix(amber, C.ink, .54), dark = mix(oak, C.ink, .68);
const honey = mix(amber, C.paper, .55), brass = mix(C.energy, amber, .38);
const ivory = mix(honey, C.paper, .71);
const lid = new Path2D("M-430 -10L-379 -198Q-377 -201 -372 -201H372Q377 -201 379 -198L430 -10Z");

function box(x: number, y: number, w: number, h: number, r = 1) {
  const path = new Path2D();
  path.roundRect(x, y, w, h, r);
  return path;
}

function wood(c: Pen, path: Path2D, y: number, h: number, width: number, seed: number) {
  const rng = brushRandom(seed);
  fill(c, path, mix(oak, amber, .23));
  c.save(); c.clip(path);
  bloom(c, -width * .26, y + h * .3, width * .54, h * .64, honey, .48, seed);
  bloom(c, width * .34, y + h, width * .41, h * .97, dark, .55, seed + 21);
  bloom(c, width * .09, y + h * .74, width * .29, h * .28, amber, .55, seed + 9);
  for (let i = 0; i < h * 2; i++) {
    const x = width * (rng() - .76), v = y + h * rng(), w = width * (.15 + rng() * .67);
    line(c, `M${x} ${v}q${w * .24} ${4 * rng() - 2} ${w * .5} 0t${w * .5} ${6 * rng() - 3}`,
      wash(i % 4 ? dark : ivory, .04 + rng() * .19), .31 + rng());
  }
  grain(c, path, .42); c.restore();
  line(c, path, dark, 2);
}

function screw(c: Pen, x: number, y: number) {
  dot(c, x, y, 4.6, dark);
  dot(c, x, y - .7, 3.6, honey);
  line(c, `M${x - 2.3} ${y + 1}l4.6 -3.4`, oak, 1.4);
}

function casework() {
  return plate(870, 390, c => {
    c.translate(435, 206);
    for (const side of [-1, 1]) {
      c.save(); c.scale(side, 1);
      const foot = new Path2D("M332 145H404L399 161Q410 181 369 180T338 161Z");
      fill(c, foot, oak); line(c, foot, dark, 2);
      line(c, "M339 162H398M344 167H393", dark);
      c.restore();
    }
    wood(c, box(-418, -7, 836, 150, 5), -7, 150, 836, 5);
    wood(c, box(-427, 135, 854, 20, 4), 135, 20, 854, 32);
    line(c, "M-425 141H425", honey, 2);
    for (const side of [-1, 1]) fill(c, box(side * 201 - 196, 0, 392, 129, 3), dark);
    wood(c, lid, -201, 196, 860, 29);
    line(c, "M-400-27L-360-184H360L400-27ZM-392-33L-354-179H354L392-33Z", wash(dark, .62));
    for (const side of [-1, 1]) {
      c.save(); c.scale(side, 1);
      const corner = "M428-9H345L352-21H377Q407-19 402-51L400-71L413-70Z";
      fill(c, corner, brass); grain(c, new Path2D(corner), .42); line(c, corner, dark);
      screw(c, 365, -16); screw(c, 412, -39);
      c.restore();
    }
    wood(c, box(-432, -10, 864, 17, 3), -10, 17, 864, 24);
    line(c, "M-430-7H430", honey, 1.5);
    line(c, "M-430 2H430", dark, 2.5);
  });
}

function face(side: number) {
  return plate(392, 126, c => {
    c.translate(196, 0);
    wood(c, box(-193, 1, 386, 122, 3), 1, 122, 386, 31 + side);
    line(c, box(-181, 10, 362, 103, 2), dark, 2);
    line(c, box(-178, 13, 356, 97, 2), wash(honey, .7), 1);
    // A brass label holder with its bail hanging from two pivots.
    const mount = new Path2D("M-68 37Q-53 37-53 22H53Q53 37 68 37V59Q53 59 51 68H-51Q-53 59-68 59Z");
    fill(c, mount, brass);
    c.save(); c.clip(mount);
    bloom(c, 31, 62, 74, 25, oak, .78, 21);
    bloom(c, -18, 31, 74, 17, ivory, .66, 29);
    grain(c, mount, .57); c.restore();
    line(c, mount, dark, 1.9);
    fill(c, box(-39, 28, 78, 32), ivory);
    line(c, box(-39, 28, 78, 32), dark, 1.7);
    say(c, side < 0 ? "1" : "2", 0, 44, { size: 30, weight: 700, halo: false });
    for (const s of [-1, 1]) {
      screw(c, s * 57, 46);
      dot(c, s * 53, 64, 9, dark);
      dot(c, s * 53, 63, 6.8, brass);
    }
    const bail = "M-53 63C-53 76-43 96 0 96S53 76 53 63";
    line(c, bail, dark, 11); line(c, bail, brass, 7);
    line(c, "M-55 64C-54 73-43 94 1 94S50 76 51 64", honey, 2.2);
  });
}

// Pale dust accumulates on upward-facing edges. Web anchored in the corner.
function patina() {
  return plate(870, 219, c => {
    c.translate(435, 206);
    const rng = brushRandom(621);
    c.save(); c.clip(lid);
    for (let i = 0; i < 95; i++) {
      const y = -195 + 180 * rng();
      bloom(c, (rng() - .5) * (720 + .5 * y), y, 33 + 35 * rng(), 5 + 14 * rng(), C.dead, .31, i + 13);
    }
    bloom(c, 0, -106, 291, 51, ivory, .74, 25);
    bloom(c, 0, -106, 286, 46, ivory, .81, 73);
    c.restore();
    for (let i = 0; i < 2400; i++) {
      const y = i % 2 ? -10 - rng() ** 3 * 8 : -198 + 183 * rng();
      const x = (rng() - .5) * (848 + .47 * y);
      const radius = .33 + 1.54 * rng() ** 3;
      if (Math.abs(x) > 241 || Math.abs(y + 106) > 38) dot(c, x, y, radius, wash(ivory, .61));
    }
    c.translate(-411, -21);
    for (let i = 0; i < 7; i++) {
      const a = i * .2;
      line(c, `M0 0L${147 * Math.cos(a)} ${-107 * Math.sin(a)}`, wash(C.water, .7), .85);
      if (!i) continue;
      for (let j = 1; j < 6; j++) {
        const r = j * 24 + i;
        const strand = new Path2D();
        strand.moveTo(r * Math.cos(a), -.72 * r * Math.sin(a));
        strand.quadraticCurveTo(.86 * r * Math.cos(a - .1), -.6 * r * Math.sin(a - .1),
          (r - 1) * Math.cos(a - .2), -.72 * (r - 1) * Math.sin(a - .2));
        line(c, strand, wash(C.water, .64), .84);
      }
    }
  });
}

function tray() {
  return plate(390, 270, c => {
    c.translate(195, 0);
    wood(c, box(-188, 0, 376, 270), 0, 270, 376, 18);
    const bed = box(-174, 8, 348, 255);
    fill(c, bed, mix(ivory, honey, .51));
    c.save(); c.clip(bed);
    bloom(c, 90, 248, 185, 102, oak, .38, 78);
    bloom(c, -64, 125, 111, 93, ivory, .62, 12);
    grain(c, bed, .26); c.restore();
    line(c, bed, dark, 2.5);
    line(c, "M-183 0V265M182 0V265", honey);
  });
}

export function cabinet(c: Pen, age: number, split: number, left: number, right: number,
  contents: (side: number) => void) {
  const base = cached("chest", casework), dust = cached("dust", patina);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 485 * split, 0);
    const x = side < 0 ? 0 : 435;
    c.drawImage(base, x * base.width / 870, 0, base.width / 2, base.height, x - 435, -206, 435, 390);
    faded(c, age, () => c.drawImage(dust, x * dust.width / 870, 0, dust.width / 2, dust.height, x - 435, -206, 435, 219));
    const pull = side < 0 ? left : right;
    c.translate(side * 201, 6);
    const y = 270 * pull;
    if (pull > 0) {
      c.save(); c.clip(box(-193, 0, 386, y));
      c.translate(0, y - 270);
      c.drawImage(cached("bed", tray), -195, 0, 390, 270);
      contents(side);
      c.restore();
    }
    c.translate(0, y);
    c.drawImage(cached("face" + side, () => face(side)), -196, 0, 392, 126);
    faded(c, age, () => {
      line(c, "M-188 3Q-83-1 0 3T191 3M-52 23H49M-28 91Q0 96 27 91", wash(ivory, .75), 3.6);
    });
    c.restore();
  }
}

function bottle() {
  return plate(112, 200, c => {
    c.translate(56, 0);
    const jar = new Path2D("M-31 14H31V33C31 47 52 38 52 62V181Q52 198 0 198T-52 181V62C-52 38-31 47-31 33Z");
    fill(c, jar, mix(C.water, C.membrane, .13));
    c.save(); c.clip(jar);
    bloom(c, 46, 101, 25, 110, C.membrane, .54, 83);
    bloom(c, -35, 38, 41, 82, C.paper, .82, 11);
    grain(c, jar, .47); c.restore();
    line(c, jar, C.inkSoft, 1.9);
    line(c, "M-45 61V173Q-45 183-31 185M44 60V174M-50 182Q1 197 50 182", C.paper, 2);
    fill(c, box(-36, 13, 72, 13, 4), C.water);
    line(c, box(-36, 13, 72, 13, 4), C.inkSoft);
    line(c, "M-32 22H32M-24 29V35Q-24 42-36 47M25 30Q25 39 33 42", wash(C.membrane, .4), 1);
    line(c, "M-41 66Q-42 74-42 100M39 48Q49 55 48 65M47 105V151", wash(C.ink, .48), .84);
  });
}

const mouths = Array.from({ length: 12 }, (_, i) => ({
  x: (i % 6 - 2.5) * 57, y: 24 + 116 * Math.floor(i / 6),
}));

// Start each speck inside the actual worm, then let it fall into its own jar.
function grains() {
  const silhouette = plate(340, 168, c => worm(c, 170, 84, 349, 1.4, -.11));
  const { width, height } = silhouette, k = width / 340;
  const pixels = silhouette.getContext("2d")!.getImageData(0, 0, width, height).data;
  const rng = brushRandom(373);
  const dots = [];
  for (const [i, mouth] of mouths.entries()) {
    for (let row = 0; row < 3 + i % 3; row++) {
      const n = 8 - Math.max(0, row - 1);
      for (let j = 0; j < n; j++) {
        let q;
        do q = Math.floor(rng() * width * height); while (pixels[q * 4 + 3] < 192);
        dots.push({ x: (q % width) / k - 170, y: Math.floor(q / width) / k + 35,
          mouth, dx: (j - (n - 1) / 2) * 5.5 + rng(),
          dy: 92 - row * 5.3 - rng(),
          r: 2.62 + rng() * .33, ink: [C.paper, C.membrane, C.inkSoft, C.ok][i % 4], lag: .07 * row + .09 * rng() });
      }
    }
  }
  return dots;
}
let atoms: ReturnType<typeof grains>;

export function specimen(c: Pen, t: number, apart: number) {
  atoms ??= grains();
  const breakup = ease(apart, 0, .35), jars = ease(apart, .83, .38);
  faded(c, 1 - breakup, () => worm(c, 0, 119, 349, 1.4 + Math.min(t, 0) * .29, -.11));
  for (const { x, y } of mouths) {
    faded(c, jars, () => c.drawImage(cached("jar", bottle), x - 27, y, 54, 100));
  }

  // Form a separate queue over each mouth before the glass comes
  // into view. Only spread out once the grain clears the narrow neck.
  faded(c, breakup, () => {
    for (const a of atoms) {
      const sort = ease(apart, .12 + .36 * a.lag, .57);
      const fall = clamp((apart - 1.08 - a.lag) / .64);
      const start = -5 - 21 * a.lag;
      const inside = lerp(start, a.dy, fall * fall);
      const x = lerp(a.x, a.mouth.x + a.dx * (.51 + .49 * ease(inside, 23, 24)), sort);
      const y = lerp(a.y, a.mouth.y + inside, sort);
      dot(c, x, y, a.r, C.ink);
      dot(c, x, y, a.r - .58, a.ink);
    }
  });
  // The paper and stoppers are on the near side of the glass.
  const closed = ease(apart, 1.91, .36);
  for (const [i, { x, y }] of mouths.entries()) {
    if (i < 6) faded(c, jars, () => {
      const band = box(x - 24, y + 30, 48, 33, 2);
      fill(c, band, ivory); line(c, band, oak, 1);
      say(c, "CHONPS"[i], x, y + 46, { size: 23, weight: 670, halo: false });
    });
    faded(c, closed, () => {
      c.translate(x, y - 14 * (1 - closed));
      const stopper = "M-15 0H15L13 9H-13Z";
      fill(c, stopper, mix(oak, amber, .62)); line(c, stopper, dark);
      line(c, "M-12 2H12", honey, 1);
    });
  }
}

function page() {
  return plate(280, 250, c => {
    const sheet = new Path2D("M7 6Q120 9 243 4L274 33L272 245Q158 240 10 246Z");
    fill(c, sheet, C.paper);
    c.save(); c.clip(sheet);
    bloom(c, 28, 234, 71, 120, honey, .53, 97);
    grain(c, sheet, .12); c.restore();
    line(c, sheet, oak, 1.5);
    fill(c, "M243 4L241 36L274 33Z", honey); line(c, "M243 4L241 36L274 33Z", oak);
  });
}

export function manual(c: Pen, write: number, close = 0) {
  c.drawImage(cached("one-sheet", page), -140, 10, 280, 250);
  const print = cached("print", () => plate(248, 230, p => {
    const rng = brushRandom(19532);
    say(p, "DNA", 124, 21, { size: 25, weight: 710, halo: false });
    for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) {
      const letter = "ATGC"[Math.floor(rng() * 4)];
      say(p, letter, 22 + i * 18.5, 53 + j * 26, { size: 21, weight: 550, halo: false });
    }
  }));
  if (write > 0) {
    c.save(); c.clip(box(-125, 21, 250, write * 230));
    c.drawImage(print, -124, 21, 248, 230); c.restore();
  }
  if (close) {
    c.save(); c.translate(-136, 13); c.scale(close, 1);
    const cover = box(0, 0, 270, 242, 6);
    fill(c, cover, mix(C.membrane, dark, .49)); line(c, cover, dark, 3);
    line(c, "M19 5V236M25 6V236M36 15H256V227H36Z", honey, 2);
    grain(c, cover, .28);
    say(c, tr("说明书", "Manual"), 145, 116, { size: 38, weight: 660, color: C.paper, halo: false, alpha: ease(close, .71, .29) });
    line(c, "M99 157H191", honey, 2);
    c.restore();
  }
}

function cog(c: Pen, x: number, y: number, r: number, n: number, metal: string, angle: number) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(r / 60, r / 60 * .83);
  const wheel = new Path2D();
  for (let i = 0; i < n; i++) {
    for (const [u, d] of [[0, 52], [.16, 60], [.52, 60], [.68, 52]]) {
      const a = 2 * Math.PI * (i + u) / n;
      wheel.lineTo(d * Math.cos(a), d * Math.sin(a));
    }
  }
  wheel.closePath();
  wheel.moveTo(41, 0); wheel.arc(0, 0, 41, 0, -Math.PI * 2, true);
  c.save(); c.translate(0, 5); fill(c, wheel, oak); line(c, wheel, dark); c.restore();
  fill(c, wheel, metal); grain(c, wheel, .45); line(c, wheel, dark, 1.7);
  line(c, oval(0, 0, 49), wash(ivory, .68), 1.2);
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    line(c, "M0 0H41", dark, 9); line(c, "M0 0H42", metal, 6.6);
  }
  dot(c, 0, 0, 14, dark); dot(c, 0, 0, 12, metal); dot(c, 0, 0, 6, dark);
  c.restore();
}

export function gears() {
  return plate(344, 250, c => {
    const steel = mix(C.machine, C.dead, .5);
    cog(c, 247, 64, 57, 17, steel, .23);
    cog(c, 123, 106, 106, 26, brass, -.49);
    cog(c, 104, 184, 56, 17, steel, -.15);
    cog(c, 214, 143, 68, 19, mix(brass, honey, .35), .35);
    cog(c, 294, 191, 34, 12, brass, -.51);
    line(c, "M171 227l81-33M307 141l16-41M37 186l12 30", dark, 8);
    line(c, "M171 225l81-33M307 139l16-41M37 184l12 30", steel, 4);
    screw(c, 288, 124); screw(c, 51, 43);
  });
}
