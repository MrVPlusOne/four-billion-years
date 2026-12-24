import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { whiptail } from "./lizard-art";

const sand = mix(C.energy, C.paper, .64);
const clay = mix(C.proton, C.selfish, .32);
const rock = mix(clay, C.machine, .53);
const sage = mix(C.ok, C.energy, .34);
const umber = mix(clay, C.ink, .55);

function yucca(c: Pen, x: number, y: number, h: number, seed: number) {
  const random = brushRandom(seed);
  c.save();
  c.translate(x, y);
  c.scale(h / 100, h / 100);
  bloom(c, 6, 1, 82, 7, umber, .29, seed);
  for (let i = 0; i < 36; i++) {
    const side = i % 2 ? -1 : 1, tilt = random(), length = 56 + 67 * random();
    const u = side * tilt * length, v = -(1 - tilt * tilt) * length;
    const leaf = new Path2D(`M0 4Q${u * .53} ${v * .8 - 16} ${u} ${v}Q${u * .51 + side * 13} ${v * .6 - 12} 1 5Z`);
    fill(c, leaf, mix(sage, C.ink, .12 + .68 * random()));
    line(c, `M1 3Q${u * .53} ${v * .8 - 16} ${u} ${v}`, wash(sand, .86), 1.1);
    grain(c, leaf, .65);
  }
  c.restore();
}

function desert() {
  return plate(960, 710, c => {
    const all = new Path2D();
    all.rect(0, 0, 960, 710);
    const random = brushRandom(93);
    c.drawImage(ground(), 0, 0, 960, 710);
    bloom(c, 755, -50, 615, 193, C.membrane, .27, 9);
    bloom(c, 178, 150, 401, 175, clay, .22, 10);
    bloom(c, 264, 96, 185, 125, C.energy, .37, 22);
    bloom(c, 560, 90, 381, 16, C.paper, .71, 42);
    dot(c, 261, 93, 47, mix(C.card, sand, .2));
    for (let i = 0; i < 26; i++) {
      const x = random() * 850, y = random() * 95;
      line(c, `M${x} ${y}q63 -3 ${random() * 218} -1`, wash(C.paper, .36), random() * 3.6);
    }
    fill(c, "M0 100L83 87L106 96L156 104L218 129L290 119L334 103L411 99L438 90L518 102L672 70L728 81L842 51L980 69V232H0Z", mix(C.machine, C.paper, .4));
    const ridge = new Path2D("M0 74L48 79L62 86L68 122L130 141L186 148L257 145L311 140L361 126L391 114L399 75L406 74L411 43L421 39L503 36L506 46L511 46L515 69L521 72L525 94L537 102L557 105L568 91L574 57L598 59L604 92L613 104L665 122L704 119L756 108L768 97L794 94L810 67L823 54L877 55L885 42L960 42V187H0Z");
    fill(c, ridge, mix(rock, C.paper, .19));
    c.save();
    c.clip(ridge);
    fill(c, "M358 139L425 96L437 74L457 72L461 31L371 33ZM522 119L552 109L584 95L585 36H540ZM701 130L843 78L864 34H757Z", mix(clay, sand, .48));
    for (let i = 0; i < 150; i++) {
      const x = random() * 955, y = 40 + random() * 78;
      line(c, `M${x} ${y}l${random() * 4 - 2} ${random() * 38}`, wash(umber, .21), 1 + random() * 6);
    }
    for (let i = 0; i < 55; i++) {
      const x = random() * 960, y = 38 + random() * 101;
      line(c, `M${x} ${y}l${random() * 200} -4`, wash(sand, .26), random() * 4);
    }
    bloom(c, 511, 131, 573, 38, sand, .57, 12);
    grain(c, ridge, .54);
    c.restore();
    fill(c, "M0 119Q125 150 268 158L466 139L604 150Q792 152 960 117V224H0Z", mix(rock, C.ink, .2));
    bloom(c, 334, 141, 195, 32, sand, .27, 79);
    fill(c, "M0 158Q144 132 320 161C530 181 786 117 981 160V740H0Z", mix(sand, C.paper, .28));
    bloom(c, 151, 189, 395, 44, C.energy, .24, 16);
    bloom(c, 796, 214, 421, 58, clay, .21, 15);
    bloom(c, 252, 338, 290, 110, C.card, .55, 29);
    bloom(c, 130, 507, 371, 78, clay, .22, 51);
    bloom(c, 759, 671, 593, 73, rock, .29, 32);
    for (let i = 0; i < 5300; i++) {
      const x = random() * 960, y = 169 + random() * 542;
      const k = random() ** 4 * y * .007;
      const ink = i % 4 ? umber : C.paper;
      line(c, `M${x} ${y}l${2 + k * 7} ${-.78 * k}`, wash(ink, .07 + random() * .23), .47 + k * .41);
      if (i % 47 === 0) {
        const r = .8 + random() * y * .018;
        fill(c, `M${x} ${y}l${r * .68} ${-r}l${r * 1.31} ${r * .22}l${r} ${r * .67}Z`, mix(rock, sand, random()));
        line(c, `M${x} ${y}l${r * 3.7} ${-.07 * r}`, wash(umber, .46), 1.3);
      }
    }
    for (const [x, y, h] of [[124, 185, 38], [169, 182, 24], [756, 161, 18], [916, 223, 72], [23, 312, 128], [949, 641, 121]]) yucca(c, x, y, h, x);
    grain(c, all, .24);
  });
}

function egg() {
  return plate(191, 114, c => {
    const shell = new Path2D("M42 66C33 40 62 13 99 14C135 14 157 33 152 58C147 80 104 94 70 87Q46 84 42 66Z");
    bloom(c, 98, 81, 86, 20, umber, .44, 4);
    fill(c, shell, C.paper);
    c.save();
    c.clip(shell);
    bloom(c, 124, 73, 73, 33, rock, .48, 61);
    bloom(c, 54, 87, 66, 21, sand, .82, 64);
    grain(c, shell, .76);
    c.restore();
    line(c, shell, umber, 1.7);
    line(c, "M113 79L135 64M119 80L142 63M127 78L143 66M137 74L143 69", wash(umber, .54), .84);
    bloom(c, 91, 92, 76, 11, sand, .89, 11);
    const random = brushRandom(81);
    for (let i = 0; i < 170; i++) dot(c, 16 + 149 * random(), 79 + random() * 21, .22 + random(), wash(umber, .42));
  });
}

function hatch(c: Pen, j: number, t: number, open: number, leave: number) {
  c.save();
  c.translate(76 + j * 458, 553 + j * 6);
  c.rotate(-.07);
  c.drawImage(cached("egg", egg), -95, -55, 191, 114);
  if (open > 0) {
    c.save();
    c.translate(34, 1);
    c.scale(open, 1);
    fill(c, "M-7 -19Q15 -23 21 -8Q24 5 6 21L-6 15L-2 6L-10 -3L-5 -10Z", umber);
    line(c, "M-11 -20Q14 -19 21 -7M9 17L6 21L-8 15", C.paper, 2);
    c.restore();
    // The near lip hides the folded legs until they pass the slit.
    c.save();
    c.clip(new Path2D("M83 -120Q84 -47 27 -18L29 -9L24 -2L32 7L28 16Q59 35 62 48L63 114H450V-120Z"));
    const curl = during(leave, .35, .97, .2);
    // Pivot just ahead of the tail tip so it slips through the slit as
    // the two young turn in different directions on the sand.
    const turn = (j ? -.18 : .19) * ease(leave, .52, .48);
    c.translate(21 + open * 40 + 316 * leave - 276, 5 - 7 * open - 8 * leave);
    c.rotate(turn);
    c.translate(276, 0);
    c.scale(.264, .264);
    whiptail(c, t, leave, 0, 102 * curl, (j ? .63 : -.5) * leave);
    c.restore();
    line(c, "M27 -18L29 -9L24 -2L32 7L28 16L38 21", C.paper, 2.5 * open);
    line(c, "M26 -19L28 -9L23 -2L31 7L27 16", wash(umber, .55 * open), 1);
  }
  c.restore();
}

/** The horizon stays in view until the camera comes down to the nest. */
export function morning(c: Pen, t: number, m: Moments) {
  const name = m("lizard", "有一种鞭尾蜥", "there's a whiptail lizard");
  const none = m("lizard", "一只雄的", "no males");
  const female = m("lizard", "全是雌的", "species is female");
  const eggs = m("lizard", "她们下的蛋", "Their eggs");
  const hatchAt = m("lizard", "就能孵", "hatch without");
  const daughters = m("lizard", "孵出来的", "and out come");
  const dash = clamp((t - name) / 1.04), approach = ease(t, name + 1.03, 2.46);
  const down = ease(t, eggs, 1.59);
  const near = approach * (1 - down);
  const stride = 1 - (1 - dash) ** 2;
  camera(c, 480 + near * 91, 270 + near * 48 + down * 159, 1 + near * .39, () => {
    c.drawImage(cached("desert", desert), 0, 0, 960, 710);
    const x = lerp(-19, 795, stride), y = lerp(369, 312, stride) + 5 * Math.sin(stride * 9 * Math.PI);
    c.save();
    c.translate(x, y);
    c.scale(.74, .74);
    whiptail(c, t, stride, during(t, none, none + .66, .2) + during(t, female + .35, female + .79, .19));
    c.restore();
    for (let j = 0; j < 2; j++) {
      const delay = j * .39;
      const open = ease(t, Math.max(eggs + 1.53, hatchAt) + delay, .72);
      const leave = ease(t, Math.max(eggs + 2.31, daughters) + delay, 1.48);
      faded(c, ease(t, eggs, .53), () => hatch(c, j, t + delay, open, leave));
    }
  });
  faded(c, during(t, name + 1, eggs + .24, .42), () => {
    const top = 220 - near * 84;
    const w = say(c, tr("鞭尾蜥", "Whiptail lizard"), 697, top, { size: 29, weight: 650 });
    faded(c, ease(t, none + .58), () => {
      c.translate(697 + w / 2 + 23, top);
      line(c, "M0 5a10 10 0 1 1 .01 0M0 5V18M-6 12H6", C.ink, 3);
    });
  });
}
