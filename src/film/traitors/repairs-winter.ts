// A small band on the folded forearm identifies the same bat after release.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mouse } from "../development/address-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const dusk = mix(C.ink, C.membrane, .29);
const fog = mix(C.membrane, C.water, .65), copper = mix(C.proton, C.energy, .29);
const umber = mix(copper, C.ink, .68), buff = mix(C.energy, C.paper, .47);
const { sin, cos, PI } = Math;

// Siberian bat (formerly included in M. brandtii), iNaturalist, onotole,
// CC0. The muzzle, pinnae, folded flight fingers and fur boundary follow
// the 600 × 860 crop of https://www.inaturalist.org/photos/228113017.
function roost() {
  return plate(480, 780, c => {
    c.translate(-50, -16);
    const body = new Path2D(`M114 124Q160 99 211 84L258 48Q287 40 320 80
      Q384 130 422 214Q471 310 512 342Q533 378 526 433Q547 571 501 618L456 681
      Q417 725 377 739L326 741Q293 730 257 705L203 664Q169 559 119 453
      Q80 309 81 188Z`);
    fill(c, body, mix(copper, C.dead, .55));
    c.save(); c.clip(body);
    bloom(c, 424, 251, 185, 223, C.proton, .28, 246);
    bloom(c, 325, 332, 124, 245, umber, .83, 52);
    bloom(c, 298, 561, 227, 168, C.ink, .87, 28);
    bloom(c, 184, 273, 93, 203, C.ink, .92, 11);
    bloom(c, 126, 391, 74, 245, umber, .93, 4);
    bloom(c, 274, 530, 114, 232, umber, .82, 6);
    bloom(c, 448, 480, 82, 159, umber, .46, 25);
    bloom(c, 463, 244, 58, 172, buff, .56, 32);
    bloom(c, 457, 590, 71, 105, copper, .34, 3);
    fill(c, "M81 171L163 87Q257 74 282 266Q223 327 208 558L219 660L65 295Z", wash(C.ink, .68));
    fill(c, "M253 432Q403 476 486 423Q378 473 348 543L340 649L386 722Q237 709 253 432", wash(C.ink, .57));
    grain(c, body, .84);
    c.restore();
    const r = brushRandom(177), transform = c.getTransform(), underfur = mix(buff, umber, .49);
    for (let j = 0; j < 9400; j++) {
      const x = 77 + 460 * r(), y = 52 + 689 * r();
      const p = transform.transformPoint({ x, y });
      if (!c.isPointInPath(body, p.x, p.y)) continue;
      const crown = Math.atan2(y - 536, x - 316);
      const a = lerp(-1.93 + .11 * sin(x / 31), crown, ease(y, 392, 105)) + .82 * (r() - .5);
      const d = (6 + 25 * r()) * (y < 408 ? 1.36 : .77);
      const u = cos(a) * d, v = sin(a) * d;
      const pale = x > 394 || x < 127 || y < 96;
      const light = pale ? buff : underfur;
      fill(c, `M${x} ${y}q${.35 * u + 3} ${.46 * v} ${u} ${v}l${-u - 2.5} ${-v + 1}Z`,
        wash(j % 5 < 2 ? C.ink : light, .12 + r() * .56));
    }

    // The hand is folded against the flank. Leave the thumb free at its tip.
    const hand = new Path2D(`M74 182Q89 162 104 130L111 136Q117 100 137 131L150 145
      Q205 84 216 151Q238 216 204 287L214 389Q187 538 234 588L264 704
      Q251 745 211 717L176 478Q169 343 134 266L92 191Z`);
    fill(c, hand, C.ink);
    c.save(); c.clip(hand);
    bloom(c, 156, 288, 51, 239, C.machine, .41, 4);
    bloom(c, 223, 615, 34, 217, umber, .74, 6);
    fill(c, "M124 130L144 239Q219 396 197 555L225 695Q253 637 215 497L208 246Z", wash(C.dead, .21));
    line(c, "M110 117L131 223Q181 356 185 475L214 699M139 230Q194 337 192 470L224 678", C.ink, 7);
    line(c, "M117 129L136 215M161 282Q180 353 188 414L212 656M158 143Q207 88 208 175", wash(C.dead, .66), 3);
    for (let j = 0; j < 57; j++) {
      const y = 145 + r() * 501, x = 149 + .165 * (y - 158) + 14 * r();
      line(c, `M${x} ${y}q11 15 22 43`, wash(j % 2 ? C.ink : C.dead, .36), 1.5);
    }
    grain(c, hand, .73); c.restore();
    line(c, hand, C.ink, 3);
    const ear = new Path2D(`M406 727Q437 710 462 674Q481 724 508 736Q520 759 485 748Z
      M279 595Q291 561 339 547Q312 611 341 668Q315 709 279 595Z`);
    fill(c, ear, mix(C.ink, umber, .31));
    fill(c, "M290 588Q297 644 338 673Q306 704 290 588M419 722L456 697L490 744Z", wash(C.machine, .49));
    line(c, "M292 593Q313 668 337 675M445 705L477 731", C.dead, 2.6);
    grain(c, ear, .72);
    const nose = "M300 719Q331 732 373 716Q390 766 349 765Q314 752 300 719Z";
    fill(c, nose, umber);
    fill(c, "M319 733Q349 757 374 736Q366 774 339 757Z", C.ink);
    line(c, "M338 753Q353 748 361 755", C.dead, 2);
    for (let i = 0; i < 19; i++) line(c, `M${329 + 43 * r()} ${726 + 24 * r()}q32 -9 ${39 + 35 * r()} ${47 * r()}`, wash(C.paper, .47), 1.2);
  });
}

// Seen from below, banking over the trees. Spread from Ann Froschauer's
// Albino Mexican free-tailed bat exiting Bracken Bat Cave (8006847820),
// USFWS, public domain. The leading edge turns before the tips do.
function flying(c: Pen, u: number, band: -1 | 0 | 1 = 0) {
  const phase = 8 * PI * u;
  c.save();
  c.translate(821 - 665 * u, 219 - 48 * sin(PI * u * 2) + 6 * sin(phase));
  const size = .31 + .44 * sin(PI * u);
  c.scale(size, size);
  c.rotate(-PI / 2 + .78 * cos(PI * u * 2));
  for (const sign of [-1, 1]) {
    c.save(); c.scale(sign, 1);
    const a = phase + .13 * sign;
    const reach = .77 + .23 * cos(a);
    const x = 108 * reach, y = -27 + 28 * sin(a);
    const tip = x + 131 * (.75 + .25 * cos(a - .71));
    const high = -13 + 58 * sin(a - .72);
    const wrist = `M16 -38Q57 -32 ${x} ${y}`;
    const fingers = `Q${x + 45} ${y - 19} ${tip} ${high}
      Q${tip - 67} ${high + 14} ${x + 16} ${y + 79}Q${x * .65} ${y + 62} 19 94L10 -29Z`;
    fill(c, wrist + fingers, dusk);
    line(c, wrist + fingers, C.ink, 2);
    line(c, `M${x + 16} ${y + 79}L${x} ${y}L61 68M${x} ${y}L${tip} ${high}`, wash(C.machine, .74), 1.7);
    line(c, wrist, C.ink, 5);
    line(c, wrist, wash(buff, .52), 1.3);
    if (sign === band) {
      line(c, `M${x - 8} ${y - 11}l-4 21`, C.energy, 19);
      line(c, `M${x - 8} ${y - 11}l-4 21`, dusk, 3);
    }
    c.restore();
  }
  fill(c, "M-18-56Q-26-65-22-83L-9-73Q0-77 9-73L22-83Q26-72 18-55C32-21 24 23 18 42L18 93L0 108L-21 91L-18 43Q-35 2-18-56Z", C.ink);
  line(c, "M-13-52Q-21-24-11 29M-15 55L-11 76", umber, 7);
  c.restore();
}

function valley(cold: boolean) {
  return plate(960, 540, c => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    const r = brushRandom(182);
    const sun = cold ? C.water : mix(C.energy, C.paper, .42);
    bloom(c, 315, 73, 729, 289, C.machine, .69, 45);
    bloom(c, 645, 237, 573, 201, sun, .82, 4);
    bloom(c, 486, 214, 360, 108, cold ? C.paper : C.proton, .26, 6);
    dot(c, 620, 195, 70, C.paper);
    for (let j = 0; j < 26; j++) bloom(c, r() * 960, 105 + 151 * r(), 106 + 116 * r(), 3 + 12 * r(), sun, .34, 35 + j);
    for (let i = 0; i < 4; i++) {
      const ridge = new Path2D(), colour = mix(dusk, fog, .85 - .205 * i);
      for (let x = -10; x < 980; x += 3) {
        const y = 248 + 70 * i + 42 * sin(.008 * x + 2 * i + 2.5) + 12 * cos(.024 * x + i) - r() * 4;
        ridge.lineTo(x, y);
        if (i > 0 && r() < .62) {
          const h = (9 + 21 * r() ** 3) * i;
          const fir = new Path2D();
          fir.moveTo(x, y - h);
          for (let j = 0; j < 15; j++) {
            const w = h * (.06 + j * .01) * (.51 + r() * .59);
            const v = y - h + j * h / 14;
            fir.lineTo(x - w, v); fir.lineTo(x, v - 3); fir.lineTo(x + w, v);
          }
          line(c, fir, colour, 1.8 * i);
        }
      }
      ridge.lineTo(971, 545); ridge.lineTo(-10, 545);
      fill(c, ridge, colour);
      c.save(); c.clip(ridge);
      for (let j = 0; j < 10; j++) bloom(c, 958 * r(), 289 + 58 * i + 26 * r(), 172, 28, sun, .15, j + 41);
      c.restore();
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .22);
  });
}

function cave() {
  return plate(960, 540, c => {
    const rock = new Path2D(`M-4 -5H968V104L879 69L833 77L787 67L717 98L699 85L666 99L611 78L584 81
      L552 111L508 126L449 104L417 142L409 217L391 256L421 302L436 353L541 354L584 336
      L654 319L704 317L827 318L882 301L966 297V547H-4Z`);
    fill(c, rock, dusk);
    c.save(); c.clip(rock);
    bloom(c, 212, 193, 235, 173, C.machine, .98, 7);
    bloom(c, 346, 211, 162, 179, fog, .86, 29);
    bloom(c, 587, 98, 407, 62, C.machine, .64, 14);
    bloom(c, 102, 505, 689, 143, C.ink, .8, 48);
    bloom(c, 257, 222, 162, 159, fog, .59, 123);
    const r = brushRandom(911);
    for (let j = 0; j < 110; j++) {
      const x = r() * 966, y = 35 + r() * 366;
      const dark = j % 3 ? C.ink : C.water;
      line(c, `M${x} ${y}l${-6 - 52 * r()} -27l${-32 - 67 * r()} 15`, wash(dark, .09 * r()), 1 + 18 * r());
    }
    for (const d of ["M0 0H960L892 43L825 26L659 67L613 41L526 80L384 55L325 77L274 64L246 107L202 113L182 76L163 84L63 93L0 160Z",
      "M0 115L69 123L153 56L105 179L64 238L72 297L36 333L137 389H0Z",
      "M352 92L481 68L408 127L380 217L334 240L367 181Z",
      "M452 352L620 342L685 337L860 314L963 286V328L886 340L764 329L690 358L578 351Z"]) {
      fill(c, d, wash(C.ink, .54)); line(c, d, wash(fog, .47), 1.6);
    }
    for (let j = 0; j < 44; j++) {
      const x = 36 + j * 8;
      line(c, `M${x} ${77 + r() * 21}l21 -43`, wash(fog, .28 * r()), 1.2);
    }
    grain(c, rock, .38);
    c.restore();
    line(c, "M541 354L584 336L654 319L704 317L827 318L882 301L960 297", C.water, 5);
  });
}

// Gloved fingers support the animal without covering its band.
function hold(c: Pen, k: number) {
  faded(c, k, () => {
    c.translate(-74 * (1 - k), 0);
    const glove = new Path2D("M-352 89L-171 18Q-137-23-103-36L69-12Q98-5 94 21Q92 43 42 48L-83 85L-195 191Z");
    fill(c, glove, mix(C.paper, C.machine, .25));
    line(c, glove, umber, 4);
    line(c, "M-155 8Q-119 2-68 15L44 28M-129 42L-68 59M-222 47L-168 135", C.inkSoft, 3);
  });
}

function folded(c: Pen, t: number, band: number) {
  c.save();
  c.rotate(-.09 + .013 * sin(t * 2));
  const k = .269 + .004 * sin(t * 3);
  c.scale(k, k);
  c.drawImage(cached("roost", roost), -240, -390, 480, 780);
  faded(c, band, () => {
    c.translate(-107 - 161 * (1 - band), 46);
    c.rotate(-.14);
    const metal = "M-65-25Q0-39 65-25V25Q0 44-65 25Z";
    fill(c, metal, C.energy); line(c, metal, umber, 8);
    line(c, "M-54-13Q0-25 54-14", C.paper, 10);
    line(c, "M-10-20V28M10-20V28", dusk, 8);
  });
  c.restore();
}

export function winter(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("goodenough", zh, en);
  const flight = at("会飞的蝙蝠", "Bats can fly"), bat = at("有一只小蝙蝠", "One little bat");
  const small = at("比老鼠还轻", "lighter than a mouse"), ring = at("戴上小环", "was given a ring");
  const release = at("放走了", "and let go"), later = at("四十一年以后", "Forty-one years later");
  const caught = at("它又被抓到", "it was caught again"), alive = at("还活着", "still alive");
  const close = ease(t, bat, .56), fly = ease(t, release, .36), back = ease(t, caught, .5);
  const winter = ease(t, later, .58);
  c.drawImage(cached("dawn", () => valley(false)), 0, 0, 960, 540);
  if (close < 1) flying(c, clamp((t - flight) / (bat - flight + .7)));
  faded(c, close, () => {
    c.drawImage(cached("snowday", () => valley(true)), 0, 0, 960, 540);
    c.drawImage(cached("cave", cave), 0, 0, 960, 540);
    const move = clamp((t - release) / Math.max(1.21, caught - release));
    faded(c, fly * (1 - back), () => {
      // Fly out over the valley and return to the same gloved hand.
      const out = move < .58;
      const u = out ? move / .58 : (move - .58) / .42;
      c.translate(out ? 964 : 83, 44); c.scale(out ? -.88 : .88, .88);
      // Mirroring the flight also mirrors which wing is the banded one.
      faded(c, out ? 1 - ease(u, .78, .22) : ease(u, 0, .25), () => flying(c, u, out ? -1 : 1));
    });
    faded(c, 1 - fly + back, () => {
      c.translate(239 + 15 * sin(t) * ease(t, alive), 198 + 54 * back);
      c.scale(1 + .51 * back, 1 + .51 * back);
      hold(c, Math.max(ease(t, ring - .18), back));
      folded(c, t, ease(t, ring, .48));
    });
    const label = { size: 40, weight: 680, color: C.paper, halo: false };
    faded(c, ease(t, small, .35) * (1 - fly), () => {
      mouse(c, t, 702, 260, .92, 0);
      say(c, tr("7 克", "7 g"), 240, 401, label);
      say(c, tr("20 克", "20 g"), 702, 401, label);
    });
    say(c, tr("41 年后", "41 years later"), 643, 407, { ...label, size: 46, alpha: winter });
  });
}
