// A red wood ant, Formica rufa. The plates of the cuticle, their dark and
// light fields, and the near legs follow Philipp Hoenle's photograph (CC0).
// https://www.inaturalist.org/photos/284616165, reduced to 1000 × 675.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const rust = mix(C.proton, C.selfish, .5), red = mix(rust, C.ink, .49);
const shell = mix(C.selfish, C.ink, .79), dark = mix(C.ink, "#000000", .53);
const honey = mix(C.energy, C.paper, .55), sky = mix(C.water, C.machine, .27);
const { sin, cos, PI } = Math;

function carapace() {
  return cached("wood ant", () => plate(580, 240, c => {
    c.translate(-190, -120);
    const head = "M243 219Q285 191 304 213Q331 236 323 268Q308 293 271 312L218 332Q198 317 217 286L231 254Q226 239 243 219Z";
    const chest = "M313 235L325 202C339 157 378 146 422 152Q460 158 484 181C509 194 505 213 519 229L520 259Q488 265 460 285Q438 284 412 267Q383 287 357 269L312 246Z";
    const waist = "M511 252L521 229Q519 181 526 180Q545 198 550 229L570 238L558 250Q534 256 511 252Z";
    const gaster = "M552 231C544 173 566 141 618 137Q686 139 726 174C770 210 754 273 703 279Q683 280 655 271Q548 297 552 231Z";
    const paint = (d: string, colour: string, light: string, shade: string, x: number, y: number, r: number) => {
      const p = new Path2D(d);
      fill(c, p, colour);
      c.save();
      c.clip(p);
      fill(c, light, wash(sky, .19));
      bloom(c, x, y - r * .27, r * .75, r * .46, sky, .35, y - 3);
      bloom(c, x, y, r, r * .69, honey, .27, x);
      fill(c, shade, wash(dark, .68));
      bloom(c, x - .23 * r, y + 1.3 * r, r, .68 * r, rust, .37, y);
      const rand = brushRandom(x);
      for (let i = 0; i < 230; i++) {
        const u = x - 140 + rand() * 287, v = y - 60 + rand() * 185;
        line(c, `M${u} ${v}l4 -1.6`, wash(i % 3 ? dark : honey, rand() * .3), .94);
      }
      grain(c, p, .53);
      c.restore();
      line(c, d, dark, 2.2);
    };
    paint(waist, red, "M521 180L526 173L550 219Z", "M510 257L550 238L564 251Z", 529, 212, 13);
    paint(gaster, shell, "M564 166Q695 113 735 195L737 219Q683 249 592 221Q567 214 564 166",
      "M554 206Q585 242 598 228Q607 193 641 219Q688 246 708 209L712 178L745 192Q748 251 679 257L652 265L563 273Z", 641, 184, 77);
    paint(chest, red, "M324 199Q350 131 436 158L476 175L455 206Q428 184 414 203Q367 225 324 199",
      "M329 195Q391 233 434 183L429 157Q482 161 481 188L456 227L432 213Q408 232 407 266L357 265Q348 227 329 195", 380, 184, 52);
    paint(head, red, "M219 268Q265 195 305 220L323 251Q257 239 219 268",
      "M228 251Q278 193 307 214Q268 221 247 253L246 303L226 309Z", 284, 237, 32);
    fill(c, "M212 311Q229 321 244 294L246 306Q232 320 212 311M229 322L247 349L244 321", shell);
    line(c, `M241 265Q246 273 240 292Q244 310 265 313M216 284Q225 305 243 297
      M324 207Q344 224 389 233Q427 239 439 204L431 155M408 265L405 234
      M417 217Q452 250 479 186M479 191Q483 226 454 232Q464 252 512 256
      M627 138Q655 163 645 262L641 273M690 151Q730 205 690 277`, dark, 3.4);
    line(c, `M238 247Q267 208 293 209M219 304L227 309L235 305M323 201Q341 152 403 152
      M416 217Q448 240 475 197M453 231Q479 224 484 187M524 188L541 215
      M561 178Q578 143 622 139M639 155Q649 172 648 224M696 158Q714 181 710 216`, wash(C.paper, .74), 1.9);
    fill(c, oval(289, 263, 14, 19, .59), dark);
    const eye = oval(289, 263, 13, 18, .59);
    c.save();
    c.clip(eye);
    bloom(c, 289, 257, 11, 10, sky, .47, 77);
    for (let i = -5; i < 6; i++) {
      for (let j = -4; j < 5; j++) dot(c, 290 + 3 * j + 1.5 * (i % 2), 262 + i * 2.7, .86, wash(dark, .62));
    }
    c.restore();
    const hair = new Path2D(), rand = brushRandom(73);
    for (let i = 0; i < 49; i++) {
      const a = -1.36 + rand() * 2.39, x = 660 + 87 * cos(a), y = 211 + 64 * sin(a);
      hair.moveTo(x - 10 * cos(a), y - 10 * sin(a));
      hair.quadraticCurveTo(x + 4, y + 3 * sin(a), x + 8 + 6 * rand(), y + 11 * sin(a));
    }
    line(c, hair, wash(shell, .5), .86);
  }));
}

// A foot sweeps back in contact with the ground, then lifts and reaches
// forward. Front and rear legs alternate with the middle leg on that side.
function leg(c: Pen, points: number[], phase: number, stride: number, far: boolean) {
  const [x, y, hip, base, knee, bend, ankle, joint, toe, sole] = points;
  const lift = Math.max(0, sin(phase)) * stride, dx = 65 * cos(phase) * stride;
  const u = knee + .42 * dx, v = bend - 26 * lift;
  const a = ankle + dx, b = joint - lift * 61, edge = far ? shell : dark;
  const cut = (d: string, w: number) => {
    line(c, d, edge, w);
    line(c, d, far ? red : mix(red, rust, .64), w * .86);
    line(c, d, wash(honey, far ? .14 : .47), w * .13);
  };
  cut(`M${x} ${y}L${hip} ${base}`, 22);
  // The swollen femur narrows into the joint. The tibia has a finer,
  // straighter profile ending in the segmented tarsus.
  c.save();
  c.translate(hip, base);
  c.rotate(Math.atan2(v - base, u - hip));
  const l = Math.hypot(u - hip, v - base);
  c.scale(l / 100, far ? .78 : 1);
  const femur = "M1 -4C23 -15 66 -5 96 -6Q106 -4 99 3C68 3 22 18 1 6Z";
  fill(c, femur, far ? red : rust);
  fill(c, "M2 2Q51 4 94 -4Q69 4 9 8Z", wash(shell, .62));
  line(c, femur, edge, 2);
  line(c, "M9 -6Q23 -10 59 -6", wash(honey, .72), 2.1);
  c.restore();
  cut(`M${u} ${v}L${a} ${b}`, 10);
  cut(`M${a} ${b}L${toe + dx} ${sole - lift * 65}l${toe > ankle ? 15 : -13} 6`, 5.8);
  for (const [i,j] of [[hip,base],[u,v],[a,b]]) dot(c, i, j, 2.6, edge);
  const foot = toe + dx, end = sole - lift * 65, sign = toe > ankle ? 1 : -1;
  line(c, `M${foot} ${end}l${sign * 14} 6l${sign * 12} 1l${sign * 9} 7m${-sign * 9} -7l${sign * 10} -3`, edge, 3.1);
  for (let k = 0; k < 8; k++) {
    const f = .4 + k * .08;
    line(c, `M${lerp(u, a, f)} ${lerp(v, b, f)}l-6 12`, wash(edge, .7), 1.1);
  }
}

function antenna(c: Pen, t: number, far: boolean, sniff: number) {
  c.save();
  c.translate(241, 264);
  c.rotate((far ? .61 : 0) + .13 * sin(t * 4 + Number(far)) - sniff * (far ? 1.11 : .88));
  const y = 52 + 24 * sin(t * 2.8);
  line(c, "M0 0Q-24 -14 -69 10", shell, 7.8);
  line(c, "M0 -1Q-24 -15 -69 9", red, 4);
  const end = `M-69 10C-113 23 -151 11 -173 ${y}`;
  line(c, end, shell, 4.6);
  c.setLineDash([1.6, 7]);
  line(c, end, wash(honey, .38), 4.3);
  c.restore();
}

function worker(c: Pen, t: number, stride: number, sniff: number) {
  const phase = 6 * t;
  leg(c, [418,252,384,247,313,204,291,329,245,369], phase + PI, stride, true);
  leg(c, [460,251,448,268,431,166,430,310,470,401], phase, stride, true);
  leg(c, [502,239,535,244,554,99,720,265,827,371], phase + PI, stride, true);
  c.save();
  c.translate(475, 241);
  c.rotate(.021 * sin(t * 2.7) - .085 * sniff);
  c.translate(-475, -241);
  antenna(c, t, true, sniff);
  c.drawImage(carapace(), 190, 120, 580, 240);
  antenna(c, t, false, sniff);
  c.restore();
  leg(c, [506,256,556,289,653,270,799,326,950,390], phase, stride, false);
  leg(c, [477,276,504,313,535,413,541,476,555,518], phase + PI, stride, false);
  leg(c, [417,269,418,292,351,288,342,385,336,442], phase, stride, false);
}

function small(c: Pen, x: number, y: number, scale: number, way: number, phase: number) {
  const step = Math.floor(phase * 12) % 12;
  const stamp = cached("forager" + step, () => plate(256, 130, p => {
    p.scale(.25, .25);
    p.translate(0, -48);
    worker(p, step * PI / 36, .92, 0);
  }));
  c.save();
  c.translate(x, y);
  c.scale(-way * scale, scale);
  c.drawImage(stamp, -475, -246, 1024, 520);
  c.restore();
}

const moss = mix(C.ok, C.energy, .56);
function litter() {
  return cached("leaf", () => plate(W, H, c => {
    c.drawImage(ground("earth"), 0, 0, W, H);
    const rand = brushRandom(822);
    for (let i = 0; i < 55; i++) {
      const x = rand() * W;
      bloom(c, x, 130 * rand(), 80 + rand() * 132, 73 + rand() * 110, [moss, C.ok, C.paper, C.energy][i % 4], .24, i + 7);
    }
    const leaf = new Path2D("M-40 112Q245 184 512 130Q743 62 990 98V594H-40Z");
    fill(c, leaf, mix(honey, C.paper, .51));
    c.clip(leaf);
    bloom(c, 139, 418, 224, 86, C.energy, .53, 39);
    bloom(c, 671, 188, 236, 67, moss, .53, 6);
    bloom(c, 649, 507, 283, 155, rust, .51, 9);
    for (let i = 0; i < 80; i++) {
      bloom(c, rand() * W, 170 + 410 * rand(), 18 + rand() * 110, 6 + rand() * 39,
        [C.paper, honey, C.proton, red][i % 4], rand() * .18, i + 1);
    }
    for (let i = 0; i < 10; i++) {
      const x = i * 161 - 276, y = 397 - x * .136;
      const vein = `M${x} ${y}q126 -35 259 -212M${x} ${y}q195 19 330 132`;
      line(c, vein, wash(red, .23), 4);
      line(c, vein, honey, 2.1);
    }
    for (let i = 0; i < 1550; i++) {
      const x = rand() * W, y = 163 + 387 * rand();
      fill(c, oval(x, y, rand() ** 4 * 6 + .48, rand() * 1.19, -.36), wash(i % 4 ? shell : C.card, .12 + rand() * .31));
    }
    line(c, "M-5 395Q510 348 977 258", wash(red, .45), 9);
    line(c, "M-5 393Q510 346 977 256", honey, 6);
    grain(c, leaf, .69);
  }));
}

function grainOfSoil(c: Pen, x: number, y: number, r: number, angle: number) {
  c.save();
  c.translate(x, y); c.rotate(angle); c.scale(r / 18, r / 18);
  const shape = "M-21 1Q-19 -12 -7 -14L9 -12Q22 -9 20 4L9 14Q-11 16 -21 1Z";
  fill(c, shape, mix(C.energy, red, .62 + .12 * sin(7 * angle)));
  fill(c, "M-17 2L-9 -11L7 -10L15 -5L-2 -4Z", honey);
  line(c, "M-11 7l4 -2M3 4l3 -1M0 10l9 -3", wash(shell, .58), 1.6);
  line(c, shape, shell, 2.1);
  c.restore();
}

export function trail(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("anthill", zh, en);
  const smell = a("脚下的气味", "the smell"), meet = a("碰到邻居", "it bumps into");
  const aside = a("就让一让", "it steps aside"), follow = a("跟一跟", "or follows");
  const many = a("几万只蚂蚁", "Tens of thousands"), age = t - m("anthill");
  const up = a("蚁丘就起来了", "and up goes");
  const near = ease(t, meet - 1.14, 1.67), pass = ease(t, aside, 1.06);
  const wide = .5 - .5 * cos(PI * clamp((t - follow) / (many - follow + .67)));
  const scent = ease(t, smell, .62);
  const carry = clamp((t - follow) / (up - follow));
  const s = lerp(lerp(.87, .448, near), .31, wide);
  const y = lerp(246, 283, near) + 78 * pass - 84 * wide;
  const x = 499 + 36 * ease(age, .4, 2.67) - 213 * near + 143 * ease(carry, .03, .66);
  // The heap and a loose grain lie on the same leaf, just beyond the
  // right edge of the close view. The worker reaches them as we pull back.
  const leaf = 1 + .21 * (1 - near) + 1.06 * (1 - wide);
  const left = -46 * ease(age, .4, 2.67) * (1 - near), top = (1 - leaf) * 249;
  c.save();
  c.translate(left, top);
  c.scale(leaf, leaf);
  c.drawImage(litter(), 0, 0, W, H);
  // The first file follows the curved margin in from the right.
  // The other two are below the close view until the pullback.
  for (const [row, height] of [184, 442, 502].entries()) {
    const way = row === 2 ? 1 : -1, scale = .065 + .008 * row;
    for (let i = 0; i < 12; i++) {
      const gap = i * 110 + 22 * sin(row * 9 + i * 32);
      const u = row ? (gap + way * (t - many) * 61 + 3000) % 1320 - 130 : 536 + gap - 61 * (t - follow);
      const v = row ? height + 13 * sin(.009 * u + row) + 6 * sin(i + t)
        : height - 56 * clamp((u - 390) / 350) + 4 * sin(i + t);
      if (left + (u - 48) * leaf > W || top + (v - 24) * leaf > H) continue;
      small(c, u, v, scale, way, i * .37 + age * 61 / (240 * scale));
    }
  }
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 7 - row; i++) {
      const j = i * 7 + row * 13;
      grainOfSoil(c, 506 + 22 * row + 34 * i + 6 * sin(j), 377 - 23 * row + 5 * sin(2 * j),
        17 + 3 * sin(8 * j), .57 * sin(j));
    }
  }
  c.restore();
  faded(c, scent * (1 - wide), () => {
    const rand = brushRandom(531), ink = mix(C.reporterA, C.ink, .37);
    // Droplets fall from the tip of the abdomen onto the trail.
    for (let i = 0; i < 6; i++) {
      const k = ((t - smell) * 1.25 + i / 6) % 1;
      const u = x - (263 + 100 * k) * s;
      const v = y + s * (-71 + 265 * k * k);
      dot(c, u, v, 7 * s, wash(ink, sin(PI * k)));
    }
    for (let i = 0; i < 150; i++) {
      const u = rand() * 1000, v = y - 70 * pass + s * (169 - .1 * (u - x) + 37 * (rand() - .5));
      const r = (rand() * 5 + 2) * s;
      dot(c, u, v + sin(i + t * 3) * 3, r + 2, wash(C.paper, .72));
      dot(c, u, v + sin(i + t * 3) * 3, r, wash(ink, .79));
    }
  });
  const place = (u: number, v: number, way: number, clock: number, stride: number, sniff = 0) => {
    c.save();
    c.translate(u, v);
    c.scale(-way * s, s);
    c.translate(-475, -294 + stride * 5 * sin(12 * clock));
    worker(c, clock, stride, sniff);
    c.restore();
  };
  const smooth = (at: number, duration: number) => {
    const u = clamp((t - at) / duration);
    return u * u * (3 - 2 * u);
  };
  const crossing = smooth(meet - .66, 1.19);
  if (crossing) place(1190 - 548 * crossing - 880 * smooth(aside + .26, 2.13), 270 - 76 * pass,
    -1, age + .38, .72 - .6 * crossing * (1 - pass));
  const step = .16 - .13 * scent + .72 * pass * (1 - ease(carry, .55, .2));
  place(x, y, 1, age, step, scent * (1 - near));
  faded(c, ease(t, follow, .48), () => {
    place(x - 955 * s + 38 * carry, y + 217 * s, 1, age + .87, .75);
    const other = 1090 - 344 * ease(carry, 0, .49);
    place(other, 219, -1, age + 1.46, .75 * (1 - ease(carry, .36, .16)));
    const first = clamp((carry - .49) / .13);
    grainOfSoil(c, lerp(other - 94, 639, first), lerp(235, 306, first * first), 19, -.3 + .51 * first);
  });
  const take = ease(carry, .42, .09), last = clamp((carry - .69) / .11);
  const gx = lerp(left + 535 * leaf, x + 302 * s, take);
  const gy = lerp(top + 296 * leaf, y + 43 * s, take);
  grainOfSoil(c, lerp(gx, 593, last), lerp(gy, 303, last * last), 21 * leaf, .29 - .61 * last);
}
