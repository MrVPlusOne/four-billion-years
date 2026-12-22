import { tr } from "../../i18n";
import { arrow, C, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { chromosomePaint } from "../../sims/chromosome-art";
import { specimens } from "../../sims/redqueen-art";
import { mito, nucleus } from "../../sims/symbiosis-art";
import { ellipse, note, washShape } from "./plate";
import { cat, desert, flower, pea, pod, seedlings, snail, worms } from "./shuffle-specimens";

const ink = C.inkSoft, blue = C.membrane, gold = C.energy, red = C.selfish, green = C.ok;
const dark = mix(ink, red, .4);

export function shuffleDrawing(name: string, mark: string) {
  const canvas = plate(520, 300, c => {
    const paper = new Path2D("M21 119Q38 2 212 25C392 49 421 -17 488 87Q553 277 356 273C203 265 2 337 21 119Z");
    c.save(); c.clip(paper);
    bloom(c, 162, 142, 161, 129, blue, .13, 8);
    bloom(c, 343, 181, 203, 93, gold, .11, 12);
    grain(c, paper, .25);
    c.restore();
    draw(c, name, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function draw(c: Pen, name: string, mark: string) {
  switch (name) {
    case "whiptail": case "eggs": return desert(c, mark);
    case "cost": return cost(c, mark);
    case "twigs": return branches(c, mark);
    case "pod": return mark === "fisher" || mark === "manygenes" ? heights(c, mark) : pod(c, mark);
    case "flower": return flower(c, mark);
    case "copies": return copies(c, mark);
    case "insert": return insertion(c, mark);
    case "ribbon": return ribbons(c, mark);
    case "pond": return population(c, mark);
    case "ratchet": return wheel(c, mark);
    case "mitochondria": return transfer(c, mark);
    case "worm": return worms(c, mark);
    case "snail": {
      if (mark === "generation") return generationTime(c);
      if (mark === "match") {
        const art = specimens(c);
        art.key(275, 73, 0, 4); art.lock(260, 216, 0, 4);
      } else {
        snail(c);
        if (mark === "race" || mark === "survey") {
          note(c, 135, 278, tr("感染比例", "Infected") + (mark === "race" ? " ↑" : ""));
          note(c, 374, 278, tr("雄螺比例", "Males") + (mark === "race" ? " ↑" : ""));
        }
      }
      return;
    }
    case "cousins": return pedigree(c, mark);
    case "blood": return blood(c, mark);
    case "height": return heights(c, mark);
    case "seedlings": return seedlings(c, mark);
    case "paw": return cat(c, mark);
    default: throw new Error("Missing Genetic Shuffle plate " + name);
  }
}

function oval(c: Pen, x: number, y: number, w: number, h: number, color: string) {
  washShape(c, ellipse(x, y, w, h), color, x, y, w, h);
}

function cost(c: Pen, mark: string) {
  if (mark === "care") {
    const nest = new Path2D("M173 181Q297 201 458 174Q418 270 328 258Q220 268 173 181Z");
    for (const x of [248, 312, 373]) {
      oval(c, x, 165, 32, 43, gold);
      const beak = new Path2D(`M${x - 16} 148l-49 -38l15 42l29 8Z`);
      fill(c, beak, C.proton); line(c, beak, ink);
      dot(c, x, 146, 4, C.ink);
    }
    washShape(c, nest, dark, 316, 216, 140, 46);
    c.save(); c.clip(nest);
    for (let i = 0; i < 25; i++) line(c, `M158 ${144 + i * 5}q151 ${(i % 2 ? 1 : -1) * 80} 334 6`, wash(C.paper, .54), 1.4);
    c.restore();
    const bird = new Path2D("M12 257L35 198Q58 123 75 77C93 10 174 22 171 76Q178 93 152 109Q151 204 56 219Z");
    washShape(c, bird, blue, 93, 129, 81, 119);
    fill(c, "M165 74L207 96L160 91Z", ink);
    dot(c, 148, 64, 7, ink); dot(c, 149, 61, 2.3, C.paper);
    line(c, "M201 96q-12 20 12 27t4 18", green, 6);
    for (let i = 0; i < 10; i++) line(c, `M${40 + 4 * i} ${186 + 2 * i}Q137 124 106 105`, ink, 1.2);
    return;
  }
  const dna = mark === "half" || mark === "whole";
  const strip = chromosomePaint(c);
  for (let side = 0; side < 2; side++) {
    const x = 133 + 253 * side;
    note(c, x, 30, side ? tr("克隆", "Cloning") : tr("交配", "Mating"));
    if (dna) {
      for (let i = 0; i <= 1; i++) strip(x - 72, 71 + 23 * i, 144, i);
      arrow(c, x, 114, x, 160, ink, 2);
      if (!side || mark === "whole") {
        strip(x - 72, 190, 144, 0);
        strip(x - 72, 213, 144, side ? 1 : 2);
        note(c, x, 264, side ? tr("母亲的全套", "All from mother") : tr("母亲的一半", "Half from mother"));
      }
      continue;
    }
    oval(c, x, 81, 17, 17, side ? gold : blue);
    line(c, `M${x} 98v24m-61 38v-38h122v38`, ink);
    oval(c, x - 61, 181, 17, 17, side ? gold : blue);
    if (side) oval(c, x + 61, 181, 17, 17, gold);
    else { c.fillStyle = C.dead; c.fillRect(x + 44, 164, 34, 34); }
    note(c, x, 242, side ? tr("两个女儿", "Two daughters") : tr("一个女儿", "One daughter"));
  }
}

function branches(c: Pen, mark: string) {
  const rnd = brushRandom(816);
  const split = (x: number, y: number, w: number, n: number) => {
    if (!n) return;
    for (const s of [-1, 1]) {
      const end = x + s * w, dy = 29 + rnd() * 17;
      const twig = n === 1 && rnd() < .25 && mark !== "pod";
      line(c, `M${x} ${y}q0 ${-dy * .6} ${s * w} ${-dy}`, twig ? green : ink, twig ? 4 : n);
      if (twig) dot(c, end, y - dy, 5, green);
      split(end, y - dy, w / 2, n - 1);
    }
  };
  line(c, "M260 267V218", ink, 9);
  split(260, 218, 118, 5);
  if (mark !== "pod") note(c, 260, 281, tr("绿枝 · 只靠克隆", "Green tips · cloning only"));
}

// A dark insertion breaks the same strip in the parent, the gametes and
// the new pea. In the blood example the arc stands for an allele, not a cell.
function copy(c: Pen, x: number, y: number, changed: boolean, sickle = false) {
  if (sickle) {
    if (!changed) {
      oval(c, x, y, 14, 14, red); oval(c, x, y, 6, 6, C.paper);
    } else {
      const curve = new Path2D(`M${x + 12} ${y - 12}c-32 -10 -34 35 0 25q-22 -10 0 -25Z`);
      washShape(c, curve, ink, x, y, 14, 14);
    }
    return;
  }
  line(c, `M${x - 37} ${y - 5}h74m-74 10h74`, ink, 2);
  for (let k = -34; k < 37; k += 5) line(c, `M${x + k} ${y - 5}v10`, ink, 1.4);
  if (changed) {
    c.fillStyle = red; c.fillRect(x - 10, y - 9, 20, 18);
    for (let j = -6; j <= 6; j += 4) line(c, `M${x + j} ${y - 6}v12`, C.paper, 1.4);
  }
}

function copies(c: Pen, mark: string) {
  if (["twocopies", "good", "broken", "hidden"].includes(mark)) {
    pea(c, 110, 148, 78);
    line(c, "M109 117L273 65M109 179L273 230", ink, 1.5);
    for (let i = 0; i < 2; i++) {
      const y = 100 + 107 * i;
      c.save(); c.translate(356, y); c.scale(2.5, 2); copy(c, 0, 0, Boolean(i)); c.restore();
      if (!i && mark !== "twocopies") note(c, 356, y - 43, tr("好拷贝", "Working"));
      if (i && (mark === "broken" || mark === "hidden")) note(c, 356, y + 48, tr("坏拷贝", "Broken"));
    }
    return;
  }
  if (mark === "draws" || mark === "eggdraw") {
    for (const [i, x] of [138, 382].entries()) {
      if (i && mark !== "eggdraw") continue;
      note(c, x, 42, i ? tr("卵细胞", "Egg") : tr("精子", "Sperm"));
      for (const side of [-1, 1]) {
        copy(c, x + side * 54, 101, side > 0);
        arrow(c, x + side * 54, 124, x + side * 11, 205, ink, 2);
        note(c, x + side * 76, 167, "½", C.ink, 27);
      }
      note(c, x, 235, "?", ink, 32);
    }
    return;
  }
  if (mark === "self" || mark === "same" || mark === "outsider") {
    const strip = chromosomePaint(c);
    for (let i = 0; i < 3; i++) {
      if (i && mark === "self" || i === 2 && mark !== "outsider") break;
      const x = 94 + 168 * i;
      if (i) arrow(c, x - 112, 131, x - 59, 131, ink, 1.9);
      strip(x - 47, 105, 94, 0); strip(x - 47, 156, 94, i === 1 ? 0 : 1);
      note(c, x, 213, [tr("两种", "Two versions"), tr("只剩一种", "One left"), tr("配偶带来", "From a mate")][i]);
    }
    return;
  }
  if (mark === "trade" || mark === "commoner") {
    for (const [i, x] of [134, 385].entries()) {
      if (i && mark === "trade") break;
      oval(c, x, 141, 92, 57, C.water);
      copy(c, x - 30, 141, true, true); copy(c, x + 30, 141, Boolean(i), true);
      note(c, x, 234, i ? tr("镰状细胞病", "Sickle-cell disease") : tr("携带者", "Carrier"));
    }
    return;
  }
  if (mark === "quarter" || mark === "twohalves" || mark === "odds") {
    // Follow just the outcome in the story. Each parent contributes once.
    for (const side of [-1, 1]) {
      const x = 260 + side * 150;
      note(c, x, 32, tr("携带者", "Carrier"));
      oval(c, x, 85, 76, 34, C.water);
      copy(c, x + 28 * side, 85, false, true);
      copy(c, x - 28 * side, 85, true, true);
      if (mark === "quarter") continue;
      arrow(c, x - side * 28, 127, 260 + side * 40, 184, ink, 2);
      note(c, x, 166, "½", C.ink, 28);
    }
    if (mark === "quarter") {
      note(c, 260, 210, tr("孩子会拿到哪两份？", "Which two copies reach the child?"));
    } else {
      oval(c, 260, 219, 72, 32, C.water);
      for (const side of [-1, 1]) copy(c, 260 + side * 27, 219, true, true);
      note(c, 260, 274, mark === "odds" ? "½ × ½ = ¼" : tr("两份镰状拷贝", "Two sickle copies"));
    }
    return;
  }

  // Use the same pair as the drying experiment: sperm contributes the
  // working copy in the first pea, and both copies are broken in the next.
  const centres = mark === "pairpeas" ? [140, 380] : [260];
  for (const [i, x] of centres.entries()) {
    const wrinkled = i === 1;
    for (const side of [-1, 1]) {
      const px = x + 57 * side;
      note(c, px, 34, side < 0 ? tr("精子", "Sperm") : tr("卵细胞", "Egg"));
      copy(c, px, 73, wrinkled || side > 0);
      arrow(c, px, 95, x + 26 * side, 133, ink, 2);
    }
    pea(c, x, 201, 64, wrinkled);
    copy(c, x, 187, wrinkled); copy(c, x, 211, true);
    if (mark !== "neighbours") note(c, x, 282, wrinkled ? tr("皱粒", "Wrinkled") : tr("圆粒", "Round"));
  }
}

// One generation on each side of the comparison, at very different rates.
function generationTime(c: Pen) {
  const rod = (x: number, y: number) => {
    const wall = new Path2D();
    wall.roundRect(x - 33, y - 16, 66, 32, 16);
    washShape(c, wall, green, x, y, 33, 16);
    line(c, `M${x - 20} ${y}q9 -15 16 -1t15 -2t9 4`, ink, 1.6);
  };
  rod(76, 92); rod(212, 62); rod(212, 122);
  for (const side of [-1, 1]) arrow(c, 116, 92, 166, 92 + 26 * side, ink, 2);
  note(c, 144, 196, tr("有些细菌", "Some bacteria"));
  note(c, 144, 235, tr("约 20 分钟", "About 20 minutes"));
  for (const [x, r] of [[342, 18], [419, 12]]) {
    oval(c, x, 155 - r * 5, r, r * 1.13, gold);
    const torso = new Path2D(`M${x - r * 1.43} 153q0 ${-r * 3.5} ${r * 1.43} ${-r * 3.5}t${r * 1.43} ${r * 3.5}Z`);
    washShape(c, torso, blue, x, 153 - r * 1.75, r * 1.43, r * 1.75);
  }
  note(c, 379, 196, tr("人", "Humans"));
  note(c, 379, 235, tr("约 20 至 30 年", "About 20–30 years"));
}

function insertion(c: Pen, mark: string) {
  if (mark === "starch" || mark === "missing") {
    for (let i = 0; i < 2; i++) {
      const y = 87 + i * 129;
      copy(c, 76, y - 16, Boolean(i)); copy(c, 76, y + 16, Boolean(i));
      if (i && mark === "starch") continue;
      arrow(c, 126, y, 177, y, ink, 2);
      const enzyme = new Path2D(`M205 ${y - 25}q29 -16 40 1l-18 15l14 14q16 32 -29 30q-35 -4 -7 -60Z`);
      if (i) line(c, "M183 189L250 244M183 244L250 189", red, 3);
      else washShape(c, enzyme, C.machine, 219, y, 33, 35);
      // Other enzymes still store some of the sugar when this one is lost.
      for (let j = 0; j < 16; j++) {
        const left = i ? (j < 8 ? 288 + 15 * j : 295 + (j - 8) % 4 * 46)
          : (j > 10 ? 432 - (j - 10) * 12 : 300 + j * 15);
        const dy = i ? (j < 8 ? 0 : j < 12 ? -28 : 28) : j > 10 ? (j - 10) * -10 : 0;
        dot(c, left, y + dy, 8.1, ink); dot(c, left, y + dy, 6.5, gold);
      }
    }
    return;
  }
  const strip = chromosomePaint(c);
  strip(61, 83, 345, 0);
  strip(61, 198, 400, 0);
  if (mark === "insert") return;
  for (let i = 0; i < 2; i++) line(c, `M220 95L${220 + i * 56} 183`, ink, 1.5);
  c.fillStyle = red; c.fillRect(220, 187, 56, 22);
  for (let i = 0; i < 6; i++) line(c, `M${226 + 8 * i} 189v18`, C.paper, 1.45);
  note(c, 249, 246, tr("插入约 800 个字母", "About 800 letters inserted"));
}

function ribbons(c: Pen, mark: string) {
  const strip = chromosomePaint(c);
  if (["extra", "duplicate", "keep"].includes(mark)) {
    for (let i = 0; i < 2; i++) {
      const y = 95 + 104 * i;
      strip(30, y, 100, i);
      if (mark === "extra") continue;
      arrow(c, 141, y, 181, y, ink, 1.8);
      strip(203, y - 17, 100, i); strip(203, y + 17, 100, i);
      if (mark === "keep") {
        arrow(c, 315, y + (i ? 17 : -17), 368, y, ink, 1.8);
        strip(387, y, 100, i);
      }
    }
    note(c, 80, 253, tr("母亲", "Mother"));
    if (mark !== "extra") note(c, 253, 253, tr("额外复制", "Copy again"));
    if (mark === "keep") note(c, 437, 253, tr("卵子", "Egg"));
    return;
  }
  if (mark === "ysite" || mark === "block") {
    for (let i = 0; i < 2; i++) {
      const y = 86 + 105 * i;
      note(c, 47, y, i ? "Y" : "X", C.ink, 30);
      strip(83, y, i ? 180 : 380, i);
    }
    if (mark === "block") {
      line(c, "M112 213v15H241V213", C.ink, 2);
      note(c, 190, 261, tr("很少交换", "Very little exchange"));
    }
    return;
  }
  if (mark === "seventeen" || mark === "loss") {
    note(c, 123, 39, tr("祖先", "Ancestor"));
    // Area shows the contrast without pretending the ancestral count is exact.
    const field = (x: number, n: number) => {
      for (let j = 0; j < n; j++) dot(c, x + 7 * (j % 30), 77 + 7 * Math.floor(j / 30), 2.55, j < 17 ? green : C.machine);
    };
    field(22, 600); note(c, 123, 254, "> 600");
    if (mark === "loss") {
      arrow(c, 239, 146, 286, 146, ink, 2);
      note(c, 394, 39, tr("人的 Y", "Human Y")); field(294, 17); note(c, 394, 254, "17");
    }
    return;
  }
  for (let i = 0; i < (mark === "homologues" || mark === "sites" ? 2 : 1); i++) {
    const y = i ? 190 : 101;
    strip(57, y, 405, i);
    for (const [x, width] of [[102, 26], [172, 41], [291, 19], [375, 55]]) {
      const shape = new Path2D();
      shape.roundRect(x, y - 13, width, 26, 3);
      washShape(c, shape, i ? gold : blue, x + width / 2, y, width / 2, 13);
    }
    if (mark === "homologues") note(c, 258, y + 44, i ? tr("来自父亲", "From his father") : tr("来自母亲", "From his mother"));
  }
  if (mark === "sites") {
    c.setLineDash([6, 5]); line(c, "M160 66V225M225 66V225", ink, 2.5); c.setLineDash([]);
    note(c, 192, 252, tr("同一个位置", "Same position"));
  } else if (mark === "chromosome") {
    note(c, 193, 48, tr("基因", "Gene")); arrow(c, 193, 66, 193, 82, ink, 1.8);
    line(c, "M57 137v15H462V137", ink, 2);
    note(c, 260, 193, tr("染色体", "Chromosome"));
  }
}

function cross(c: Pen, x: number, y: number) {
  line(c, `M${x - 8} ${y - 9}l16 18m-16 0l16 -18`, red, 3.5);
}

function population(c: Pen, mark: string) {
  const strip = chromosomePaint(c);
  if (mark === "twoideas" || mark === "siblings") {
    if (mark === "twoideas") {
      strip(53, 91, 151, 0); strip(53, 138, 151, 1);
      cross(c, 98, 91); cross(c, 167, 138);
      const art = specimens(c);
      art.key(390, 60, 1, 2.3); art.lock(378, 151, 1, 2.3);
      note(c, 127, 225, tr("一起传的损伤", "Linked damage"));
      note(c, 382, 225, tr("会变的对手", "A changing foe"));
      return;
    }
    for (let i = 0; i < 2; i++) strip(165, 49 + i * 34, 190, i);
    for (let j = 0; j < 3; j++) {
      const x = 30 + 162 * j, d = 38 + 21 * j;
      arrow(c, 260, 112, x + 65, 172, ink, 2);
      strip(x, 197, d, j % 2, "left"); strip(x + d, 197, 134 - d, 1 - j % 2, "right");
      strip(x, 235, 134, 2);
    }
    return;
  }
  const lost = mark === "click" || mark === "survivors";
  const fresh = mark === "pond";
  for (let i = 0; i < 4; i++) {
    const y = 56 + i * 60;
    c.save(); if (!i && lost) c.globalAlpha = .22;
    oval(c, 46, y, 24, 18, C.water);
    dot(c, 56, y - 2, 4, C.ink);
    line(c, `M26 ${y}q-10 6 -14 19M54 ${y - 8}q-4 -17 18 -23`, ink, 1.1);
    strip(90, y, 142, 0);
    if (!fresh) for (let j = 0; j < i; j++) cross(c, 124 + 39 * j, y);
    c.restore();
    if (!i && lost) {
      line(c, "M87 39L230 72", ink, 2.1);
      continue;
    }
    if (mark !== "survivors") continue;
    arrow(c, 250, y, 302, y, ink, 2);
    strip(326, y, 142, 0);
    for (let j = 0; j < i; j++) cross(c, 360 + 39 * j, y);
  }
  if (mark === "survivors") {
    note(c, 399, 57, tr("最少一处", "At least one"));
    line(c, ellipse(394, 116, 82, 25), green, 2.5);
  } else if (!fresh) {
    for (let i = 0; i < 4; i++) note(c, 275, 56 + i * 60, String(i));
    if (lost) note(c, 394, 56, tr("没有后代", "No young"));
  }
}

function wheel(c: Pen, mark: string) {
  const angle = Math.PI / 7;
  c.save(); c.translate(218, 151);
  if (mark !== "teeth") c.rotate(angle);
  const gear = new Path2D();
  for (let j = 0; j < 14; j++) {
    const a = j * angle;
    gear.lineTo(99 * Math.cos(a), 99 * Math.sin(a));
    gear.lineTo(121 * Math.cos(a), 121 * Math.sin(a));
  }
  gear.closePath();
  washShape(c, gear, gold, 0, 0, 121, 121);
  oval(c, 0, 0, 88, 88, C.paper);
  for (let k = 0; k < 6; k++) {
    c.rotate(Math.PI / 3);
    line(c, "M0 0V-87", ink, 14); line(c, "M0 0V-87", gold, 10);
  }
  oval(c, 0, 0, 24, 24, C.machine); dot(c, 0, 0, 7, C.ink);
  c.restore();
  const pawl = new Path2D("M318 151L397 75Q412 63 427 83Q434 105 411 111L343 151Z");
  washShape(c, pawl, C.machine, 380, 110, 60, 41);
  dot(c, 410, 93, 9, ink); dot(c, 409, 92, 4.5, C.paper);
  line(c, "M87 161Q83 94 130 52", ink, 2.4);
  arrow(c, 119, 62, 139, 44, ink, 2.4);
  if (mark === "pawl") note(c, 416, 190, tr("卡住", "Caught"));
}

function transfer(c: Pen, mark: string) {
  mito(c, 111, 132, 193, 101, -.24);
  if (mark === "lodger") {
    mito(c, 320, 83, 132, 70, -.1); mito(c, 393, 197, 139, 77, .3);
    arrow(c, 215, 122, 247, 91, ink, 2); arrow(c, 215, 146, 311, 185, ink, 2);
    return;
  }
  const ring = mark === "linked";
  if (ring) {
    line(c, "M111 117L318 49M111 151L318 224", ink, 1.5);
    line(c, ellipse(363, 137, 94), blue, 5); cross(c, 455, 139); dot(c, 364, 43, 12, green);
    note(c, 364, 267, tr("同一个环", "One ring"));
    return;
  }
  nucleus(c, 384, 142, 111);
  arrow(c, 185, 134, 281, 134, green, 2.2);
  const strip = chromosomePaint(c);
  strip(309, 103, 147, 0); strip(309, 171, 147, 1);
  dot(c, 356, 103, 10, green); dot(c, 356, 171, 10, C.machine);
  if (mark === "odds") {
    note(c, 380, 68, "½", C.ink, 26); note(c, 380, 209, "½", C.ink, 26);
  }
}

function pedigree(c: Pen, mark: string) {
  const child = mark === "double" || mark === "both";
  line(c, "M260 49V77H106V106M260 77H414V106M106 118V169M414 118V169", ink, 2);
  if (child) line(c, "M106 176V214H414V176M260 214V252", ink, 2);
  for (const [x, y] of [[260, 40], [106, 111], [414, 111], [106, 176], [414, 176]]) {
    oval(c, x, y, 38, 23, C.paper);
    dot(c, x - 13, y, 8, red); dot(c, x + 13, y, 8, C.machine);
  }
  if (child) {
    oval(c, 260, 257, 38, 23, C.paper);
    if (mark === "both") for (const x of [247, 273]) dot(c, x, 257, 8, red);
  } else note(c, 260, 248, tr("红点 · 同一份改动", "Red · the same inherited change"));
}

function blood(c: Pen, mark: string) {
  const disc = (x: number, y: number, sickle = false, infected = false) => {
    c.save(); c.translate(x, y); c.rotate(-.21);
    if (sickle) {
      const moon = new Path2D("M75 -53C-83 -123 -136 103 72 63Q-87 20 75 -53Z");
      washShape(c, moon, red, -14, 0, 80, 69);
      for (let k = 0; k < 6; k++) line(c, `M${33 - k * 9} ${-57 + k * 3}C-79 -56 -104 55 ${44 - k * 12} ${56 - 4 * k}`, wash(dark, .7), 1.27);
    } else {
      oval(c, 0, 0, 88, 73, red); oval(c, -3, -4, 47, 35, mix(C.paper, red, .19));
      line(c, "M-77 4Q-64 61 6 59Q45 60 70 30", wash(C.paper, .73), 2);
    }
    if (infected) {
      const px = sickle ? -48 : -5;
      line(c, ellipse(px, -4, 15, 17), blue, 5);
      dot(c, px + 13, -11, 5, dark);
      dot(c, px - 7, 7, 3.5, green);
    }
    c.restore();
  };
  if (mark === "malaria" || mark === "clear" || mark === "removed") {
    disc(121, 143, false, true); note(c, 121, 256, tr("受到感染", "Infected"));
    if (mark === "malaria") return;
    arrow(c, 224, 141, 294, 141, ink, 2);
    if (mark === "removed") {
      const cell = new Path2D("M275 146Q278 34 382 36Q471 26 490 111Q522 224 426 244Q303 262 275 146Z");
      washShape(c, cell, C.water, 389, 143, 116, 101);
      oval(c, 434, 147, 27, 44, C.machine);
    }
    disc(390, 139, true, true);
    note(c, 390, 273, mark === "removed" ? tr("可能被清除", "May be cleared") : tr("缺氧时", "Low oxygen"));
    return;
  }
  if (mark === "angola" || mark === "carrier") {
    if (mark === "angola") {
      for (let i = 0; i < 100; i++) copy(c, 83 + i % 10 * 40, 22 + 28 * Math.floor(i / 10), i < 18, true);
    } else {
      copy(c, 93, 142, false, true); copy(c, 159, 142, true, true);
      note(c, 126, 212, tr("各一份", "One of each")); disc(389, 142);
    }
    return;
  }
  disc(120, 141);
  if (mark === "blood" || mark === "fibres") {
    line(c, "M120 110L320 48M120 163L320 229", ink, 1.45);
    oval(c, 368, 139, 102, 103, C.paper);
    const rnd = brushRandom(61);
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4, r = 77 * Math.sqrt(rnd());
      const x = mark === "blood" ? r * Math.cos(a) : (i % 6 - 2.5) * 21;
      const y = mark === "blood" ? r * Math.sin(a) : (Math.floor(i / 6) - 2) * 31;
      oval(c, 368 + x, 139 + y, 11, 12, red);
    }
  } else {
    arrow(c, 225, 141, 283, 141, ink, 2);
    disc(388, 141, true);
    note(c, 388, 251, tr("缺氧时", "Low oxygen"));
  }
}

function heights(c: Pen, mark: string) {
  if (mark === "heightgenes" || mark === "millimetre") {
    const strip = chromosomePaint(c);
    for (let j = 0; j < 3; j++) {
      const y = 69 + 76 * j;
      strip(43, y, 431, j % 2);
      for (let i = 0; i < 18; i++) {
        const x = 56 + i * 23 + 7 * Math.sin(i * j + 2);
        line(c, `M${x} ${y - 7}v-14`, ink, 1.4);
        dot(c, x, y - 21, j === 1 && i === 5 && mark === "millimetre" ? 8 : 3.1, green);
      }
    }
    if (mark === "millimetre") note(c, 260, 268, tr("一处常差一毫米左右", "Often about 1 mm per site"));
    return;
  }
  if (mark === "fisher" || mark === "manygenes") {
    pea(c, 86, 143, 41); pea(c, 189, 141, 41, true);
    if (mark === "fisher") return;
    for (let i = -13; i <= 13; i++) {
      const x = 373 + 8.7 * i, h = 150 * Math.exp(-.014 * i * i);
      line(c, `M${x} 218v${-h}`, blue, 6);
    }
    line(c, "M245 224H500", ink, 1.6);
    return;
  }
  const centuries = mark === "century" || mark === "living";
  const figures = centuries ? [179, 203] : [165, 181, 186, 167, 201, 189, 173, 193, 163];
  figures.forEach((h, i) => {
    const x = centuries ? (i ? 358 : 158) : 45 + 54 * i;
    c.save(); c.translate(x, 239); c.scale(h / 200, h / 200);
    const coat = new Path2D("M-5 -165Q-21 -165 -22 -152L-27 -96L-20 -95L-13 -129L-10 -109L-25 -60H-15L-12 -4L-20 0H-4L0 -60L4 0H20L12 -4L15 -60H25L10 -109L13 -129L20 -95L27 -96L22 -152Q21 -165 5 -165Z");
    washShape(c, coat, blue, 0, -90, 25, 90);
    oval(c, 0, -181, 13, 17, gold);
    fill(c, "M-14 -175Q-21 -206 5 -198Q24 -192 14 -172Q11 -181 6 -186Q-4 -175 -14 -175Z", ink);
    c.restore();
    if (centuries) {
      note(c, x, 266, i ? "1996" : "1896");
      line(c, `M${x} ${239 - h}h${i ? -119 : 121}`, ink, 1.35);
    }
  });
  line(c, "M18 240H502", ink, 1.5);
  if (centuries) {
    line(c, "M260 36V60M255 41L260 36L265 41M255 55L260 60L265 55", ink, 2.3);
    note(c, 260, 93, tr("约 20 厘米", "≈ 20 cm"));
  }
}
