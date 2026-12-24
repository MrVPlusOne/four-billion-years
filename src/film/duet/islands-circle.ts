// A single family of cells sails together. Hide the waterline while
// the narrator asks whether the computer shares the same boat.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import { fission, lobes, oval, rim, surface } from "../cells-art";
import { seated } from "../dimensions/ending-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { note } from "./bird-art";
import { tune } from "./bird-practice";
import { gold, honey, hull, navy, strait } from "./islands-art";

const { cos, sin } = Math;
const blue = mix(navy, C.reporterA, .44), silk = mix(C.water, C.machine, .35);

// PxHere 750431, CC0, the profile from learning/nerve-art. Trace the bright
// side of the 1200 × 1696 print. The hair opens out to hold a dividing cell.
const head = () => cached("sail", () => plate(320, 550, c => {
  c.scale(.32, .32);
  const shape = new Path2D(`M-3 1740V1292Q74 1140 97 809C120 585 245 281 347 145C399 76 495 31 576 30
    Q627 25 679 14C768 10 834 124 788 225Q841 300 857 428C862 471 833 505 868 560
    Q894 600 929 637C950 660 945 688 911 705Q876 719 902 748Q920 774 890 795
    Q909 817 886 840Q865 855 879 895Q895 965 816 968Q847 1102 828 1217C791 1358 924 1320 909 1544L937 1730Z`);
  fill(c, shape, navy);
  c.save(); c.clip(shape);
  bloom(c, 320, 290, 413, 456, C.reporterA, .65, 48);
  bloom(c, 748, 47, 253, 327, blue, .74, 25);
  bloom(c, 447, 1047, 387, 275, C.ink, .73, 47);
  const rand = brushRandom(934);
  for (let i = 0; i < 27; i++) {
    const x = rand() * 382;
    line(c, `M${642 + rand() * 72} ${69 + rand() * 87}C${326 + x} 239 ${217 + x} 553 ${43 + x} 1321`,
      wash(C.water, .08 + .13 * rand()), 1.2 + rand() * 2.7);
  }
  const face = new Path2D(`M705 178Q640 373 684 556C721 669 768 795 690 948Q772 984 882 958L991 685L880 279Z`);
  c.save(); c.clip(face);
  fill(c, face, mix(C.paper, C.machine, .23));
  bloom(c, 864, 672, 156, 258, honey, .85, 38);
  bloom(c, 706, 343, 117, 382, blue, .63, 51);
  bloom(c, 735, 922, 129, 73, C.machine, .64, 61);
  fill(c, "M662 466Q778 456 809 494L849 558L706 581ZM827 703Q796 661 876 621Q839 665 851 711M803 815Q847 778 916 757L882 798ZM705 927Q767 962 846 955L843 991H675Z", wash(navy, .32));
  fill(c, "M658 450Q786 355 834 443L821 457Q775 386 658 450M855 697Q877 661 917 687Q905 701 883 691ZM809 806L836 797L884 793Q845 805 809 806", navy);
  fill(c, "M711 525Q752 502 789 505L789 537Q751 539 711 525", C.card);
  fill(c, oval(775, 519, 13, 19), C.ink);
  dot(c, 780, 513, 4.4, C.card);
  fill(c, "M696 531Q743 484 791 493L822 486Q806 499 787 508Q729 519 696 531", C.ink);
  line(c, "M723 530Q768 543 804 536M827 824Q856 842 889 834", navy, 3.5);
  c.restore();
  for (let i = 0; i < 6; i++) line(c, `M${693 + i * 6} 120C612 360 ${705 + i * 11} 443 ${714 - 9 * i} 747`, wash(C.ink, .6), 2);
  // White weave and stripes in the print continue to the edge in the close-up.
  fill(c, "M546 1732L532 1648Q571 1571 643 1514L686 1426L742 1401L835 1472L879 1734Z", silk);
  fill(c, "M551 1619L654 1569L689 1662L682 1737H593ZM730 1416L811 1561L855 1553L845 1637L756 1677L781 1572ZM660 1511L724 1482L752 1537L682 1564Z", navy);
  fill(c, "M521 1257L674 944Q776 1231 886 1517Q746 1437 724 1291L731 1398L690 1431L685 1378Q664 1516 545 1631Z", wash(navy, .84));
  for (let i = 0; i < 27; i++) {
    const x = 480 * rand();
    line(c, `M${323 + x * .71} ${670 + rand() * 451}Q${178 + x} 1380 ${246 + x * 1.2} ${1535 + 120 * rand()}`, wash(C.water, .15), 1.3 + rand());
  }
  grain(c, shape, .47);
  line(c, shape, wash(honey, .67), 15);
  c.restore();
  line(c, shape, C.ink, 5);
  line(c, "M173 567Q63 984 18 1014M159 615C104 987 86 989 0 1105M347 145Q228 252 201 409M723 47Q526-45 374 119", wash(navy, .68), 3.4);
}));

/** Profile looking towards the reply. Base on the rail, height in film units. */
export function profile(c: Pen, x: number, y: number, height: number) {
  c.save(); c.translate(x, y); c.scale(height / 412, height / 412);
  c.drawImage(head(), -160, -412, 320, 550);
  c.restore();
}

const amber = mix(C.proton, C.energy, .4);
const flesh = mix(C.paper, amber, .23);

// Follow both groups of organelles as the waist closes. Turn the next
// division across the last one so the daughters stay in a loose cluster.
function familyCell(c: Pen, t: number, phase: number, branch: number) {
  const angle = (branch === 1 ? -.48 : 1.54) + .22 * sin(21 * branch);
  const split = ease(phase, .78, .22);
  c.save(); c.rotate(angle);
  faded(c, 1 - ease(split, .56, .44), () => {
    const { k, neck, gap, copy } = fission(ease(phase, 0, .96));
    const a = 50 + 24 * k, h = 46 - 12 * k;
    const body = lobes(a, h, neck, gap, (1 - k) * (5 + 2 * sin(t)), true);
    surface(c, body, a + 2, h + 7, flesh);
    c.save(); c.clip(body);
    for (const side of [-1, 1]) {
      const x = side * (.5 * (a + gap) * copy + 6 * (1 - copy));
      const y = -4 * (1 - copy) + 4 * side * sin(branch) * copy;
      for (let i = -1; i <= 1; i++) {
        const theta = i * 1.08 + .23 * sin(t + i + branch);
        const r = 29 - 7 * copy;
        mitochondrion(c, x + side * r * cos(theta), y + r * sin(theta), 18 - 5 * copy,
          { t, angle: 1.3 + side * theta + .38 * sin(t + branch) });
      }
      nucleus(c, x, y, 37 - 11 * copy, { t, alpha: side < 0 ? 1 : copy });
    }
    c.restore();
    rim(c, body, mix(amber, C.machine, .54), 2.4);
  });
  if (split) for (const side of [-1, 1]) faded(c, split, () => {
    const settle = ease(phase, 1.05, 1.34);
    const spacing = 39 - (branch < 4 ? 10 : 3) * settle;
    c.translate(side * (spacing + 4 * sin(branch)), side * 5 * sin(7 * branch));
    c.scale(.695, .695);
    familyCell(c, t + .38 * side, phase - 1, branch * 2 + Number(side > 0));
  });
  c.restore();
}

// The lake portrait in dimensions/ending-art traces the sitter in PxHere
// 7835 and the profile in 750431 (both CC0). Reflect it towards the computer.
// Paint the daughter cells into the wash, leaving her features and hands legible.
function sitter() {
  return cached("passenger", () => plate(560, 556, q => {
    q.translate(-276, -136);
    seated(q, 0);
    q.globalCompositeOperation = "source-atop";
    const random = brushRandom(7835);
    fill(q, "M270 130H840V700H270Z", wash(amber, .13));
    bloom(q, 465, 309, 235, 303, honey, .23, 72);
    for (let j = 0; j < 23; j++) for (let i = 0; i < 21; i++) {
      const x = 275 + 28 * i + 14 * (j % 2) + (random() - .5) * 10;
      const y = 141 + j * 24 + (random() - .5) * 9 + 7 * sin(x / 46);
      const face = x < 624 && y < 329, hand = x < 448 && y > 501 && y < 580;
      const r = 10 + 5 * random();
      q.save();
      q.translate(x, y); q.rotate(6.28 * random()); q.scale(r / 50, r / 50);
      q.globalAlpha = face || hand ? .05 : y < 331 ? .24 : .49 + .16 * random();
      const cell = lobes(50, 46, 0, 0, 8 * sin(i * j), true);
      fill(q, cell, wash(flesh, .48)); line(q, cell, honey, 4.6);
      fill(q, oval(-11, 5, 20, 17), mix(C.machine, C.paper, .24));
      dot(q, -14, 3, 8, navy);
      fill(q, oval(22, -9, 7, 14, -.38), C.proton);
      fill(q, oval(7, 27, 12, 6, -.41), C.proton);
      q.restore();
    }
  }));
}

function passenger(c: Pen, t: number, phase: number, form: number) {
  faded(c, 1 - ease(form, .03, .73), () => {
    c.translate(0, -100 + 1.4 * sin(t));
    c.scale(.8, .8);
    familyCell(c, t, phase, 1);
  });
  faded(c, ease(form, 0, .69), () => {
    c.translate(0, -97);
    const size = .267 * (.72 + .28 * form);
    c.scale(-size, size * (1 + .005 * sin(1.77 * t)));
    c.drawImage(sitter(), -280, -283, 560, 556);
  });
}

// As on the practice desk earlier in the film, with its little row of vents.
function terminal(c: Pen, t: number) {
  const box = (w: number, y: number, h: number) => {
    const path = new Path2D();
    path.roundRect(-w / 2, y, w, h, 7);
    return path;
  };
  const frame = box(160, -152, 111);
  fill(c, frame, silk);
  c.drawImage(cached("enamel", () => plate(160, 111, q => {
    q.translate(80, 152); q.clip(frame);
    bloom(q, -55, -147, 79, 42, C.paper, .82, 41);
    bloom(q, 65, -42, 81, 43, C.machine, .64, 46);
    grain(q, frame, .58);
  })), -80, -152, 160, 111);
  line(c, frame, C.ink, 1.9);
  const face = box(145, -145, 82);
  fill(c, face, C.water); line(c, face, navy, 2.8);
  for (let j = 0; j < 13; j++) line(c, `M${-62 + j * 3} -56l-1 7`, navy, 1);
  dot(c, 65, -53, 3.2, C.ink); dot(c, 65, -53, 2.4, honey);
  for (let i = -1; i <= 1; i++) line(c, `M-62 ${-99 + i * 10}h124`, C.machine, .73);
  for (const [i, v] of tune.entries()) note(c, (i - 2) * 24, -99 - 10 * v, 5, navy);
  // Let one bar finish before bringing the playhead back at the left.
  const beat = (t % 3.6) / 3.6;
  faded(c, ease(beat, 0, .09) * (1 - ease(beat, .88, .12)), () =>
    line(c, `M${lerp(-64, 64, beat)} -128v43`, gold, 1.6));
  const keyboard = "M-76-43H76L86-29V-24H-86V-29Z";
  fill(c, keyboard, silk); line(c, keyboard, C.ink, 1.5);
  for (let j = -9; j <= 9; j++) line(c, `M${j * 8} -40l${j * .52} 10`, C.machine, .89);
  line(c, "M-83-30H83M-79-36H79", navy, .7);
}

export function crossing(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("circle", zh, en);
  const cell = at("细胞大多", "Most of your cells"), family = at("一家人", "they're family");
  const together = at("要走", "and because"), us = at("那我们", "So what about us");
  const machine = at("电脑", "computers"), answer = at("还不算", "Not yet");
  const separate = at("至少今天", "For now");
  const q = ease(t, us, 1.52), reveal = ease(t, answer, 1.05);
  const travel = ease(t, together, us - together);
  const drift = ease(t, separate, m.end("circle") - separate + .6);
  const x = lerp(364 + 221 * travel, 278, q) - 68 * drift;
  const pc = 678 + 72 * drift;
  const y = 444 - 57 * q + 32 * reveal;
  const scale = 2.29 - 1.03 * q;
  const left = y + 3 * sin(t * 1.35), right = y + 3 * cos(t * 1.42);
  const boats = 1 - q + reveal;
  strait(c, t, true);
  c.save(); c.translate(x, left); c.scale(scale, scale);
  const phase = 4 * clamp((t - cell) / Math.max(1.64, family - cell));
  passenger(c, t, phase, ease(t, family + .19, Math.max(.93, together - family - .12)));
  faded(c, boats, () => hull(c, t, travel));
  c.restore();
  faded(c, ease(t, machine), () => {
    c.translate(pc, right); c.scale(scale, scale);
    terminal(c, t - machine);
    faded(c, reveal, () => hull(c, t, drift));
  });
  faded(c, q * (1 - reveal), () => {
    c.drawImage(cached("sea mist", () => plate(960, 260, b => {
      for (let i = 0; i < 14; i++) bloom(b, 75 * i, 149, 198, 79, C.water, .43, 56 + i);
    })), 0, 234, 960, 260);
  });
  faded(c, reveal, () => {
    for (const [u, v, side] of [[x, left, -1], [pc, right, 1]]) {
      const rope = `M${u + side * 132} ${v - 42}q${side * 67} 59 ${side * 185} -31`;
      line(c, rope, navy, 8); line(c, rope, gold, 4); line(c, rope, honey, 1.6);
    }
    say(c, tr("还不是同一条船", "Not yet the same boat"), 480, 76,
      { size: 41, weight: 670, color: C.paper, halo: false });
  });
}
