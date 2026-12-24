// The same four readers reappear on the branches of the family tree.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, mix, wash } from "../kit";
import { bacterium } from "../replicators/spiegelman-art";

const green = mix(C.ok, C.ink, .3);
const tobacco = () => cached("tobacco", () => plate(270, 298, c => {
  // The broad, slightly wavy blade in sims/tobacco.
  const blade = new Path2D("M0 0C18-5 24-21 40-25Q49-27 56-32C69-38 81-36 91-39Q112-37 121-31C142-25 158-5 182 3C159 4 148 16 129 18Q116 25 99 25C83 32 59 25 42 18Q26 12 14 4Z");
  line(c, "M132 288C135 214 149 157 132 56", green, 7);
  for (const [i, [x, y, rotation, scale]] of [
    [132, 91, -1.79, .44], [137, 113, -.69, .62], [137, 128, .6, -.65], [139, 165, -.36, .72],
    [139, 190, .34, -.76], [136, 215, .28, .72], [133, 235, -.28, -.71], [136, 209, 1.17, .41],
  ].entries()) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.scale(scale, Math.abs(scale) * 1.23);
    fill(c, blade, mix(C.ok, C.energy, i % 3 * .14));
    c.save(); c.clip(blade);
    bloom(c, 50, 16, 77, 26, green, .75, i + 25);
    bloom(c, 140, -21, 75, 23, C.energy, .38, i + 51);
    grain(c, blade, .82);
    const vein = mix(C.paper, C.energy, .22);
    for (let j = 0; j < 8; j++) for (const d of [-1, 1]) line(c, `M${14 + j * 17} -2q20 ${10 * d} 29 ${d * 35}`, wash(vein, .59), 1.4);
    line(c, "M0 0Q92 -10 181 3", vein, 3.1);
    c.restore();
    line(c, blade, green, 2.3);
    c.restore();
  }
}));

// Photinus pyralis, Commons 179780353 (CC0). Dorsal view.
const beetle = () => cached("firefly", () => plate(268, 238, c => {
  c.translate(-111, -80);
  line(c, "M191 131Q167 149 119 211M221 117Q267 77 322 89M205 156L187 176L193 193M229 191L207 219L185 215M243 202L259 245L247 272M264 133L272 104L300 98M288 162L323 152L344 166M308 184L347 180L369 199", C.ink, 4);
  const wing = new Path2D("M199 145Q214 116 252 114C278 124 345 208 345 233Q343 260 299 259C275 252 201 168 199 145Z");
  fill(c, "M281 259L344 230Q357 294 348 299Q298 288 281 259", C.energy);
  line(c, "M281 259Q298 288 348 299L344 230", C.ink, 2.5);
  fill(c, "M275 238L341 222L350 264L319 281L287 266Z", C.ink);
  for (const d of ["M179 139C174 119 218 100 243 107Q243 137 198 148Q177 150 179 139Z", wing]) {
    const path = typeof d === "string" ? new Path2D(d) : d;
    fill(c, path, d === wing ? C.ink : C.proton);
    c.save(); c.clip(path);
    bloom(c, 282, 180, 73, 55, C.membrane, .51, 5);
    bloom(c, 205, 140, 14, 21, C.paper, .46, 2);
    grain(c, path, .85);
    c.restore();
    line(c, path, C.ink, 3);
  }
  line(c, "M229 124Q280 178 332 248", C.paper, 3);
  line(c, "M203 142Q238 207 301 254M260 123L325 202", mix(C.machine, C.paper, .45), 2);
  dot(c, 203, 119, 7, C.ink);
}));

// A small silhouette traced from the profile and hair shadow in PxHere 750431.
const reader = () => cached("reader", () => plate(360, 439, c => {
  c.translate(-37, 2);
  const hair = new Path2D(`M54 418C62 259 65 114 148 43Q178 13 230 10
    Q308 5 321 90Q341 111 344 176Q332 208 373 256Q385 273 359 284
    Q354 287 363 302Q366 317 355 318Q367 331 351 338Q346 342 353 361
    Q356 389 321 384L296 378L299 415Q269 433 209 431L96 428Z`);
  fill(c, hair, mix(C.machine, C.ink, .47));
  c.save(); c.clip(hair);
  bloom(c, 137, 190, 121, 196, C.membrane, .28, 11);
  fill(c, "M280 75Q237 170 289 267Q305 315 277 381L321 392L413 382V125Z", wash(C.machine, .51));
  for (let i = 0; i < 10; i++) line(c, `M${228 + i * 4} 49Q${66 + i * 17} 152 ${93 + i * 13} 438`, wash(C.ink, .47), 1.5);
  grain(c, hair, .65);
  c.restore();
  line(c, hair, C.ink, 3);
}));

export function life(c: Pen, t: number, i: number, x: number, y: number, scale: number, glow = 0, recall = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (i === 0) {
    c.rotate(-.53 + .05 * Math.sin(t));
    bacterium(c, 222);
  } else if (i === 1) {
    c.rotate(.022 * Math.sin(t * 2));
    faded(c, recall, () => bloom(c, 0, -10, 103, 104, C.energy, .39, 27));
    c.drawImage(tobacco(), -106, -121, 212, 234);
    faded(c, recall, () => {
      line(c, "M-2 77Q11 35 0 -66M1 -41L64 -94M3 -20L-63 -67M7 9L88 -20M5 32L-94 -7M-1 52L86 80M0 70L-86 97", mix(C.energy, C.paper, .57), 2.4);
    });
  } else if (i === 2) {
    c.rotate(-.09 + .05 * Math.sin(2 * t));
    c.drawImage(beetle(), -119, -102, 237, 211);
    faded(c, glow, () => {
      bloom(c, 85, 84, 49, 44, C.energy, .52, 45);
      dot(c, 86, 81, 13, mix(C.energy, C.paper, .46));
    });
  } else {
    c.scale(-1, 1);
    c.drawImage(reader(), -90, -107, 180, 219);
  }
  c.restore();
}
