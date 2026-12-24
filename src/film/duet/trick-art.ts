// Fixed view through the study window. Even the leaves at the tips of the
// branches are still while the storm turns in the glass beside them.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, ground, mix, wash } from "../kit";

const wood = mix(C.energy, C.ink, .74), honey = mix(C.energy, C.proton, .32);
const lake = mix(C.ok, C.machine, .68);
export const slate = mix(C.machine, C.ink, .59);
export const deep = mix(C.membrane, C.ink, .57);

export function box(x: number, y: number, w: number, h: number, r = 0) {
  const shape = new Path2D();
  shape.roundRect(x, y, w, h, r);
  return shape;
}

function dusk(c: Pen) {
  const rand = brushRandom(382), pane = box(497, -5, 499, 367);
  c.save();
  c.clip(pane);
  fill(c, pane, mix(C.paper, honey, .21));
  bloom(c, 736, 0, 364, 213, C.membrane, .55, 37);
  bloom(c, 610, 201, 175, 70, C.energy, .35, 53);
  bloom(c, 882, 191, 170, 91, C.proton, .22, 43);
  for (let j = 0; j < 22; j++) {
    const x = rand() * 472 + 501, y = 48 + 175 * rand();
    bloom(c, x, y, 25 + rand() * 91, 1 + rand() * 7, C.paper, .36, j + 262);
  }
  for (let j = 0; j < 3; j++) {
    const ridge = new Path2D();
    ridge.moveTo(487, 303);
    for (let i = 0; i < 166; i++) {
      const x = i * 3 + 487;
      const y = 243 + j * 16 - 17 * Math.sin(x / 63 + j * .77) - 8 * Math.cos(x / 23 + 3 * j) - (1 + j) * rand();
      ridge.lineTo(x, y);
    }
    ridge.lineTo(985, 310);
    fill(c, ridge, mix(C.paper, lake, .26 + j * .19));
  }
  fill(c, box(477, 290, 520, 100), mix(lake, C.paper, .69));
  bloom(c, 696, 314, 108, 31, honey, .34, 42);
  for (let i = 0; i < 215; i++) {
    const x = rand() * 482 + 490, y = 290 + rand() * 70;
    line(c, `M${x} ${y}h${rand() * 46}`, wash(lake, .31), .8);
    if (i < 58) line(c, `M${637 + 38 * rand()} ${y}h${4 + rand() * 22}`, C.paper, 1.4);
  }
  grain(c, pane, .26);
  c.translate(-28, 0);
  branch(c);
  c.restore();
}

function branch(c: Pen) {
  const rand = brushRandom(224);
  const leaves = [
    [649, 119, 49], [715, 145, 32], [739, 93, 43], [783, 55, 47],
    [826, 100, 35], [804, 173, 43], [855, 52, 62], [960, 158, 43],
    [951, 57, 63], [936, 0, 60], [676, 8, 52], [1020, 226, 80], [957, 306, 46],
  ];
  const olive = mix(C.ok, C.energy, .41), pine = mix(C.ok, C.ink, .54);
  for (const [x, y, r] of leaves) {
    bloom(c, x, y, r * 1.33, r, olive, .71, x);
    bloom(c, x + 6, y + 9, r, r * .8, pine, .5, x + 1);
    bloom(c, x - 11, y - 22, r * 1.13, r * .6, honey, .46, y + 21);
  }
  const trunk = new Path2D("M1005 403C931 325 894 273 890 211Q888 163 860 148C820 130 778 126 721 131L665 112L725 125L767 121L745 99L780 119L825 124Q864 132 878 147L880 107L864 54L849 22L873 54L888 95L904 57L904 22L915 -6L914 45L940 28L931 42L916 52Q888 111 908 180C927 149 931 149 965 136L943 152Q902 185 919 240L957 203L925 255Q935 286 967 295L994 309Z");
  fill(c, trunk, wood);
  c.save();
  c.clip(trunk);
  bloom(c, 930, 204, 58, 197, C.ink, .67, 84);
  bloom(c, 865, 198, 36, 117, honey, .62, 44);
  grain(c, trunk, .94);
  c.restore();
  line(c, trunk, mix(wood, C.ink, .6), 1.4);
  for (const path of [
    "M906 274Q858 218 818 201L783 168M838 212L778 208L750 193M874 240L858 200L844 183",
    "M813 129L772 94L754 64M763 85L706 38L651 24M742 69L701 72M775 93L785 55",
    "M718 127L669 143L615 128M707 124L675 78L641 74M808 130L828 83",
    "M886 142L864 125L840 81M903 83L948 68M915 160L962 102M919 241L963 228",
  ]) line(c, path, wood, 2.7);
  for (let j = 0; j < 8; j++) {
    const d = 2.8 * j;
    const cut = new Path2D(`M${955 + d} 360Q${891 + d} 265 ${889 + d} ${212 + 6 * Math.cos(j)}
      M${890 + d} ${207 - 9 * Math.sin(j)}Q${889 + d} 158 ${875 + d} ${101 + 15 * Math.sin(j)}`);
    hatch(c, trunk, cut, wash(C.paper, .36));
  }
  for (const [x, y, r] of leaves) for (let i = 0; i < 90; i++) {
    const a = rand() * Math.PI * 2, l = r * Math.sqrt(rand());
    const u = x + Math.cos(a) * l * 1.4, v = y + Math.sin(a) * l;
    const colour = mix(pine, v < y ? C.energy : olive, .08 + .89 * rand());
    c.save();
    c.translate(u, v);
    c.rotate(a * .44 + 1.8 * rand() - .8);
    const size = .45 + .74 * rand();
    c.scale(size, size);
    fill(c, "M-1 0Q-1 -8 16 -4Q12 6 -1 0Z", wash(colour, .44 + .53 * rand()));
    if (i % 5 === 0) line(c, "M-3 1L11 -2", wash(C.paper, .46), .64);
    c.restore();
  }
}

export const room = () => cached("study", () => plate(W, H, c => {
  c.drawImage(ground(), 0, 0, W, H);
  bloom(c, 286, 61, 384, 502, C.machine, .28, 71);
  bloom(c, 895, 341, 337, 295, honey, .22, 909);
  dusk(c);
  const frame = mix(C.paper, wood, .32);
  fill(c, "M454 0H504V361H960V392H454Z", frame);
  line(c, "M455 0V392H960M504 0V361H960", wood, 2);
  line(c, "M490 0V371H960M463 0V384H960", C.paper, 5);
  line(c, "M476 0V378H960M499 0V365H960", wash(wood, .78), 1.5);
  const desk = box(0, 391, 960, 150);
  fill(c, desk, mix(C.paper, honey, .34));
  const r = brushRandom(17);
  c.save();
  c.clip(desk);
  bloom(c, 204, 415, 286, 71, wood, .36, 922);
  bloom(c, 787, 483, 313, 75, honey, .23, 665);
  for (let i = 0; i < 108; i++) {
    const x = r() * W - 100, y = 390 + 152 * r();
    line(c, `M${x} ${y}q${75 * r()} ${r() * 5 - 2} ${304 * r()} -1`, wash(wood, .26), r() * .9);
  }
  grain(c, desk, .26);
  c.restore();
  line(c, "M0 391H960M0 462H960M0 537H960", wash(wood, .6), 1.5);
  keyboard(c);
  monitor(c);
}));

function keyboard(c: Pen) {
  const rim = "M53 474Q54 470 59 470H451Q458 470 460 475L499 544H12Z";
  fill(c, rim, mix(C.paper, C.dead, .58));
  line(c, rim, slate, 1.8);
  const rows = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3], [2.2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.8], [1.5, 1.5, 1, 6, 1.5, 1, 1.5]];
  rows.forEach((sizes, i) => {
    let x = 61 - 7 * i;
    for (const size of sizes) {
      const width = size * (28 + i);
      const key = box(x, 477 + i * 13.5, width - 3.4, 10, 2);
      fill(c, key, C.paper);
      line(c, key, C.inkSoft, .96);
      x += width;
    }
  });
}

function monitor(c: Pen) {
  const foot = new Path2D("M258 363H342L346 421L414 442Q423 454 405 454H195Q180 453 186 442L254 421Z");
  fill(c, foot, mix(C.paper, slate, .46));
  fill(c, "M258 373H342L346 421H254Z", C.machine);
  line(c, "M257 424L197 443H406", C.paper, 2);
  line(c, "M186 445H414M268 425H340", C.inkSoft, 1);
  line(c, foot, slate, 2.5);
  const body = box(24, 51, 552, 338, 13);
  fill(c, body, slate);
  c.save();
  c.clip(body);
  bloom(c, 540, 15, 304, 240, C.machine, .84, 56);
  bloom(c, 101, 338, 182, 174, C.ink, .85, 522);
  grain(c, body, .47);
  c.restore();
  line(c, body, C.ink, 2.6);
  line(c, "M51 55H560Q572 55 572 69V348", wash(C.paper, .73), 1.8);
  line(c, "M30 211V374Q30 383 42 383H503", wash(C.paper, .43), 1.1);
  line(c, box(42, 70, 516, 292, 3), C.ink, 4);
  line(c, "M45 363H557V77", wash(C.paper, .62), 1.3);
  for (let i = 0; i < 12; i++) line(c, `M${54 + 5 * i} 371l-1 5`, C.dead, 1);
  dot(c, 551, 375, 3.4, C.energy);
  dot(c, 300, 62, 3, C.ink);
}
