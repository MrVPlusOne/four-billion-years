import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../../sims/illustration";
import type { Moments } from "../../film";
import { C, cached, clamp, faded, lerp, mix, wash } from "../../kit";
import { dusk, honey, night, paper, rust, sediment, soot, wet } from "../art/light";
import { TH, TW } from "../tall";

const tau = Math.PI * 2;
const vermilion = "#ff4435", wine = "#551728";

function progress(t: number, a: number, b: number) {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}

export function father(c: Pen, t: number, m: Moments) {
  night(c);
  const start = m("spread");
  const open = progress(t, start - .16, start + .73);
  faded(c, progress(t, start - .22, start + .21), () => families(c, t, m));
  faded(c, 1 - progress(open, .49, .94), () => {
    const size = .062 ** open;
    c.translate(lerp(257, 105, progress(open, 0, .73)), lerp(406, 521, progress(open, 0, .73)));
    c.scale(size, size);
    c.translate(-257, -406);
    inside(c, t, m);
  });
  c.drawImage(cached("paper", () => plate(TW, TH, p => sediment(p, 412))), 0, 0, TW, TH);
}

// A house is a line of mothers. A son can leave its hearth and enter
// another one. Signed scale turns the front room to either side of the door.
type Point = [number, number];
const village = [
  { x: 157, y: 755, s: -1.11 }, { x: 280, y: 610, s: 1.14 },
  { x: 132, y: 492, s: -.9 }, { x: 366, y: 442, s: .88 },
  { x: 79, y: 325, s: -.64 }, { x: 198, y: 303, s: -.69 },
  { x: 310, y: 275, s: .67 }, { x: 436, y: 246, s: .7 },
  { x: 241, y: 154, s: .74 },
];

function crossing(from: number, to: number, ...steps: Point[]) {
  const a = village[from], b = village[to];
  const path: Point[] = [[a.x, a.y], ...steps, [b.x, b.y]];
  const lengths = [0];
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i], [u, v] = path[i - 1];
    lengths.push(lengths[i - 1] + Math.hypot(x - u, y - v));
  }
  const length = lengths[lengths.length - 1];
  function at(k: number) {
    const d = length * clamp(k);
    const i = Math.max(1, lengths.findIndex(n => n >= d));
    const f = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    return { x: lerp(path[i - 1][0], path[i][0], f), y: lerp(path[i - 1][1], path[i][1], f) };
  }
  return { from, to, path, at, length };
}

// The first crossing is seen twice, right down to the last step.
const roads = [
  crossing(0, 1, [172, 749], [189, 707], [222, 688], [248, 681], [269, 680], [281, 622]),
  crossing(1, 2, [239, 610], [205, 584], [125, 554], [125, 515]),
  crossing(1, 3, [243, 594], [199, 539], [211, 468], [304, 445], [334, 442]),
  crossing(2, 4, [160, 486], [178, 448], [180, 400], [147, 360], [93, 341]),
  crossing(2, 5, [151, 492], [215, 445], [237, 384], [221, 337]),
  crossing(3, 6, [326, 427], [284, 369], [284, 312]),
  crossing(3, 7, [332, 429], [321, 365], [366, 307], [416, 302], [427, 266]),
  crossing(5, 8, [219, 296], [238, 236], [217, 198]),
];

const nightBlue = "#081629", slate = "#547183", mist = "#8dc0c3";
function pine(c: Pen, x: number, y: number, h: number, rand: () => number) {
  c.save();
  c.translate(x, y);
  c.scale(h / 100, h / 100);
  c.rotate((rand() - .5) * .25);
  fill(c, "M-2 1Q-3 -53 0 -100L3 1", soot);
  for (let i = 0; i < 13; i++) {
    const a = .11 + i * .067, v = a * 92 - 106;
    for (const side of [-1, 1]) {
      const w = side * (3 + a * 24) * (.52 + .5 * rand());
      const bough = new Path2D();
      bough.moveTo(0, v);
      bough.quadraticCurveTo(w * .47, v + 12, w, v + 14);
      for (let j = 0; j < 9; j++) bough.lineTo(w * (1 - j / 9), v + 18 - j * 1.35 + rand() * 6);
      fill(c, bough, soot);
      if (side < 0 && i % 2) line(c, `M0 ${v}q${w * .47} 11 ${w} 14`, wash(mist, .19), .84);
    }
  }
  c.restore();
}

function slope(c: Pen) {
  const rand = brushRandom(813);
  c.fillStyle = nightBlue;
  c.fillRect(0, -160, TW, 1360);
  wet(c, 303, 191, 411, 466, "#40869b", .98);
  wet(c, 135, 190, 186, 248, mist, .82);
  for (let i = 0; i < 96; i++) bloom(c, 540 * rand(), rand() * 575 - 100, rand() * 142, rand() * 83, i % 3 ? dusk : mist, .14, 164 + i);
  wet(c, 109, 129, 90, 90, ice, .57);
  dot(c, 109, 129, 22, "#e0e6d9");
  for (let i = 0; i < 370; i++) dot(c, rand() * 540, rand() * 374 - 138, .25 + rand() ** 5 * 1.2, wash(ice, rand() * .66));
  // Broken ridges loom through the wet sky on either side of the hill.
  for (let j = 0; j < 4; j++) {
    const face = new Path2D();
    face.moveTo(0, 916);
    for (let x = 0; x < 548; x += 5) {
      const y = 230 + 62 * j - Math.abs(x - 254) * .39 + 56 * Math.sin(.025 * x + 2 * j) + 10 * rand() + 13 * Math.cos(x * .085 + j);
      face.lineTo(x, y);
      if (rand() < .4) faded(c, .12, () => pine(c, x, y, rand() * 37 + 8, rand));
    }
    face.lineTo(TW, 916);
    fill(c, face, wash(j % 2 ? nightBlue : dusk, .4 + j * .117));
    wet(c, j % 2 ? 449 : 119, 273 + 67 * j, 259, 58, mist, .31);
  }
  for (let i = village.length - 1; i >= 0; i--) {
    const { x, y, s } = village[i];
    c.save();
    c.translate(x, y);
    c.scale(s, Math.abs(s));
    wet(c, 38, -13, 181, 155, "#73a9aa", .38);
    const cliff = new Path2D("M-59 9Q-29 -8 17 -4L149 -7L184 32L244 202Q118 169 59 185L-24 141L-40 57Z");
    fill(c, cliff, nightBlue);
    c.save();
    c.clip(cliff);
    for (let j = 0; j < 80; j++) {
      const u = rand() * 235 - 55, v = rand() * 145;
      bloom(c, u, v, 12 + rand() * 41, 13 + rand() * 49, j % 3 ? soot : slate, .16, 782 + j);
      fill(c, `M${u} ${v}l${rand() * 31} -3l-14 ${9 + rand() * 38}Z`, wash(slate, .16 * rand()));
    }
    for (let j = 0; j < 5; j++) for (let k = -3; k < 8; k++) {
      const u = k * 22 + j % 2 * 11, v = 8 + j * 8;
      fill(c, `M${u} ${v}l20 -1l-1 7h-20Z`, wash(j % 2 ? slate : soot, .05 + .37 * rand()));
      line(c, `M${u} ${v}l18 -1`, wash(mist, .21 * rand()), 1.2);
    }
    c.restore();
    fill(c, "M-60 9Q-37 -14 42 -14L143 -13L180 3Q92 13 -60 9", "#274052");
    line(c, "M-55 9L35 11L148 6", wash(mist, .52), 1.4);
    for (let j = 0; j < 6; j++) pine(c, 118 + rand() * 54, rand() * 12, rand() * 118 + 53, rand);
    if (i === 8) pine(c, -49, -2, 93, rand);
    c.restore();
  }
  // Trees and masonry obscure the join between adjacent terraces.
  for (const [x, y, h] of [[54, 608, 119], [31, 643, 136], [106, 585, 78], [42, 699, 189], [398, 510, 91],
  [425, 637, 168], [505, 553, 136], [329, 377, 63], [28, 392, 74], [14, 460, 152], [212, 246, 61], [489, 375, 113]])
    pine(c, x, y, h, rand);
  // A ravine runs down to the water beneath the two nearest houses.
  wet(c, 332, 766, 154, 374, "#306977", .49);
  for (let i = 0; i < 48; i++) {
    const u = rand() * 108;
    line(c, `M${300 + u} 662q${rand() * 20} 25 ${rand() * 34} 157`, wash(mist, rand() * .13), rand() * 1.46);
  }
  fill(c, "M297 810L305 705L333 693L323 662L400 635L477 602L543 561V812Z", nightBlue);
  for (let i = 0; i < 124; i++) {
    const x = 330 + rand() * 204, y = rand() * 108 + 698 - (x - 340) * .27;
    fill(c, `M${x} ${y}l${31 * rand()} -9l-17 ${32 + rand() * 72}Z`, wash(i % 2 ? slate : soot, .4 * rand()));
  }
  for (const [x, y, h] of [[371, 746, 96], [329, 764, 106], [456, 806, 166], [399, 771, 63], [421, 813, 112]]) pine(c, x, y, h, rand);
  wet(c, 240, 804, 147, 51, slate, .62);
  fill(c, "M0 824Q173 794 541 808V1200H0Z", "#0c2133");
  for (let i = 0; i < 647; i++) {
    const u = rand() * 584 - 35, v = 817 + 385 * rand();
    line(c, `M${u} ${v}l${4 + rand() * 58} -1`, wash(i % 2 ? slate : soot, rand() * .47), rand() * 2.2);
  }
  for (const [x, y, h] of [[528, 764, 298], [472, 753, 182], [512, 850, 191], [30, 1010, 181], [4, 984, 213], [465, 1211, 184], [535, 1145, 273]]) pine(c, x, y, h, rand);
}

function bridge(c: Pen) {
  // Buttresses descend through the river mist.
  fill(c, "M167 724L197 735L201 788L225 813H160ZM263 732L269 658L330 642L337 819L231 817L251 786Z", nightBlue);
  wet(c, 277, 735, 41, 117, slate, .48);
  for (let j = 0; j < 11; j++) {
    const v = 659 + j * 13, u = 268 - 1.6 * j;
    fill(c, `M${u} ${v}h43l-7 11h-39Z`, wash(soot, .39));
    line(c, `M${u} ${v}h29`, wash(mist, .22), 1.3);
    line(c, `M${u + 11 + j % 2 * 12} ${v}v10`, wash(soot, .66), 1.7);
  }
  fill(c, "M232 819L252 775L266 766L273 743L284 739L280 709L301 712L311 671L345 693L326 815Z", wash(soot, .74));
  for (let j = 0; j < 37; j++) {
    const x = 276 + 39 * Math.sin(132 * j), y = 775 + 34 * Math.sin(83 * j);
    fill(c, `M${x} ${y}l17 -7L${x + 9} 813Z`, wash(j % 3 ? slate : soot, .13));
  }

  const arch = new Path2D("M184 709Q223 667 275 680L280 771L264 759C260 675 193 692 197 757L176 762Z");
  fill(c, arch, "#132333");
  c.save();
  c.clip(arch);
  wet(c, 220, 684, 85, 47, slate, .86);
  const rand = brushRandom(970);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) {
    const x = 175 + i * 14 + j % 2 * 7, y = 681 + j * 8;
    fill(c, `M${x} ${y}l13 -1v7h-13Z`, wash(soot, rand() * .65));
  }
  grain(c, arch, .38);
  c.restore();
  fill(c, "M193 729C210 658 269 691 272 770L260 768C260 703 222 680 193 729Z", soot);
  line(c, "M195 752C193 683 264 676 267 757", soot, 6.4);
  for (let i = 0; i < 17; i++) {
    const a = .21 + i * .165, x = 230 + 37 * Math.cos(a), y = 745 - 50 * Math.sin(a);
    line(c, `M${x} ${y}l${7 * Math.cos(a)} ${-11 * Math.sin(a)}`, wash(mist, .45), 1.24);
  }
  line(c, "M192 752C192 681 266 673 269 757", slate, 1.5);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, x = 189 + 80 * t, y = 708 - 58 * t + 30 * t * t;
    line(c, `M${x} ${y}v-14`, soot, 3.7);
    dot(c, x, y - 15, 2.17, slate);
  }
  line(c, "M184 697Q222 665 271 665M184 712Q222 679 271 680", soot, 5);
  line(c, "M184 695Q222 663 271 663M184 710Q222 677 271 678", mist, 1.27);
  line(c, "M189 709Q223 681 268 681", slate, 2.3);
}

function stairs(c: Pen, road: typeof roads[number]) {
  const scale = Math.abs(village[road.from].s), rand = brushRandom(824 + road.to);
  const front = road.from === 0;
  for (let j = road.path.length - 1; j >= 1; j--) {
    const [x, y] = road.path[j - 1], [u, v] = road.path[j];
    const n = Math.max(1, Math.round((y - v) / (5 * scale)));
    if (road.from === 0 && j >= 3 && j <= 5) continue;
    const bridge = Math.abs(x - u) > 40 && n < 10;
    if (bridge) {
      const path = `M${x} ${y}L${u} ${v}`;
      line(c, path, soot, 15 * scale);
      line(c, path, slate, 6 * scale);
      line(c, path, ice, .92 * scale);
      for (let k = 0; k <= 6; k++) line(c, `M${lerp(x, u, k / 6)} ${lerp(y, v, k / 6)}v${k % 3 ? -12 * scale : -18 * scale}`, soot, 2 * scale);
      line(c, `M${x} ${y - 12 * scale}L${u} ${v - 12 * scale}`, soot, 2 * scale);
      fill(c, `M${x} ${y + 4}L${u} ${v + 4}v24Q${(x + u) / 2} ${(y + v) / 2 - 14} ${x} ${y + 28}Z`, soot);
      continue;
    }
    const bank = 18 * scale;
    fill(c, `M${x - bank} ${y}L${u - bank} ${v}h${2 * bank}l${x - u + 8} ${y - v}l-4 24l${-2 * bank} -6Z`, "#142333");
    for (let i = n - 1; i >= 0; i--) {
      const a = lerp(x, u, i / n), b = lerp(y, v, i / n);
      const half = scale * (14 + rand() * 3) + Math.abs(u - x) / n * .52;
      fill(c, `M${a - half} ${b}h${half * 2}v${9 * scale}h${-half * 2}Z`, "#102235");
      fill(c, `M${a + half} ${b}l7 3v10l-7 -4Z`, wash(soot, .65));
      line(c, `M${a - half} ${b}l${2 * half} -.64`, wash(mist, (front ? .48 : .13) + .33 * rand()), (front ? 2.46 : 1.84) * scale);
      line(c, `M${a - half} ${b + 1}l${half * .6} -1`, wash(ice, .35), .79 * scale);
    }
  }
}

function cottage(c: Pen, i: number) {
  const rand = brushRandom(517 + i * 462);
  fill(c, "M-31 0V-76L95 -75L130 -53V-6L107 1Z", "#182b38");
  fill(c, "M107 0V-65L130 -53V-6Z", soot);
  for (let j = 0; j < 17; j++) {
    line(c, `M${-30 + 8 * j} -61v60`, wash(soot, .6), 1.7 + 1.6 * rand());
    line(c, `M${-28 + 8 * j} -61v60`, wash(mist, .1 * rand()), 1);
  }
  fill(c, "M-17 0V-53H17V0M25 -12V-51H97V-12Z", soot);
  for (const y of [0, -6, -56, -65]) line(c, `M-37 ${y}h151`, soot, 5);
  for (const x of [-26, -16, 16, 23, 99, 105]) {
    line(c, `M${x} 0v-66`, soot, 5);
    line(c, `M${x - 2} 0v-66`, wash("#d29054", .38), .92);
  }
  if (i === 1 || i === 4 || i === 6) {
    fill(c, "M77 -73L80 -130L94 -129L98 -72Z", soot);
    line(c, "M79 -121L79 -130L94 -130", mist, 1.28);
    line(c, "M83 -126L83 -94", slate, 1.2);
  }
  c.save();
  c.translate(0, -61);
  c.scale(1, [.78, 1.1, .86, 1, .66, .83, 1, .79, 1.08][i]);
  c.translate(0, 61);
  // Eaves curl up at the four corners. The tile ribs turn into fine
  // horizontal cuts as the roof goes into shadow under the ridge.
  const roof = new Path2D("M-56 -73Q-27 -67 3 -113L74 -115Q109 -69 149 -73Q134 -52 100 -55H-24Q-47 -57 -56 -73");
  fill(c, roof, soot);
  c.save();
  c.clip(roof);
  wet(c, 20, -123, 140, 71, ["#633d41", "#517489", "#566060", "#473950"][i % 4], .97);
  for (let j = -16; j <= 16; j++) {
    const x = 39 + j * 2.68, u = 39 + j * 7.35;
    line(c, `M${x} -118Q${(u + 2 * x) / 3} -79 ${u} -66`, wash(soot, .6), 3.1);
    line(c, `M${x + 1} -117Q${1 + (u + 2 * x) / 3} -79 ${u + 1} -67`, wash(mist, .23 + rand() * .38), .78);
  }
  for (let j = 0; j < 9; j++) line(c, `M-60 ${-111 + j * 5}q99 11 209 0`, wash(soot, .45), .8);
  grain(c, roof, .35);
  c.restore();
  line(c, "M-56 -73Q-27 -67 3 -113L74 -115Q109 -69 149 -73", wash(ice, .5), 1.46);
  fill(c, "M-58 -76Q-27 -58 23 -65Q112 -57 152 -76Q124 -52 80 -58L-21 -59Q-56 -64 -58 -76M-7 -121Q12 -111 84 -120L75 -110L4 -109Z", soot);
  line(c, "M-6 -120Q18 -110 84 -119M-57 -76Q-28 -58 23 -65Q115 -57 151 -76", mist, 1.21);
  line(c, "M-34 -58L115 -58", wash(honey, .41), 1);
  for (let j = -5; j <= 21; j++) {
    dot(c, j * 5, -61, 1.95, soot);
    dot(c, j * 5, -60.5, .52, slate);
  }
  if (i === 8 || i === 2 || i === 7) {
    fill(c, "M-14 -112L-3 -128Q29 -125 71 -130L81 -114Z", soot);
    line(c, "M-17 -135Q31 -122 86 -135Q69 -116 0 -126Z", slate, 1.18);
    fill(c, "M-19 -136Q27 -123 89 -136L76 -123H-7Z", soot);
    for (let j = 0; j < 9; j++) dot(c, j * 7 + 4, -119, 1.4, wash(ice, .43));
  }
  if (i === 8 || i === 3) {
    fill(c, "M4 -89L39 -123L76 -89Q33 -91 4 -89", soot);
    line(c, "M0 -89Q23 -93 39 -121Q53 -101 79 -88", mist, 1.93);
    line(c, "M17 -94Q28 -99 39 -114L55 -94H17", slate, 1.4);
  }
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? -26 : 104, -57);
    c.scale(side, 1);
    fill(c, "M-5 -5H19Q4 -4 3 13L0 10L-10 0Z", soot);
    line(c, "M1 18Q-1 0 15 0", wash(mist, .39), .96);
    c.restore();
  }
  // Threshold and a narrow landing in front of the lattice.
  fill(c, "M-35 0L107 -1L120 7H-40Z", "#233343");
  line(c, "M-38 6L113 6", slate, 1.9);
  line(c, "M-37 10L110 10", soot, 4);
}

function landscape() {
  return cached("hill", () => plate(540, 1360, c => {
    c.translate(0, 160);
    slope(c);
    bridge(c);
    for (const road of roads) stairs(c, road);
    for (let i = village.length - 1; i >= 0; i--) {
      const { x, y, s } = village[i];
      c.save();
      c.translate(x, y);
      c.scale(s, Math.abs(s));
      cottage(c, i);
      c.restore();
    }
    const rand = brushRandom(339);
    for (const [x, y, h] of [[378, 779, 141], [299, 801, 78], [325, 807, 106], [440, 737, 103], [97, 599, 91], [24, 635, 126], [11, 542, 130], [497, 443, 119], [271, 404, 65]]) {
      pine(c, x, y, h, rand);
    }
    for (let i = 0; i < 60; i++) {
      const x = 303 + rand() * 45;
      line(c, `M${x} ${653 + rand() * 19}q-14 33 -4 48t-9 71`, wash(mist, .09 * rand()), rand() * 3.52);
    }
    wet(c, 265, 806, 126, 46, slate, .61);
    for (let i = 0; i < 43; i++) bloom(c, rand() * 135 + 215, 788 + rand() * 25, rand() * 37, 5 + 12 * rand(), mist, .095, 780 + i);
    grain(c, new Path2D("M0 -160H540V1200H0Z"), .18);
  }));
}

function lanternLight(c: Pen, x: number, y: number, r: number, red: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  const bright = red ? "#ff3021" : honey;
  wet(c, 0, 0, 4.7, 4.7, red ? C.selfish : rust, .88);
  wet(c, 0, 0, 2.39, 2.6, bright, .88);
  fill(c, "M-.4 -.98H.4C1.23 -.94 1.21 .9 .4 1H-.4C-1.28 .9 -1.21 -.95 -.4 -.98", bright);
  wet(c, -.14, -.14, .98, 1.19, red ? "#ff9671" : paper, 1);
  line(c, "M-.5 -1H.5M-.48 1H.48", wine, .23);
  line(c, "M0 1.16V1.62", bright, .155);
  line(c, "M-.92 -.45Q0 -.28 .92 -.45M-.98 .21Q0 .46 .98 .21", wash(wine, .44), .077);
  c.restore();
}

function hearth(c: Pen, red: number, panes: number[], open: number, children: number, burning: number) {
  const warm = mix("#ffb02e", "#fc3423", red), hot = mix(paper, "#ff7441", red);
  const shadow = mix(rust, "#bd141c", red), level = panes.reduce((a, b) => a + b) / panes.length;
  wet(c, 55, -34, 150, 127, shadow, .74 * level);
  wet(c, 61, -40, 97, 85, warm, .51 * level);
  wet(c, 52, 8, 99, 27, warm, .58 * level);
  for (let j = 0; j < 4; j++) {
    const u = 27 + j * 17.4;
    faded(c, panes[j], () => {
      c.fillStyle = warm;
      c.fillRect(u, -48, 15.7, 33);
      wet(c, u + 6, -32, 13, 25, hot, .99);
      line(c, `M${u} -41h15M${u} -21h15M${u + 7} -48v7`, wash(soot, .63), 1.05);
      wet(c, u + 9, -26, 29, 30, warm, .37);
    });
  }
  line(c, "M23 -12H98M25 -51H98", wash(hot, level * .78), 1);
  faded(c, open, () => {
    wet(c, 0, -21, 61, 79, shadow, .83);
    wet(c, 0, -17, 42, 54, warm, .96);
    fill(c, `M-13 0V-51H${-13 + 26 * open}V0Z`, hot);
    fill(c, `M-13 0L${-13 + 26 * open} 0L${-8 + 42 * open} 18L-34 18Z`, wash(warm, .49));
    for (let j = 0; j < 4; j++) {
      line(c, `M${-14 - j * 5} ${3 + j * 4}h${(26 + 10 * j) * open}`, wash(hot, .71), 1.86);
    }
    line(c, `M${-12 + 26 * open} 0v-51`, wash(wine, .45), 1.6);
    wet(c, 0, 0, 48, 32, hot, .55);
    line(c, "M-12 -51H12V-1", warm, 1.1);
  });
  if (children > 0) {
    for (let i = 0; i < 2; i++) {
      const k = progress(children, .36 * i, .61 + .36 * i), ink = mix(honey, vermilion, red);
      faded(c, k * burning, () => {
        const x = 35 + 17 * i;
        line(c, `M${x} -47v10`, ink, .89);
        wet(c, x, -29, 21, 30, ink, .5);
        lanternLight(c, x, -31, 7 * k, red > .5);
        wet(c, x, -31, 6, 9, mix(paper, "#ff8a66", red), .88);
      });
    }
  }
}

function traveller(c: Pen, x: number, y: number, s: number, stride: number, extinguish: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, Math.abs(s));
  wet(c, 0, 1, 36, 8, soot, .85);
  wet(c, -2, -25, 34, 37, "#b66053", .52 * (1 - turn));
  const step = Math.sin(stride);
  for (const leg of [-1, 1]) {
    const u = step * leg * 9, v = -Math.max(0, leg * Math.cos(stride)) * 5;
    line(c, `M0 -16Q${u * .58 + 6} -12 ${u} ${v - 2}h5`, soot, 4.1);
  }
  c.translate(0, -1.45 * step * step);
  fill(c, `M-6 -33C-12 -39 -7 -52 1 -52Q10 -52 11 -40L6 -34L14 -26L10 -22L6 -25Q7 -17 10 -10Q1 -5 ${-17 + step * 2} -10Q-10 -28 -6 -33`, soot);
  fill(c, "M-8 -40Q-7 -51 4 -50Q-1 -51 -8 -40M-12 -12Q-6 -32 3 -33Q-3 -28 -12 -12", "#294457");
  const reach = 23 - 9 * turn;
  line(c, `M-5 -32L4 -27L${reach} -32`, soot, 5.2);
  line(c, "M-8 -45Q-4 -59 6 -49L11 -41M-10 -29L-16 -11", slate, 1.26);
  const swing = 2.2 * Math.cos(stride * .53);
  // Once out, the lantern still hangs from his stick, cold paper on a wire.
  faded(c, extinguish, () => {
    line(c, `M${reach} -32l${swing} 7`, slate, 1);
    fill(c, `M${reach + swing - 4} -25h8q5 8 0 16h-8q-5 -8 0 -16`, "#1d2f40");
    line(c, `M${reach + swing - 4} -25h8q5 8 0 16h-8q-5 -8 0 -16`, slate, .9);
  });
  faded(c, 1 - extinguish, () => {
    line(c, `M8 -43L6 -34L9 -28L${reach} -32`, vermilion, 1.22);
    line(c, `M${reach} -32l${swing} 7`, soot, 1.27);
    wet(c, 16, -4, 39, 12, vermilion, .57);
    lanternLight(c, reach + swing, -17, 9.6 * (1 - .83 * extinguish), true);
  });
  c.restore();
}

// Air hangs low across the gorge. On the second crossing the reflections
// below the dark house are the last light in that part of the water.
function nightAir(c: Pen, t: number, light: number, red: number, fever: number) {
  const veil = cached("mist", () => plate(275, 71, p => {
    const rand = brushRandom(399);
    for (let i = 0; i < 35; i++) {
      const x = 49 + rand() * 175;
      bloom(p, x, 25 + rand() * 24, 15 + rand() * 45, 4 + rand() * 14, mist, .063, 211 + i);
    }
    p.globalCompositeOperation = "source-atop";
    grain(p, new Path2D("M0 0H275V71H0Z"), .11);
  }));
  for (const [x, y] of [[-143, 327], [203, 278], [-55, 536], [291, 665], [69, 802], [-101, 945]]) {
    faded(c, .35, () => c.drawImage(veil, x + 34 * Math.sin(t * .33 + x), y - 52, 477, 115));
  }
  wet(c, 287, 357, 477, 605, "#ad2020", .41 * fever);
  for (const [x, a, color] of [[92, light, vermilion], [337, 1, mix(honey, vermilion, red)]] as const) {
    const rand = brushRandom(71);
    wet(c, x, 857, 97, 144, color, .37 * a);
    for (let j = 0; j < 200; j++) {
      const y = rand() ** 2 * 229;
      const u = x + (rand() - .5) * (61 + y * .32) + Math.sin(3 * t + .1 * y) * 7;
      line(c, `M${u} ${823 + y}l${2 + rand() * 21} -1`, wash(color, .46 * rand() * a * (1 - y / 229)), .45 + rand() * 1.87);
    }
  }
}

function families(c: Pen, t: number, m: Moments) {
  const start = m("spread"), pass = m("spread", "也能传", "passed theirs on"), into = m("spread", "传到别人家", "into a new") - .05;
  const only = m("spread", "可要是", "From mothers only"), stays = m("spread", "女儿能", "it stays"), daughter = m("spread", "传来传去", "mother to daughter");
  const ruin = m("spread", "毁了", "ruins that"), ends = m("spread", "它自己也就", "it ends there"), end = m.end("spread"), breath = m("breath");
  // By the last word of the first half every house has caught it.
  const caught = only - .38, wave = (k: number) => lerp(into, caught, k);
  const evening = progress(t, only - .27, only + .2);
  const morning = progress(t, only + .2, only + .6);
  const second = t > only + .2;
  const intro = progress(t, start - .15, pass);
  // The frame climbs with the first son to the whole hill. The second time it follows him
  // across, comes back to the house he left, and rises over the hill that stayed golden.
  type View = [number, number, number];
  const toward = (from: View, to: View, k: number) => from.map((v, i) => lerp(v, to[i], k)) as View;
  const door: View = [208, 630, 1.22], hill: View = [250, 408, 1];
  let view: View = door;
  if (second) {
    view = toward(view, [250, 648, 1.4], progress(t, only + .3, stays - .1));
    view = toward(view, [124, 722, 2.08], progress(t, stays + .25, daughter + .25));
    view = toward(view, hill, progress(t, ends - .1, breath + .3));
  } else {
    view = toward([208, 630, 1.45], view, intro);
    view = toward(view, hill, progress(t, into, wave(.75)));
  }
  const [cx, cy, z] = view;
  const dawn = progress(t, end + .85, breath + .64);
  c.save();
  c.translate(250, 410);
  c.scale(z, z);
  c.translate(-cx, -cy);
  c.drawImage(landscape(), 0, -160, 540, 1360);
  // A light may leave only after this house has received one and its
  // windows have changed. The intervals get shorter with every crossing.
  const times = [
    second ? [only + .28, stays + .4] : [pass, into],
    [wave(.06), wave(.33)], [wave(.08), wave(.36)],
    [wave(.38), wave(.64)], [wave(.38), wave(.65)], [wave(.41), wave(.65)], [wave(.41), wave(.68)],
    [wave(.72), wave(.96)],
  ];
  const red = village.map((_, i) => Number(i === 0));
  const doors = village.map(() => 0);
  roads.forEach(({ from, to }, i) => {
    if (second && i) return;
    const [a, b] = times[i];
    if (!second) red[to] = progress(t, b, b + (i ? .17 : .39));
    doors[from] = Math.max(doors[from], progress(t, a - .18, a + .13) * (1 - progress(t, a + .24, a + .47)));
    doors[to] = Math.max(doors[to], progress(t, b - (i ? .12 : .39), b - .015) * (1 - progress(t, b + .24, b + .55)));
  });
  // Behind the red windows a daughter's lamp takes its light from her mother's, then hers.
  const born = second ? progress(t, stays + .5, ruin - .1) : 0, gone = second ? progress(t, ruin + .1, ends + .1) : 0;
  const spared = second ? progress(t, stays + .5, stays + 1.3) : 0;
  const fever = second ? 0 : progress(t, wave(.7), caught + .15);
  nightAir(c, t, second ? 1 - progress(t, ruin, ends + .5) : 1, red[1], fever);
  const sick = second ? 0 : progress(t, caught + .1, only + .03);

  village.forEach(({ x, y, s }, i) => {
    const levels = [0, 1, 2, 3].map(j => {
      if (!i && second) return (1 - (j < 2 ? .8 : 0) * progress(born, 0, .3)) * (1 - progress(t, ruin + .1 + j * .3, ruin + .4 + j * .3));
      if (i === 1 && j < 2) return .06 + .94 * red[i] + .31 * spared;
      return .98 + .02 * Math.sin(t * 3 + j + 5 * i);
    });
    c.save();
    c.translate(x, y);
    c.scale(s, Math.abs(s));
    if (i) wet(c, 40, -45, 200, 169, vermilion, .28 * red[i] * (1 - sick));
    hearth(c, red[i], levels.map(level => level * (1 - sick * .82)), doors[i], i === 1 ? spared : i ? 0 : born, 1 - (i ? 0 : gone));
    c.restore();
  });
  roads.forEach((road, i) => {
    if (second && i) return;
    const [a, b] = times[i], k = clamp((t - a) / (b - a));
    const p = .52 * k + .48 * progress(k, 0, 1), { x, y } = road.at(p);
    const s = lerp(Math.abs(village[road.from].s), Math.abs(village[road.to].s), p);
    const side = village[road.from].x < village[road.to].x ? 1 : -1;
    const stepIn = progress(t, b + (i ? 0 : .12), b + (i ? .16 : .39));
    const turn = progress(t, b - (i ? .09 : .21), b + .04);
    // The first time he is still holding the red lamp as the doorway opens.
    // The second time it dies in his hand on the bridge, and he goes on without it.
    const out = second ? progress(k, .4, .58) : progress(t, b + (i ? -.04 : .05), b + (i ? .09 : .27));
    faded(c, progress(t, a - .015, a + (i ? .077 : .15)) * (1 - progress(stepIn, .35, 1)), () => {
      const size = s * (1 + .2 * Math.sin(p * Math.PI)) * (1 - .27 * stepIn);
      traveller(c, x - (9 - 12 * stepIn) * turn * side, y - 6 * stepIn, side * size, p * (road.length / 13), out, turn);
    });
  });
  c.restore();
  c.fillStyle = wash(soot, second ? 1 - morning : evening);
  c.fillRect(0, 0, TW, TH);
  wet(c, 250, 423, 480, 575, honey, dawn * .93);
  wet(c, 250, 423, 180, 180, paper, dawn);
}

// Opposite walls of the same shell, seen through the tilted cut in the
// other cell. The lower, translucent lip hides the feet of the near sheets.
type Flame = "gold" | "cold" | "red";
const ice = "#bde9ef", moon = "#f2ffff", flame = "#ff8524";
const shell = new Path2D("M0 -91C36 -91 17 -100 78 -107C147 -116 212 -82 221 -16C233 69 164 110 95 100C24 93 36 91 0 91C-36 91 -17 100 -78 107C-157 120 -216 67 -219 -2C-222 -86 -167 -116 -95 -108C-24 -93 -36 -91 0 -91Z");
const mouth = new Path2D("M0 -76C36 -76 22 -88 72 -89C138 -96 199 -68 203 -13C205 40 153 59 77 53C24 48 36 50 0 50C-36 50 -22 62 -72 63C-138 70 -199 42 -203 -13C-205 -66 -153 -85 -77 -79Q-24 -74 0 -76Z");
const pleats = [
  [-169, -68, 85, -2, 8], [-88, -89, 101, 11, 8], [-10, -90, 108, 13, -7], [82, -94, 126, 6, -11], [167, -77, 82, 4, -15],
  [-140, 81, 105, 2, -8], [-49, 72, 122, -15, 8], [33, 73, 106, -10, -6], [113, 76, 116, 4, -13],
];

function sheet(kind: Flame, i: number) {
  return cached(`sheet-${kind}-${i}`, () => plate(77, 123, p => {
    const [, , h, lean, bow] = pleats[i];
    const rand = brushRandom(3753 + i);
    const cold = kind === "cold", red = kind === "red";
    const base = red ? wine : cold ? "#235170" : "#963b1d";
    const edge = red ? "#ce4635" : cold ? ice : honey;
    const tip = red ? "#e36849" : cold ? moon : paper;
    p.scale(.65, .65);
    p.translate(60, 153);
    const fold = new Path2D(`M-22 32C-12 -20 ${lean + bow * 3} ${-h * .5} ${lean} ${-h}
      C${lean + 1} ${-h - 16} ${lean + 24} ${-h - 9} ${lean + 21} ${9 - h}
      C${lean + bow * 3 + 14} ${-h * .51} 14 -21 33 32Z`);
    // The same curled edge recedes into a plum shadow, with cut lines
    // turning into the shade. Only the crest catches the lamp light.
    for (let j = 15; j >= 0; j--) {
      p.save();
      p.translate(-1.6 * j, 1.56 * j);
      fill(p, fold, mix(base, soot, j / 16));
      line(p, fold, wash(edge, .09 + .26 * rand()), .84);
      p.restore();
    }
    p.save();
    p.clip(fold);
    wet(p, lean + 5, -h, 45, 99, edge, .94);
    bloom(p, 8, -29, 22, 26, wine, .64, i + 39);
    grain(p, fold, .68);
    p.restore();
    for (const w of [22, 13, 7]) line(p, fold, wash(edge, red ? .04 : .18), w);
    line(p, fold, edge, 4.3);
    line(p, fold, tip, 1.93);
    for (let f = .1; f < 1; f += .055 + .05 * rand()) {
      const u = 1 - f;
      const x = -22 * u ** 3 - 36 * f * u * u + (lean + bow * 3) * 3 * f * f * u + lean * f ** 3;
      const y = 32 * u ** 3 - 60 * f * u * u - h * 1.5 * f * f * u - h * f ** 3;
      line(p, `M${x} ${y}l-6 -2`, edge, 1);
      dot(p, x - 6, y - 2, .97 + rand() * 1.7, tip);
    }
    wet(p, lean + 8, -h, 33, 26, tip, red ? .09 : .69);
  }));
}

function organ(c: Pen, kind: Flame, slack: number) {
  const cold = kind === "cold", red = kind === "red";
  const light = cold ? ice : honey, heat = cold ? "#4ba7c4" : flame;
  if (!red) {
    for (const s of [-1, 1]) {
      wet(c, s * 96, 0, 303, 250, cold ? "#54afde" : rust, .69);
      wet(c, s * 94, 0, 212, 156, heat, .8);
    }
  }
  fill(c, shell, red ? "#822520" : "#09131e");
  c.save();
  c.clip(shell);
  wet(c, -151, -88, 246, 161, red ? vermilion : "#5e9aa3", .86);
  wet(c, 76, 86, 219, 112, red ? C.selfish : cold ? "#467f91" : rust, 1);
  wet(c, -163, 26, 148, 154, red ? C.selfish : heat, .87);
  wet(c, 191, -41, 120, 135, red ? vermilion : light, .84);
  for (const w of [35, 16, 6]) line(c, shell, wash(red ? vermilion : ice, .15), w);
  line(c, mouth, wash(red ? wine : heat, .48), 18);
  fill(c, mouth, red ? "#491522" : "#120e1c");
  c.save();
  c.clip(mouth);
  wet(c, 0, -24, 250, 104, red ? C.selfish : heat, .44);
  pleats.forEach(([x, y], i) => {
    c.save();
    c.translate(x, y);
    c.scale(1, Math.sign(y) * (1 - .66 * slack));
    c.transform(1, 0, .38 * slack, 1, 0, 0);
    c.globalAlpha *= i < 5 ? .78 : 1;
    c.drawImage(sheet(kind, i), -60, -153, 118.5, 189);
    c.restore();
  });
  c.restore();
  line(c, mouth, wash(red ? vermilion : light, .74), 2.3);
  line(c, shell, wash(soot, .45), 7);
  c.drawImage(cached("rind", () => plate(230, 120, p => {
    p.translate(115, 60);
    p.scale(.5, .5);
    grain(p, shell, .36);
    const rand = brushRandom(447);
    for (let j = 0; j < 496; j++) {
      const x = rand() * 447 - 224, y = rand() * 210 - 105;
      dot(p, x, y, .27 + rand() ** 5 * 2.85, wash(j % 3 ? soot : paper, rand() * .55));
    }
  })), -230, -120, 460, 240);
  const glass = red ? "#f17958" : ice;
  wet(c, -166, -68, 77, 46, glass, .56);
  fill(c, "M-207 -25C-194 -66 -160 -95 -104 -98Q-171 -85 -207 -25M-185 -54Q-164 -79 -144 -78Q-167 -74 -185 -54M111 -102Q198 -101 211 -16Q192 -87 111 -102", wash(glass, .91));
  fill(c, "M-161 63Q-118 105 -45 92C-104 92 -115 81 -161 63M39 67Q102 93 164 61Q128 99 39 67", wash(red ? vermilion : heat, .61));
  line(c, "M-179 61Q-134 114 -54 102M104 94Q162 98 199 47", wash(glass, .56), 1.5);
  c.restore();
  line(c, shell, wash(glass, .54), 1.25);
  if (!red) {
    wet(c, -122, -24, 148, 110, light, .34);
    wet(c, 102, 34, 156, 106, heat, .36);
  }
}

function lantern(kind: Flame) {
  return cached(`glass-${kind}`, () => plate(416, 260, p => {
    p.translate(208, 130);
    p.scale(.5, .5);
    organ(p, kind, kind === "red" ? 1 : 0);
  }));
}

function lamp(c: Pen, x: number, y: number, width: number, angle: number, kind: Flame, small = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(width / 440, width / 440);
  c.drawImage(lantern(kind), -416, -260, 832, 520);
  if (kind !== "red") {
    const shine = kind === "cold" ? ice : honey;
    wet(c, 0, 0, 384, 174, shine, .38 * small);
    wet(c, -36, -8, 179, 118, kind === "cold" ? moon : paper, .79 * small);
  }
  c.restore();
}

// The bottom of the egg is the origin of the close-up.
function egg() {
  return cached("sun", () => plate(530, 530, c => {
    c.translate(265, 265);
    const shape = new Path2D();
    shape.arc(0, 0, 228, 0, tau);
    const rand = brushRandom(377);
    c.save();
    c.clip(shape);
    fill(c, shape, "#ef8927");
    wet(c, 22, 42, 303, 308, "#6c1a1e", 1);
    wet(c, 5, 43, 240, 205, "#44182a", 1);
    wet(c, -124, -141, 186, 179, honey, .92);
    wet(c, -141, -125, 105, 109, paper, .6);
    for (let i = 0; i < 135; i++) {
      const u = 454 * rand() - 227, v = 454 * rand() - 227;
      bloom(c, u, v, rand() * 78, rand() * 70, i % 3 ? wine : paper, .08 + rand() * .08, 41 + i);
    }
    const spark = plate(32, 22, p => {
      wet(p, 16, 11, 16, 11, "#ff7021", .99);
      wet(p, 16, 11, 10, 8, honey, .78);
      fill(p, "M10 9Q21 7 22 11Q22 14 13 13T10 9", "#ffdf80");
      line(p, "M11 10q8 2 10 0", paper, 1.5);
    });
    // The field at the point of entry has a separate grain. Its small
    // bright forms resolve into the travelling lamps as we come closer.
    const foreground = brushRandom(3747);
    for (let i = 0; i < 3400; i++) {
      const a = rand() * tau, r = Math.sqrt(rand()) * 216;
      const x = r * Math.cos(a), y = r * Math.sin(a);
      const fleck = Math.hypot(x, y - 190) < 45 ? foreground : rand;
      c.save();
      c.translate(x, y);
      c.rotate(a + fleck() * 2.4);
      c.globalAlpha = .16 + .79 * fleck();
      const s = .12 + .84 * fleck() ** 3;
      c.drawImage(spark, -16 * s, -11 * s, 32 * s, 22 * s);
      c.restore();
    }
    for (let i = 0; i < 2850; i++) {
      const x = 460 * rand() - 230, y = 460 * rand() - 230;
      dot(c, x, y, .3 + rand() ** 5 * 3, wash(i % 3 ? wine : paper, rand() * .38));
    }
    const rim = c.createRadialGradient(0, 0, 172, 0, 0, 228);
    rim.addColorStop(0, wash(rust, 0));
    rim.addColorStop(.57, wash(honey, .13));
    rim.addColorStop(.9, wash(honey, .72));
    rim.addColorStop(1, wash(paper, .91));
    c.fillStyle = rim;
    c.fill(shape);
    grain(c, shape, .37);
    c.restore();
    const corona = c.createRadialGradient(0, 0, 210, 0, 0, 265);
    corona.addColorStop(0, wash(honey, 0));
    corona.addColorStop(18 / 55, wash(honey, .87));
    corona.addColorStop(21 / 55, wash(honey, .42));
    corona.addColorStop(1, wash(rust, 0));
    c.fillStyle = corona;
    c.fillRect(-265, -265, 530, 530);
    line(c, shape, paper, 2.1);
    for (let i = 0; i < 1930; i++) {
      const a = i * tau / 1930, r = 222 + 2 * Math.cos(11 * a) + rand() * 1.4;
      const x = Math.cos(a), y = Math.sin(a);
      const light = .5 + .21 * Math.cos(7 * a) + .25 * Math.sin(3 * a);
      line(c, `M${r * x} ${r * y}l${5 * x} ${5 * y}`, wash(paper, .13 * rand()), .67);
      dot(c, r * x, r * y, rand() * 1.42, wash(paper, .17 + .67 * rand()));
      dot(c, 228 * x, 228 * y, light * 1.96 * rand() + .36, wash(paper, light));
    }
    fill(c, "M-225 -5Q-219 -143 -97 -204Q-204 -145 -225 -5", wash(paper, .84));
  }));
}

// Fine detail in the little window just inside the rim. It moves with the egg,
// and the wash gives way to the dark between the organs deeper inside.
function shallows() {
  return cached("shallows", () => plate(640, 660, c => {
    const rand = brushRandom(3387);
    c.translate(320, 610);
    const shape = new Path2D();
    shape.arc(0, -1140, 1140, 0, tau);
    c.save();
    c.clip(shape);
    for (let i = 0; i < 121; i++) {
      const x = rand() * 582 - 291, y = -rand() * 552;
      bloom(c, x, y, rand() * 61, rand() * 50, i % 3 ? wine : "#ec9b50", .12, 42 + i);
    }
    for (let i = 0; i < 1077; i++) {
      const x = rand() * 588 - 294, y = -rand() * 552;
      dot(c, x, y, .35 + rand() ** 6 * 5, wash(i % 3 ? "#ffc881" : soot, rand() * .32));
    }
    for (let i = 0; i < 461; i++) {
      const x = rand() * 610 - 305, y = Math.sqrt(1140 ** 2 - x * x) - 1140;
      const d = 6 + rand() * 31;
      line(c, `M${x} ${y}l${-x / 35} ${-d}`, wash(paper, rand() * .31), 1.1);
      dot(c, x - x / 35, y - d, rand() * 3.5, wash(paper, .22 + rand() * .47));
    }
    line(c, shape, wash(paper, .79), 4.4);
    c.restore();
  }));
}

function pearl(father: boolean) {
  return cached(`pearl-${father}`, () => plate(156, 156, c => {
    c.translate(78, 78);
    const d = new Path2D("M-43 -4C-45 -31 -20 -46 5 -43C36 -41 48 -16 42 10C37 34 15 49 -10 42Q-45 34 -43 -4Z");
    const hue = father ? ice : "#ffde9b";
    wet(c, 0, 0, 78, 78, hue, .5);
    fill(c, d, father ? "#597c96" : "#965239");
    c.save();
    c.clip(d);
    wet(c, -10, -13, 62, 59, hue, 1);
    bloom(c, -16, -28, 29, 25, moon, .5, 41);
    const rand = brushRandom(841);
    for (let i = 0; i < 23; i++) {
      const x = -59 + rand() * 89, y = -42 + rand() * 76;
      line(c, `M${x} ${y}q20 -29 27 -6t27 -8`, wash(i % 3 ? dusk : paper, rand() * .32), .65 + rand());
    }
    for (let i = 0; i < 112; i++) dot(c, rand() * 88 - 44, rand() * 88 - 44, rand() ** 4 * 4 + .3, wash(hue, rand() * .6));
    grain(c, d, .37);
    c.restore();
    line(c, d, hue, 1.9);
    fill(c, "M-43 9Q-50 -34 -8 -43Q-42 -30 -43 9", moon);
  }));
}

function flagellum(c: Pen, t: number, length: number) {
  // The wave runs down the tail. Integrating its tangent keeps the
  // length fixed as it bends, and the tip tapers to a single hair.
  const tail = new Path2D(), edge = new Path2D();
  const back: [number, number][] = [];
  let x = 0, y = 35;
  for (let i = 0; i <= length; i++) {
    const a = Math.sin(i * .061 - t * 8) * 1.13 * clamp(i / 46);
    const dx = Math.sin(a), dy = Math.cos(a), r = 1.4 - i / length * 1.36;
    tail.lineTo(x - dy * r, y + dx * r);
    edge.lineTo(x - dy * r, y + dx * r);
    back.push([x + dy * r, y - dx * r]);
    x += dx; y += dy;
  }
  for (let i = back.length - 1; i >= 0; i--) tail.lineTo(...back[i]);
  fill(c, tail, "#6599ae");
  line(c, tail, wash(ice, .25), .68);
  line(c, edge, ice, .37);
}

// The midpiece carries thirty lamps in a winding sheath. Follow seven
// in the focal plane as the sheath comes apart.
const near: [number, number, number][] = [
  [-19, -51, -.5], [9, -49, .3], [22, -34, -.8], [6, -31, .37],
  [19, -45, .39], [-18, -40, -.4], [0, -40, -.26],
];

function fold(c: Pen, x: number, y: number, width: number, angle: number, k: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const size = width * (1 - .39 * progress(k, .68, 1));
  c.scale(size, size);
  if (!k) {
    lamp(c, 0, 0, 1, 0, "cold");
    c.restore();
    return;
  }
  const close = progress(k, .02, .69), dark = progress(k, .38, .8);
  const arc = new Path2D();
  arc.ellipse(0, 0, .7, .5, 0, Math.PI * (.5 - close), Math.PI * (.5 + close));
  fill(c, arc, wash(dusk, close));
  line(c, arc, "#577580", .063);
  line(c, arc, wash(ice, .76), .013);
  faded(c, 1 - dark, () => lamp(c, 0, 0, 1 - .84 * dark, 0, "cold"));
  // A soft lip rolls over the light. The highlight travels with the fold.
  const lid = .54 - dark;
  const lip = `Q-.07 ${2 * lid} -.67 0`;
  fill(c, `M-.67 0A.67 .47 0 0 0 .67 0${lip}`, wash("#0c1a2c", dark));
  line(c, `M.67 0${lip}`, wash("#83b9c1", dark * .72), .028);
  wet(c, -.14, .23, .55, .23, "#6996ae", dark * .43);
  c.restore();
}

function arrival(c: Pen, t: number, m: Moments, x: number, y: number) {
  const touch = m("father", "卵子。", "the egg."), inside = m("father", "可是", "And the egg");
  const wrap = m("father", "把它们", "the egg destroyed them"), end = m.end("father") + .57;
  const entry = progress(t, touch, inside + .57), join = progress(t, inside, end);
  c.drawImage(pearl(false), lerp(10, 5, join) - 13, -80, 26, 26);
  c.save();
  c.translate(x, y);
  const a = (-.23 + .13 * Math.sin(t * 7)) * (1 - entry);
  c.rotate(a);
  faded(c, 1 - progress(t, inside, inside + .72), () => {
    flagellum(c, t, 185);
    wet(c, 0, 20, 14, 32, ice, .33);
    fill(c, "M-3 8L-2.4 35Q0 37 2.4 35L3 8Z", "#36768b");
    line(c, "M-2 8L-1 35", ice, .39);
  });
  c.restore();
  const rand = brushRandom(524);
  for (let i = 29; i >= 0; i--) {
    const row = Math.floor(i / 2);
    const u = Math.sin(.93 * row + .45) * (i % 2 ? 1 : -1) * 1.83;
    const v = 10.7 + row * 1.7 + (i % 2) * .8;
    // Each turn loosens only once that part of the tail is inside.
    const baseY = y + u * Math.sin(a) + v * Math.cos(a);
    const release = progress(-baseY, .5, 42 - v);
    const [px, py, tilt] = near[i] ?? [rand() * 65 - 32.5, -27 - rand() * 29, rand() * 4];
    const dx = lerp(x + u * Math.cos(a) - v * Math.sin(a), px, release);
    const dy = lerp(baseY, py, release);
    const at = lerp(wrap, end, i < 7 ? i / 6.4 : rand() * .37);
    const closing = progress(t, at - .16, at + .38);
    if (closing >= 1) continue;
    const back = Math.cos(.93 * row + .45) * (i % 2 ? 1 : -1);
    const width = lerp(3.28 + .72 * back, i < 7 ? 9.4 : 3.6, release);
    faded(c, (1 - progress(closing, .73, 1)) * lerp(.56 + .44 * back, i < 7 ? 1 : .46, release), () => {
      fold(c, dx, dy, width, lerp(a - .43, tilt, release), closing);
    });
  }
  // Keep the light that travels on in front of the fading sheath.
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const w = 10 + 3.7 * entry, h = 18 - 4.3 * entry;
  c.drawImage(pearl(true), -.9 * w, -.9 * h, 1.8 * w, 1.8 * h);
  faded(c, 1 - entry, () => {
    const cap = "M-5 2C-7 -4 -4 -11 0 -11C5 -11 7 -4 5 2Q1 -6 -5 2";
    fill(c, cap, wash(ice, .56));
    line(c, cap, moon, .37);
    fill(c, "M-5 0Q-6 -10 0 -11Q-4 -8 -5 0", moon);
    line(c, "M-5 2Q-2 10 0 10Q5 7 5 2", ice, .48);
  });
  c.restore();
  wet(c, x, y, 20, 18, ice, .25 * entry);
  wet(c, 0, -67, 18, 17, paper, .41 * join);
}

const goldLamps: [number, number, number, number][] = [
  [-14, -23, 11.6, -.37], [-24, -32, 9, .68], [-9, -33, 8, -1.02], [-17, -12, 10, .38],
  [-1, -18, 9, .53], [12, -22, 10, .95], [30, -26, 11, -.56], [-29, -47, 8.2, -.49],
  [31, -41, 7.7, .95], [-30, -57, 9, .44], [14, -57, 7.9, .53], [25, -61, 10, -.52],
  [-23, -65, 11, 1.14], [-28, -19, 9, .1], [26, -11, 7, .24], [5, -11, 8, .15],
];

// A close-up becomes one whole cell as the defect takes it over.
function cellWindow() {
  return cached("window", () => plate(604, 604, c => {
    const rand = brushRandom(78011);
    c.translate(302, 302);
    const cell = new Path2D("M-241 19C-241 -124 -155 -234 -17 -242C118 -251 245 -157 245 -8C245 138 149 234 14 243C-122 252 -241 162 -241 19Z");
    wet(c, -21, -23, 279, 279, "#b24e2f", .61);
    fill(c, cell, "#301a28");
    c.save();
    c.clip(cell);
    wet(c, -92, -183, 283, 220, "#c77337", .74);
    wet(c, 41, 12, 303, 350, soot, .88);
    for (let i = 0; i < 116; i++) {
      bloom(c, rand() * 505 - 252, rand() * 505 - 252, rand() * 84, rand() * 68, i % 3 ? soot : honey, .095, 401 + i);
    }
    for (let i = 0; i < 980; i++) {
      const x = rand() * 496 - 248, y = rand() * 496 - 248;
      dot(c, x, y, .44 + rand() ** 7 * 4, wash(i % 3 ? honey : paper, .05 + .39 * rand()));
    }
    line(c, cell, wash(honey, .21), 18);
    line(c, cell, wash(rust, .47), 12);
    line(c, cell, wash(paper, .55), 7);
    grain(c, cell, .42);
    c.restore();
    line(c, cell, honey, 2.8);
    fill(c, "M-229 -58Q-184 -227 -28 -241Q-173 -214 -229 -58", paper);
  }));
}

function failing(c: Pen, x: number, y: number, width: number, a: number, stop: number, flicker: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(width / 440, width / 440);
  const light = (1 - stop) * (1 - flicker);
  if (stop === 1) c.drawImage(lantern("red"), -416, -260, 832, 520);
  else {
    faded(c, light, () => organ(c, "gold", stop));
    faded(c, 1 - light, () => organ(c, "red", stop));
  }
  c.restore();
}

function copies(c: Pen, phase: number, x: number, y: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  for (let i = 15; i >= 0; i--) {
    const rand = brushRandom(55687 + i * 3847);
    let dx = 0, dy = 0, birth = 1;
    // Each bit identifies a daughter in one of four successive divisions.
    // Start the two copies on top of one another, then part them along the fold.
    for (let j = 0; j < 4; j++) {
      const right = i & (1 << j);
      const k = progress(phase, j, j + 1.14);
      if (right) birth *= progress(k, 0, .32);
      const d = (right ? 1 : -1) * k * [5.65, 3.44, 11.5, 7.4][j];
      if (j % 2) dy += d;
      else dx += d;
    }
    if (birth <= 0) continue;
    const scatter = progress(phase, 1.25, 4.35);
    const size = 11.6 - 2.16 * progress(phase, 0, 2.75) + scatter * (rand() * 2.5 - 1.2);
    const radius = Math.hypot(dx, dy);
    const curl = Math.max(0, radius - 16) * .38;
    dx -= Math.sign(dx) * curl;
    dy -= Math.sign(dy) * curl;
    faded(c, birth, () => lamp(c, dx + (rand() - .5) * 4 * scatter, dy + (rand() - .5) * 3.4 * scatter,
      size, scatter * (rand() - .5) * 1.49 + (i % 3 === 1 ? Math.PI : 0), "red"));
  }
  c.restore();
}

function inside(c: Pen, t: number, m: Moments) {
  const start = m("father"), swim = m("father", "他的", "His got"), touch = m("father", "卵子。", "the egg.");
  const enter = m("father", "可是", "And the egg"), out = m.end("father");
  const why = m("cheat"), guess = m("cheat", "作弊", "cheats.");
  const one = m("cheat", "就有那么一个", "one stops working"), dark = m("cheat", "不工作", "stops working");
  const copy = m("cheat", "复制自己", "copies itself"), spread = m("spread");
  const follow = progress(t, start + .82, swim + 1.11), reach = progress(t, swim + .21, touch);
  const sink = progress(t, touch - .32, enter + .66), join = progress(t, enter + .18, out + .37);
  const detail = progress(t, why - .13, guess + .7);
  const phase = 4.35 * (1 - (1 - clamp((t - copy) / (spread - copy))) ** 1.24);
  const crowded = progress(phase, 0, 4.2);
  const close = follow * (1 - sink);
  const zoom = 1 + 3.64 * follow + 1.43 * reach + 2.1 * sink + 1.87 * close + 16.4 * detail - 15 * crowded;
  const sx = -38 * (1 - follow) - 10 * (1 - reach) - 5 + Math.sin(t * 4) * (1 - join) * 1.8;
  const sy = 104 - 39 * progress(t, start, swim) - 51 * reach - 59 * sink - 22 * join;
  const cx = lerp(sx * (.34 + .66 * follow), 0, sink) - detail * 14;
  // Track the head through the membrane. Settle on the lamps as the
  // nucleus, now free of the sheath, continues up to its partner.
  const cy = lerp(sy - (194 - 135 * follow - 110 * reach - 65 * sink) / zoom, -42, join) + 19 * detail;
  c.save();
  c.translate(257, 406);
  c.scale(zoom, zoom);
  c.translate(-cx, -cy);
  const background = progress(detail, .66, .98);
  faded(c, 1 - background, () => {
    wet(c, -64, 118, 232, 194, "#155870", .52);
    wet(c, 0, -228, 411, 414, rust, .67);
    wet(c, 0, -228, 310, 309, honey, .52);
    c.drawImage(egg(), -265, -493, 530, 530);
    faded(c, follow, () => c.drawImage(shallows(), -64, -122, 128, 132));
    wet(c, 0, -53, 97, 55, "#2c1425", follow);
    wet(c, 0, -38, 67, 39, soot, .86 * follow);
    wet(c, -14, -23, 22, 17, flame, detail * .4);
  });
  faded(c, background, () => {
    c.drawImage(cellWindow(), -47.2, -56.2, 66.4, 66.4);
    wet(c, -14, -23, 39, 39, soot, .2 + .64 * crowded);
  });

  const stop = progress(t, dark, copy - .18);
  const flicker = progress(t, one, dark + .12) * (1 - stop) * (.46 + .46 * Math.sin((t - one) * 21));
  for (let i = goldLamps.length - 1; i >= 0; i--) {
    const [x, y, w, a] = goldLamps[i];
    const d = Math.hypot(x + 14, y + 23);
    const slide = crowded * (22 / Math.max(d, 1) - 1);
    const dx = x + (x + 14) * slide + Math.sin(t * 1.5 + i * 4) * .53;
    const dy = y + (y + 23) * slide + Math.sin(t + i * 3) * .53;
    const angle = a + .12 * Math.sin(i + t);
    if (!i && t >= copy) copies(c, phase, dx, dy, angle);
    else if (!i && t >= one) failing(c, dx, dy, w, angle, stop, flicker);
    else {
      const light = (1 - .48 * crowded) * (1 - detail * progress(d, 16, 25));
      const turn = angle + (i % 3 === 1 ? Math.PI : 0);
      const tangent = Math.atan2(y + 23, x + 14) + Math.PI / 2;
      const twist = tangent - a - Math.PI * Math.round((tangent - a) / Math.PI);
      faded(c, light, () => {
        lamp(c, dx, dy, w, turn + twist * crowded, "gold", 1 - detail);
        // The nearer faces lose the reflection as the middle lamp goes dark.
        if (i && d < 15) {
          const reflection = detail * (1 - stop) * (1 - flicker);
          wet(c, lerp(dx, -14, .26), lerp(dy, -23, .27), w * .82, w * .78, honey, .4 * reflection);
        }
      });
    }
  }
  faded(c, 1 - background, () => arrival(c, t, m, sx, sy));
  c.restore();
}
