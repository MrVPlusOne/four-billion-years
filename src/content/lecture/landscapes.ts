import { C, arrow, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, type Pen } from "../../sims/illustration";

const sea = mix(C.membrane, C.ok, .3);
const forest = mix(C.ok, C.ink, .46);
const umber = mix(C.energy, C.ink, .62);

// Irregular patches of ink stay tied to coastlines and ridges between beats.
function water(c: Pen, outline: Path2D) {
  c.save();
  c.clip(outline);
  fill(c, outline, mix(sea, C.paper, .78));
  bloom(c, 107, 200, 178, 142, sea, .33, 26);
  bloom(c, 384, 83, 128, 80, C.membrane, .27, 37);
  bloom(c, 340, 163, 192, 67, C.paper, .65, 83);
  const rand = brushRandom(372);
  for (let i = 0; i < 160; i++) {
    const x = rand() * 520, y = rand() * 280, w = 7 + 35 * rand();
    line(c, `M${x} ${y}q${w / 2} -2 ${w} 0`, wash(i % 4 ? C.paper : sea, .62), .7);
  }
  grain(c, outline, .53);
  c.restore();
}

/** A storm, a seafloor vent and the same individual molecule to follow. */
export function ocean(c: Pen, focus: string) {
  const rand = brushRandom(331);
  for (let i = 0; i < 9; i++) bloom(c, 123 + i * 32, 35 + 6 * Math.sin(i), 70, 22, C.machine, .19, i + 23);
  const horizon = "M15 89Q53 69 91 82T178 76T268 81T368 75T502 81";
  const body = new Path2D(horizon + "Q520 201 468 234T188 261Q33 266 13 199Z");
  water(c, body);
  line(c, horizon, sea, 2);
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(0, 4 + 4 * i);
    line(c, horizon, wash(sea, .55), .9);
    c.restore();
  }
  const flash = "M165 13L141 39L152 39L123 63L134 62L116 83M144 38L115 41L95 56";
  line(c, flash, C.paper, 5);
  line(c, flash, umber, 2);
  line(c, flash, C.energy, 1.2);
  const rock = new Path2D("M238 252Q317 233 349 193L371 186L383 161L400 164L408 189Q430 208 472 218L449 241Q382 270 238 252Z");
  fill(c, rock, "#d2c6aa");
  c.save();
  c.clip(rock);
  bloom(c, 396, 218, 81, 54, umber, .58, 17);
  grain(c, rock, .97);
  c.restore();
  const ridges = new Path2D();
  for (let i = 0; i < 45; i++) {
    const x = 271 + 4.4 * i;
    ridges.moveTo(x, 256 - 20 * rand());
    ridges.quadraticCurveTo((x + 392) * .5, 195 + rand() * 27, 392 + (x - 392) * .45, 154);
  }
  hatch(c, rock, ridges, umber);
  line(c, rock, C.inkSoft, 1.6);
  for (let i = 0; i < 8; i++) bloom(c, 392 + Math.sin(i) * 9, 159 - i * 6, 8 + i * 2, 9, C.machine, .29, 95 + i);
  for (let i = 0; i < 16; i++) {
    const x = i ? 42 + rand() * 295 : 180, y = i ? 106 + rand() * 111 : 163;
    if (i && Math.hypot(x - 180, y - 163) < 38) continue;
    c.save();
    c.translate(x, y);
    c.rotate(5 * rand());
    line(c, "M-10 5L0 0L7 6", C.inkSoft, 1.5);
    dot(c, 0, 0, 5.4, C.inkSoft);
    dot(c, 0, 0, 4, i % 2 ? C.paper : C.energy);
    dot(c, -9, 5, 3.7, C.membrane);
    dot(c, 8, 7, 2.8, C.selfish);
    c.restore();
  }
  if (focus) {
    const ring = new Path2D();
    ring.arc(180, 163, 22, 0, 2 * Math.PI);
    line(c, ring, C.paper, 5);
    line(c, ring, C.selfish, 2.4);
  }
}

export function hills(c: Pen, mark: string) {
  const low = mark === "shallow" || mark === "drift";
  const v = low ? 148 : 222;
  const ridge = `M12 224C59 224 63 112 127 112S188 ${v} 247 ${v}S309 46 383 46S449 224 508 224`;
  const land = new Path2D(ridge + "Q407 254 288 242T12 224Z");
  fill(c, land, "#e1ebdc");
  c.save();
  c.clip(land);
  for (const [x, y, size] of [[127, 111, 86], [383, 45, 131]]) {
    bloom(c, x + 31, y + 35, size * .82, 124, forest, .78, 75);
    bloom(c, x - 47, y + 72, 77, 98, C.ok, .48, 13);
    bloom(c, x - 39, y + 5, 73, 73, C.energy, .25, 102);
    const rnd = brushRandom(x);
    for (let i = 0; i < 31; i++) {
      const a = i * 2.7;
      line(c, `M${x + a} ${y + a * .46}q${12 + rnd() * 15} 32 ${52 + rnd() * 18} ${109 + rnd() * 70}`, wash(C.ink, .49), .76);
    }
  }
  bloom(c, 257, 242, 254, 46, C.paper, .95, 33);
  grain(c, land, .6);
  c.restore();
  line(c, ridge, forest, 2.1);
  if (mark === "height") arrow(c, 383, 213, 383, 53, C.ink, 3);
  if (mark === "contest") {
    dot(c, 72, 143, 8, C.membrane);
    dot(c, 122, 103, 8, C.selfish);
    arrow(c, 131, 90, 161, 105, C.selfish, 3);
  }
  if (mark === "valley") arrow(c, 246, 142, 246, 209, C.selfish, 3);
  if (mark === "leap" || mark === "drift") {
    const path = mark === "leap" ? "M127 101Q225 -19 351 42" : "M127 103Q195 133 248 138T351 51";
    c.save();
    c.setLineDash([5, 7]);
    line(c, path, C.selfish, 3);
    c.restore();
    arrow(c, 347, mark === "leap" ? 40 : 56, 360, 43, C.selfish, 3);
  }
}

export function city(c: Pen, mark: string) {
  const random = brushRandom(28);
  const bend = "M5 125L145 128Q185 129 193 174Q200 212 240 216L291 215Q331 211 335 173Q337 130 385 128L515 120";
  for (let i = 0; i < 17; i++) {
    const x = 14 + i * 30;
    for (let y = 24; y < 249; y += 33) {
      if (x > 174 && x < 345 && y < 234 || y > 82 && y < 145) continue;
      c.save();
      c.translate(x + 3 * random(), y + 3 * random());
      c.rotate(random() * .16 - .08);
      const w = 10 + random() * 11, h = 13 + random() * 14;
      const roof = new Path2D(`M0 0h${w}v${h}h${-w}Z`);
      fill(c, roof, mix(C.paper, random() < .57 ? C.selfish : umber, .15 + .2 * random()));
      grain(c, roof, .7);
      line(c, roof, umber, 1);
      line(c, `M0 0L${w / 2} 5V${h - 5}L0 ${h}M${w} 0l${-w / 2} 5`, umber, .7);
      for (let q = 5; q < h - 3; q += 3) line(c, `M${w / 2} ${q}l${w / 2} -2`, umber, .6);
      c.restore();
    }
  }
  const river = "M283 10C213 57 303 104 262 174";
  line(c, river, "#e0e8d3", 71);
  if (mark === "river") {
    line(c, river, sea, 42);
    line(c, river, "#adcfce", 38);
    for (let i = 0; i < 6; i++) {
      c.save(); c.translate(i * 4 - 11, 0);
      line(c, river, wash(C.paper, .74), 1); c.restore();
    }
  }
  for (let i = 0; i < 37; i++) {
    const x = 221 + 98 * random(), y = 22 + 154 * random();
    if (x > 234 && x < 295) continue;
    bloom(c, x, y, 9, 7, forest, .56, i + 2);
    line(c, `M${x - 4} ${y}q3 -8 10 -1`, forest, .86);
  }
  line(c, bend, C.inkSoft, 15);
  line(c, bend, "#ecd4a3", 12);
  line(c, bend, umber, 1.1);
  if (mark === "shortcut") arrow(c, 137, 128, 382, 128, C.selfish, 3.3);
}

export function island(c: Pen, mark: string) {
  water(c, new Path2D("M22 150Q43 27 233 25T494 148Q467 266 249 252T22 150Z"));
  const coast = "M91 164Q129 85 233 77T429 125Q411 168 357 184L337 173Q305 207 252 203T149 195Z";
  line(c, coast, "#8bbec0", 42);
  line(c, coast, "#f3edcf", 23);
  line(c, coast, "#b4be81", 14);
  const rand = brushRandom(229);
  const coral = new Path2D(coast);
  c.save();
  c.lineWidth = 18;
  for (let i = 0; i < 1600; i++) {
    const x = 78 + 372 * rand(), y = 62 + 158 * rand();
    if (!c.isPointInStroke(coral, 2 * x, 2 * y)) continue;
    const r = rand() * 4 + 1.3;
    dot(c, x, y, r, wash(i % 3 ? forest : C.energy, .51));
    line(c, `M${x - r} ${y}q${r} ${-r * 2} ${r * 2} 0`, wash(forest, .7), .7);
    c.lineWidth = 18;
  }
  c.restore();
  if (mark === "storm") {
    bloom(c, 217, 136, 177, 100, C.paper, .76, 81);
    for (let i = 0; i < 29; i++) {
      c.save(); c.translate(245, 135); c.scale(1.3, .81); c.rotate(i * .032);
      line(c, "M-160 94C-34 184 159 32 32 -39C-28 -69 -87 -31 -66 10", wash(i % 2 ? C.ink : C.membrane, .49), i % 4 ? 1.1 : 2.6);
      c.restore();
    }
  }
  if (mark === "survivors") {
    for (let i = 0; i < 20; i++) dot(c, 179 + i % 10 * 17, 123 + Math.floor(i / 10) * 21, 5.6, i ? C.ink : C.selfish);
  }
}
