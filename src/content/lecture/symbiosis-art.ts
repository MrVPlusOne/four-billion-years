import { tr } from "../../i18n";
import { C, arrow, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { blobPath } from "../../sims/cell-kit";
import { hostSurface, mito, nucleus } from "../../sims/symbiosis-art";
import { chromosome, tendrils } from "../../sims/merger-art";
import { bilayer, pumpBody, turbine } from "../../sims/crista";
import { proteinSurface } from "../../sims/protein-surface";
import { ellipse, note, washShape } from "./plate";

const ink = C.inkSoft, blue = C.membrane, ochre = C.energy, green = C.ok, red = C.selfish;
const bark = mix(ink, C.proton, .25);
const rotor = turbine(), membrane = bilayer(), pump = pumpBody();
const ribosome = proteinSurface(108, 80, [[29, 34, 25, 26, 10], [56, 23, 20, 19], [77, 31, 24, 22, 8],
[43, 58, 32, 16], [70, 61, 19, 15], [25, 20, 10, 14, 12], [85, 41, 17, 12, 14]]);

export function symbiosisDrawing(name: string, mark: string) {
  const canvas = plate(520, 302, c => {
    const field = new Path2D("M24 142Q27 24 169 30C256 30 383 -10 470 53Q535 121 472 243Q428 295 277 275C135 268 10 307 24 142Z");
    c.save();
    c.clip(field);
    bloom(c, 170, 158, 191, 109, blue, .14, 92);
    bloom(c, 369, 153, 160, 117, C.machine, .13, 61);
    grain(c, field, .28);
    c.restore();
    paint(c, name, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function paint(c: Pen, name: string, mark: string) {
  switch (name) {
    case "woods": return woods(c, mark);
    case "kin": return kin(c, mark);
    case "cell": return liver(c, mark);
    case "loop": return genome(c, mark);
    case "egg": return gametes(c, mark);
    case "ear": return hearing(c, mark);
    case "binding": return pocket(c, mark);
    case "evidence": return evidence(c, mark);
    case "tree": return ancestry(c, mark);
    case "seabed": return mud(c, mark);
    case "surface": return volume(c, mark);
    case "mangrove": case "pouches": return thread(c, mark);
    case "scraps": return scraps(c, mark);
    case "pollen": return pollen(c, mark);
    case "yeast": return yeast(c, mark);
    case "families": return families(c, mark);
    case "maize": case "leaf": return maize(c, mark);
    case "hatena": return hatena(c, mark);
    default: throw new Error("Missing symbiosis plate " + name);
  }
}

function oval(c: Pen, x: number, y: number, w: number, h: number, colour: string) {
  washShape(c, ellipse(x, y, w, h), colour, x, y, w, h);
}

function woods(c: Pen, mark: string) {
  const random = brushRandom(91);
  c.save();
  const hill = new Path2D("M14 157Q47 8 228 17T494 92L500 232Q364 291 120 262Q8 257 14 157Z");
  c.clip(hill);
  for (let j = 0; j < 42; j++) {
    const x = 10 + random() * 496, y = 96 + random() * 69, dx = 18 * random() - 9;
    const depth = (y - 96) / 69;
    const pen = mix(C.water, ink, .25 + depth * .46);
    line(c, `M${x} ${y}l${dx} -165`, pen, 2 + 6 * depth);
    for (let k = 0; k < 9; k++) {
      const sy = -30 - 10 * k, d = k % 2 ? 1 : -1;
      const bx = x - dx * sy / 165;
      line(c, `M${bx} ${y + sy}q${d * 12} -5 ${d * 21} -20l${d * 6} -13m${-d * 13} 22l${d * 16} -5`, pen, .96);
    }
  }
  const earth = new Path2D("M0 155Q96 126 210 148T525 131V308H0Z");
  washShape(c, earth, bark, 265, 230, 248, 84);
  for (let i = 0; i < 135; i++) {
    const x = random() * 520, y = 165 + random() * 100;
    line(c, `M${x} ${y}l${random() * 18} -2`, wash(ink, .44), .95);
  }
  c.restore();
  if (mark === "opening") {
    const bone = new Path2D("M147 226Q127 235 120 220Q116 213 121 206Q114 190 133 188L148 196Q216 204 260 179Q265 161 279 166Q301 171 293 185Q303 205 277 204L265 200Q201 226 147 226Z");
    washShape(c, bone, C.paper, 205, 201, 96, 27);
    line(c, "M137 210Q168 222 251 195M140 215Q171 225 226 205M270 177Q266 189 277 194", bark, 1.3);
    return;
  }
  // Marks in the soil count individuals, without reconstructing the burial layout.
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 37, y = 190 + Math.cos(i) * 5;
    oval(c, x, y, 12, 15, i < 5 ? ochre : C.dead);
  }
  note(c, 135, 235, tr("一家人 · 5", "Family · 5"));
  note(c, 299, 235, tr("随从 · 4", "Attendants · 4"));
  if (mark === "nearby") {
    for (const x of [427, 463]) oval(c, x, 182, 12, 15, ochre);
    note(c, 444, 230, "+ 2");
  }
}

function kin(c: Pen, mark: string) {
  if (mark === "ending" || mark === "nuclear") {
    const ring = mark === "ending";
    for (const [x, name, colour] of [[114, tr("菲利普", "Philip"), ochre], [406, tr("伊丽莎白", "Elizabeth"), green]] as const) {
      note(c, x, 31, name);
      nucleus(c, x, 93, 43);
      mito(c, x + (x === 114 ? 72 : -72), 93, 60, 30, -.5);
      if (!ring) arrow(c, x, 145, x === 114 ? 231 : 289, 191, colour, 3);
    }
    if (ring) arrow(c, 333, 119, 326, 194, green, 3);
    nucleus(c, 260, 216, 43);
    mito(c, 332, 216, 60, 30, -.5);
    note(c, 260, 281, tr("查尔斯", "Charles"));
    return;
  }
  if (mark === "pedigrees" || mark === "route") {
    for (let i = 0; i < 36; i++) {
      const x = 66 + (i % 6) * 77, y = 16 + Math.floor(i / 6) * 46;
      const tint = mark === "route" ? ochre : C.machine;
      line(c, `M${x} ${y}v13h-18v12m18 -12h18v12`, tint, 2.3);
      for (const [a, b] of [[0, 0], [-18, 26], [18, 26]]) oval(c, x + a, y + b, 5, 5, tint);
    }
    return;
  }
  // Before the first bet the genealogy shows kinship only.
  line(c, "M129 50V29H391V50M129 81V87M129 120V144M129 174V181M129 214V231M391 81V87M391 120V152M315 180V153H467V180M353 153V180M391 153V180M429 153V180", ink, 2);
  for (const [x, y] of [[129, 65], [391, 65], [129, 159], [129, 246]]) oval(c, x, y, 14, 14, C.machine);
  for (let i = 0; i < 5; i++) oval(c, 315 + i * 38, 193, 10, 10, C.machine);
  note(c, 129, 104, tr("皇后的姐姐", "Alexandra's sister"));
  note(c, 391, 104, tr("亚历山德拉", "Alexandra"));
  note(c, 129, 198, tr("菲利普的母亲", "Philip's mother"));
  note(c, 129, 281, tr("菲利普", "Philip"));
  note(c, 391, 234, tr("五个孩子", "Five children"));
}

function cell(c: Pen, x: number, y: number, r: number) {
  blobPath(c, x, y, r);
  hostSurface(c, x, y, r);
  nucleus(c, x, y, r * .32);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4, d = r * (.49 + i * .022);
    mito(c, x + d * Math.cos(a), y + d * Math.sin(a), r * .27, r * .134, a + 1.15);
  }
}

function liver(c: Pen, mark: string) {
  if (mark === "engulf") {
    c.save();
    const shape = new Path2D("M336 101C403 114 405 21 305 26C167 24 86 48 95 158Q93 257 210 276C300 298 407 258 369 207C346 180 335 235 282 194Q232 117 336 101Z");
    washShape(c, shape, blue, 230, 146, 163, 124);
    nucleus(c, 189, 149, 49);
    for (let i = 0; i < 7; i++) line(c, `M142 ${93 + i * 4}Q263 ${23 + i * 6} 339 ${57 + i * 6}`, wash(ink, .58), 1);
    mito(c, 355, 151, 105, 56, -.25, 1);
    c.restore();
    return;
  }
  cell(c, 157, 147, 122);
  if (mark === "copies") {
    for (let i = 0; i < 20; i++) mito(c, 320 + (i % 4) * 48, 62 + Math.floor(i / 4) * 43, 40, 20, -.36);
    return;
  }
  if (mark === "core" || mark === "nuclearparts" || mark === "debate") {
    line(c, "M190 124L346 64M190 170L346 229", ink);
    nucleus(c, 403, 146, 87);
    note(c, 403, 268, tr("细胞核", "Nucleus"));
    return;
  }
  line(c, "M219 104L316 89M219 124L334 202", ink);
  mito(c, 401, 146, 184, 93, .19);
  if (mark !== "outside") note(c, 399, 243, tr("线粒体", "Mitochondrion"));
}

function genome(c: Pen, mark: string) {
  const equipment = ["turbine", "rotor"].includes(mark);
  const x = equipment ? 111 : 142, y = 150;
  if (mark === "margulis" || mark === "confirmed" || mark === "missing") {
    mito(c, 132, y, 211, 105, -.24, 1);
    arrow(c, 250, y, 288, y);
    mito(c, 399, y, 205, 102, -.24);
    if (mark === "missing") {
      note(c, 132, 252, tr("几千个基因", "Thousands"));
      note(c, 399, 252, "37");
    } else {
      note(c, 132, 252, tr("细菌", "Bacterium"));
      note(c, 399, 252, tr("线粒体", "Mitochondrion"));
      if (mark === "margulis") note(c, 268, 119, "?", C.ink, 30);
    }
    return;
  }
  const r = equipment ? 75 : 104;
  if (mark === "circle" || mark === "length") {
    mito(c, 135, y, 218, 114, -.1);
    line(c, "M148 132L312 78M145 167L312 218", ink, 1.6);
    line(c, ellipse(388, y, 92, 100), blue, 3);
    line(c, ellipse(388, y, 86, 94), blue, 1.8);
    for (let i = 0; i < 90; i++) {
      const a = i * Math.PI / 45;
      const x = Math.cos(a), dy = Math.sin(a);
      line(c, `M${388 + 86 * x} ${y + 94 * dy}l${6 * x} ${6 * dy}`, ink, 1);
    }
    if (mark === "length") {
      note(c, 388, 136, "16,569", C.ink, 30);
      note(c, 388, 171, tr("对字母", "letter pairs"));
    }
    return;
  }
  line(c, ellipse(x, y, r), ink, 2.4);
  for (let i = 0; i < 37; i++) {
    const a = (i - .5) * 2 * Math.PI / 37 - Math.PI / 2;
    const col = i < 24 ? blue : ochre;
    const segment = new Path2D();
    segment.arc(x, y, r, a + .019, a + 2 * Math.PI / 37 - .019);
    line(c, segment, mark === "parts" ? C.machine : col, 12);
  }
  note(c, x, y - 10, "37", C.ink, 37);
  note(c, x, y + 24, tr("基因", "genes"));
  if (equipment) {
    c.drawImage(membrane, 218, 88, 291, 56);
    c.drawImage(pump, 246, 85, 91, 91);
    rotor(c, 428, 116);
    note(c, 289, 221, tr("泵", "Pump"));
    note(c, 428, 221, tr("涡轮", "Turbine"));
    if (mark === "rotor") line(c, ellipse(428, 136, 57, 72), ochre, 3);
  } else if (mark === "parts") {
    note(c, 383, 128, "16,569", C.ink, 34);
    note(c, 383, 171, tr("对字母", "letter pairs"));
  } else if (mark === "dependent") {
    note(c, 383, 133, "13 / 1,100", C.ink, 30);
    note(c, 383, 174, tr("内部制造", "Made inside"));
  } else {
    dot(c, 304, 94, 8, blue); note(c, 393, 94, "24 · RNA");
    if (mark !== "rna") {
      dot(c, 304, 188, 8, ochre); note(c, 397, 188, tr("13 · 蛋白质", "13 · Proteins"));
    }
  }
}

function gametes(c: Pen, mark: string) {
  blobPath(c, 143, 146, 118, .011);
  hostSurface(c, 143, 146, 118);
  nucleus(c, 143, 146, 38);
  for (let i = 0; i < 73; i++) {
    const r = 47 + 59 * i / 73, a = i * 2.4;
    mito(c, 143 + r * Math.cos(a), 146 + r * Math.sin(a), 18, 9, a + .7);
  }
  line(c, "M347 130C417 63 445 97 455 128S489 168 508 138", blue, 3);
  line(c, "M347 132C417 65 445 99 455 130S489 170 508 140", ink, .9);
  c.save();
  c.translate(330, 146); c.rotate(-.68);
  oval(c, 0, 0, 37, 21, C.machine);
  line(c, "M-12 -19Q-33 0 -12 19", blue, 3);
  if (mark !== "clear") {
    for (let i = 0; i < 5; i++) {
      mito(c, 37 + i * 9, 0, 20, 10, 1.2);
      if (mark === "tag") {
        line(c, `M${40 + i * 9} -8v-11`, ink, 1.6);
        oval(c, 40 + i * 9, -19, 3.5, 3.5, ochre);
      }
    }
  }
  c.restore();
  if (mark === "pairing") arrow(c, 300, 172, 262, 171, ink, 2.2);
  note(c, 143, 284, tr("卵细胞", "Egg"));
  note(c, 383, 236, tr("精子", "Sperm"));
}

function hearing(c: Pen, mark: string) {
  const spiral = new Path2D();
  for (let i = 0; i <= 260; i++) {
    const a = i * .057, r = 95 - 5.7 * a;
    spiral.lineTo(126 + r * Math.cos(a), 146 + r * .9 * Math.sin(a));
  }
  line(c, spiral, ink, 34); line(c, spiral, mix(C.paper, C.proton, .28), 30);
  line(c, spiral, wash(bark, .5), 1.4);
  for (let i = 0; i < 80; i++) {
    const a = i * .13, r = 95 - 5.7 * a;
    line(c, `M${126 + (r - 10) * Math.cos(a)} ${146 + (r - 10) * .9 * Math.sin(a)}l${12 * Math.cos(a)} ${11 * Math.sin(a)}`, wash(bark, .5), 1);
  }
  if (mark === "hearing") {
    for (const r of [35, 58, 81]) {
      const wave = new Path2D();
      wave.arc(425, 149, r, Math.PI * .68, Math.PI * 1.32);
      line(c, wave, blue, 3);
    }
    note(c, 126, 277, tr("内耳", "Inner ear"));
    return;
  }
  line(c, "M206 136L280 67M215 170L280 226", ink, 1);
  const tilt = mark === "bend" ? 17 : 0;
  for (let i = 0; i < 4; i++) {
    const x = 307 + i * 52, faded = i === 1 && mark === "loss";
    if (faded) continue;
    const body = new Path2D(`M${x - 20} 109h40q6 23 0 67q-20 82 -40 0q-5 -42 0 -67Z`);
    washShape(c, body, blue, x, 160, 23, 55);
    for (let j = 0; j < 5; j++) {
      const sx = x - 14 + 7 * j;
      const hair = `M${sx} 107l${tilt} ${-19 - j * 6}`;
      line(c, hair, ink, 5); line(c, hair, ochre, 2.6);
    }
    nucleus(c, x, 183, 11);
    mito(c, x, 142, 31, 15, -.8);
    line(c, `M${x} 218q-9 9 6 24l7 14`, bark, 3);
  }
  note(c, 378, 278, tr("感受声音的细胞", "Sensory hair cells"));
}

function pocket(c: Pen, mark: string) {
  const drug = new Path2D("M331 53L351 38L368 45L378 69L365 78V98H345V77L331 72Z");
  c.drawImage(ribosome, 32, 83, 155, 115);
  line(c, "M141 130L251 60M152 158L259 233", ink);
  const section = new Path2D("M248 146C232 83 279 41 311 70Q332 77 335 117H375Q381 64 420 69C489 83 470 209 413 222Q261 255 248 146Z");
  washShape(c, section, C.machine, 354, 150, 111, 88);
  const folded = mark === "binding";
  const rna = folded ? "M279 136Q322 72 349 115T436 118" : "M279 136Q317 58 340 102Q358 119 372 101Q394 69 436 118";
  line(c, rna, ink, 10); line(c, rna, blue, 6);
  c.save(); c.translate(0, folded ? -24 : 2);
  washShape(c, drug, ochre, 356, 66, 25, 31);
  c.restore();
  note(c, 106, 238, tr("核糖体", "Ribosome"));
  note(c, 351, 260, mark === "letter" ? "1555 · A → G" : tr("药物结合处", "Drug-binding site"));
}

function evidence(c: Pen, mark: string) {
  for (const side of [0, 1]) {
    const x = 133 + side * 254;
    if (mark === "split") {
      for (const sign of [-1, 1]) mito(c, x + sign * 49, 143, 99, 52, .14 * sign, side);
    } else {
      mito(c, x, 143, 218, 114, -.1, side);
      if (mark === "pinch") {
        arrow(c, x, 40, x, 99, ink, 2.4); arrow(c, x, 238, x, 188, ink, 2.4);
      }
      if (mark === "ribs") c.drawImage(ribosome, x + 15, 97, 47, 35);
      if (mark === "clues") line(c, ellipse(x, 143, 34, 31), blue, 2.3);
      if (mark === "divide") {
        arrow(c, x - 112, 54, x - 84, 113, ink, 2); arrow(c, x - 61, 51, x - 69, 122, ink, 2);
      }
    }
    note(c, x, 267, side ? tr("细菌", "Bacterium") : tr("线粒体", "Mitochondrion"));
  }
}

function ancestry(c: Pen, mark: string) {
  if (mark === "branches" || mark === "changes") {
    line(c, "M38 150H78V68H174M78 150V196H133V154H174M133 196V238H174", ink, 2.4);
    for (const [i, letters] of ["AUGUAC", "ACGGAC", "ACGGUC"].entries()) {
      for (let j = 0; j < letters.length; j++) {
        const y = 68 + 85 * i, x = 211 + j * 49;
        if (mark === "changes" && i > 0 && (j === 1 || j === 3)) oval(c, x, y, 19, 24, ochre);
        note(c, x, y, letters[j], C.ink, 27);
      }
    }
    note(c, 271, 285, tr("示意序列", "Illustrative sequences"), ink, 18);
    return;
  }
  line(c, "M29 145H76V50H164M76 145V221H129V131H190M129 221H184", ink, 2.6);
  if (mark === "relatives") {
    mito(c, 209, 50, 84, 44, .1, 1);
    mito(c, 230, 131, 84, 44, -.1, 1);
    mito(c, 230, 221, 84, 44, .1);
    line(c, "M136 131H185M136 221H185", blue, 3);
    note(c, 386, 99, tr("α-变形菌", "Alphaproteobacteria"), ink, 19);
    note(c, 386, 130, tr("例如立克次体", "e.g. Rickettsia"), ink, 18);
    note(c, 386, 156, tr("只能在细胞内生活", "lives inside cells"), ink, 17);
    note(c, 378, 222, tr("线粒体", "Mitochondrion"));
    return;
  }
  line(c, "M184 221V174H269M184 221H269M184 221V268H269", blue, 2.8);
  mito(c, 197, 50, 75, 38, .15, 1);
  mito(c, 221, 131, 75, 38, -.16, 1);
  for (const [i, word] of [tr("动物", "Animals"), tr("植物", "Plants"), tr("真菌", "Fungi")].entries()) {
    const y = 174 + 47 * i;
    mito(c, 302, y, 65, 32, .08);
    note(c, 414, y, word);
  }
}

function mud(c: Pen, mark: string) {
  if (mark === "ancestors") {
    c.save(); c.translate(136, 133);
    tendrils(c, 47, 1); blobPath(c, 0, 0, 47); hostSurface(c, 0, 0, 47);
    chromosome(c, 0, 0, 28); c.restore();
    mito(c, 390, 133, 175, 86, -.18, 1);
    note(c, 136, 257, tr("古菌", "Archaeon"));
    note(c, 386, 257, tr("α-变形菌", "Alphaproteobacterium"), ink, 19);
    return;
  }
  if (mark === "pools") {
    for (let i = 0; i < 3; i++) {
      const x = 89 + i * 171;
      oval(c, x, 146, 78, 97, C.water);
      const random = brushRandom(210);
      for (let j = 0; j < 22; j++) {
        const a = j * 2.4, d = 50 + random() * 18;
        for (const dx of [-2.7, 2.7]) dot(c, x + d * Math.cos(a) + dx, 146 + d * Math.sin(a) * 1.28, 2.3, ink);
      }
      if (i !== 1) {
        c.save(); c.translate(x - (i ? 24 : 0), 146);
        tendrils(c, 21, 1); blobPath(c, 0, 0, 21); hostSurface(c, 0, 0, 21);
        chromosome(c, 0, 0, 12); c.restore();
      }
      if (i !== 0) {
        const cx = i === 1 ? x : x + 29;
        oval(c, cx, 146, 19, 13, green); chromosome(c, cx, 146, 10);
      }
      note(c, x, 270, [tr("古菌", "Archaeon"), tr("伙伴", "Partner"), tr("两者一起", "Together")][i]);
    }
    return;
  }
  const bed = new Path2D("M14 214Q97 191 136 214T325 204T504 230L488 270Q260 291 28 267Z");
  washShape(c, bed, bark, 260, 239, 241, 42);
  const rnd = brushRandom(15);
  for (let i = 0; i < 115; i++) {
    const x = 34 + 450 * rnd(), y = 229 + 37 * rnd();
    dot(c, x, y, 1 + 1.6 * rnd(), wash(ink, .48));
  }
  c.save(); c.translate(173, 131);
  tendrils(c, 55, 1); blobPath(c, 0, 0, 55); hostSurface(c, 0, 0, 55); chromosome(c, 0, 0, 30); c.restore();
  if (mark !== "mud") {
    oval(c, 362, 127, 61, 40, green);
    chromosome(c, 360, 126, 25);
    note(c, 364, 193, tr("伙伴", "Partner"));
  }
}

function volume(c: Pen, mark: string) {
  // Oblique projection keeps each front square the same size in both cubes.
  function layer(x: number, y: number, n: number, rows: number) {
    const w = 61 * n, h = 61 * rows, dx = 28 * n, dy = -19 * n;
    const front = new Path2D(`M${x} ${y}h${w}v${h}h${-w}Z`);
    const top = new Path2D(`M${x} ${y}l${dx} ${dy}h${w}l${-dx} ${-dy}Z`);
    const side = new Path2D(`M${x + w} ${y}l${dx} ${dy}v${h}l${-dx} ${-dy}Z`);
    washShape(c, top, blue, x + w / 2 + dx / 2, y + dy / 2, w / 2, -dy / 2);
    washShape(c, side, C.machine, x + w + dx / 2, y + h / 2, dx / 2, h / 2);
    washShape(c, front, ochre, x + w / 2, y + h / 2, w / 2, h / 2);
    if (n === 1) return;
    line(c, `M${x + 61} ${y + h}v${-h}l56 -38M${x + 28} ${y - 19}h122v${h}`, ink, 1.7);
    if (rows === 2) line(c, `M${x} ${y + 61}h122l56 -38`, ink, 1.7);
  }
  layer(68, 152, 1, 1);
  arrow(c, 179, 176, 247, 176, ink, 2.5);
  if (mark === "volume") {
    layer(276, 186, 2, 1); layer(276, 70, 2, 1);
  } else layer(276, 100, 2, 2);
  note(c, 107, 267, tr("原来", "Original"));
  note(c, 367, 279, mark === "volume" ? "4 + 4" : "2 × 2");
}

function thread(c: Pen, mark: string) {
  if (mark === "lash" || mark === "pouches") {
    const blade = new Path2D("M54 19C32 96 52 209 203 266Q302 156 180 55Q113 4 54 19Z");
    washShape(c, blade, green, 146, 139, 98, 124);
    line(c, "M54 19C100 142 152 183 208 281", ink, 2.5);
    for (let i = 0; i < 7; i++) {
      const x = 75 + 18 * i, y = 71 + 28 * i;
      line(c, `M${x} ${y}q16 -6 34 -32M${x} ${y}q-12 0 -34 -14`, wash(ink, .45), 1);
    }
    const filament = "M170 210C212 166 280 216 290 132S363 43 446 61";
    line(c, filament, ink, 8); line(c, filament, C.card, 5);
    if (mark === "lash") {
      line(c, "M277 239v-12h172v12M363 227v9", ink, 2);
      note(c, 363, 265, tr("2 厘米", "2 cm"));
      return;
    }
    line(c, ellipse(291, 128, 22), bark, 2);
  }
  const x = mark === "pouches" ? 388 : 260;
  if (mark === "pouches") {
    line(c, "M289 151L311 230M298 107L446 100", ink);
    c.save(); c.clip(ellipse(x, 179, 98));
  }
  const body = new Path2D("M-1 104Q214 91 521 107V229Q250 214 -1 232Z");
  washShape(c, body, blue, 260, 160, 260, 62);
  for (let i = 0; i < 12; i++) {
    for (const y of [127, 200]) {
      const dx = i * 46 + 11, dy = y + 5 * Math.sin(i * 3.8);
      oval(c, dx, dy, 19, 15, C.paper);
      chromosome(c, dx, dy, 13);
    }
  }
  if (mark === "pouches") {
    c.restore();
    line(c, ellipse(x, 179, 98), blue, 2.4);
  } else if (mark === "local") {
    arrow(c, 74, 62, 448, 62, blue, 2.2);
    note(c, 260, 34, tr("从远处送来？", "A long delivery?"));
  } else {
    line(c, "M111 111L155 49M136 115L298 53", ink);
    line(c, ellipse(227, 46, 88, 31), blue, 3);
    line(c, "M232 15Q273 15 297 27", ochre, 6);
    note(c, 400, 42, tr("只用几页", "A few genes"));
  }
}

function scraps(c: Pen, mark: string) {
  blobPath(c, 363, 149, 116, .025);
  hostSurface(c, 363, 149, 116, C.machine);
  for (let i = 0; i < 5; i++) {
    const y = 80 + 34 * i, x = 284 + Math.abs(i - 2) * 10;
    for (const dy of [-4, 4]) line(c, `M${x} ${y + dy}h${(365 - x) * 2}`, ink, 2);
    for (let u = x; u < 730 - x; u += 7) line(c, `M${u} ${y - 4}v8`, ink, .75);
    if (mark === "newborn" || i === 2) line(c, `M${x + 22 + i * 14} ${y}h24`, blue, 8);
  }
  mito(c, 100, 152, 151, 75, -.44);
  line(c, "M109 102L90 141L117 162L104 195", C.paper, 11);
  for (let i = 0; i < 4; i++) {
    const x = 141 + 32 * i, y = 113 - 40 * Math.sin(i * .88);
    line(c, `M${x} ${y}q4 -9 16 3`, blue, 3);
  }
  arrow(c, 264, 111, 297, 137, ink, 2);
  note(c, 363, 287, tr("细胞核", "Nucleus"));
}

function pollen(c: Pen, mark: string) {
  // A flared tobacco corolla, with pollen picked out at higher magnification.
  const flower = new Path2D("M44 265Q117 190 160 115C156 68 195 30 224 67Q267 64 246 108Q248 150 196 148Q146 172 69 274Z");
  washShape(c, flower, red, 147, 168, 102, 99);
  oval(c, 204, 104, 40, 35, C.paper);
  for (let j = 0; j < 5; j++) {
    const a = j * 2 * Math.PI / 5;
    const x = 204 + 25 * Math.sin(a), y = 104 - 22 * Math.cos(a);
    line(c, `M181 128Q200 125 ${x} ${y}`, green, 2);
    oval(c, x, y, 6, 4, ochre);
  }
  line(c, "M226 93L314 65M229 105L311 137", ink);
  oval(c, 360, 101, 60, 60, ochre);
  for (let j = 0; j < 26; j++) {
    const a = j * Math.PI / 13;
    line(c, `M${360 + 50 * Math.sin(a)} ${101 - 50 * Math.cos(a)}l${8 * Math.sin(a)} ${-8 * Math.cos(a)}`, bark, 1.6);
  }
  nucleus(c, 350, 100, 21);
  if (mark === "frequency") note(c, 359, 204, "≈ 1 / 16,000", C.ink, 26);
  else note(c, 360, 204, tr("花粉", "Pollen"));
}

function yeast(c: Pen, mark: string) {
  if (mark === "mated") {
    const joined = new Path2D("M259 72C164 -23 64 56 76 165Q84 284 222 235Q264 217 304 242C424 289 502 123 402 57Q343 17 259 72Z");
    washShape(c, joined, C.machine, 258, 151, 194, 123);
    nucleus(c, 259, 117, 43);
    mito(c, 165, 171, 111, 55, .28);
    mito(c, 354, 172, 111, 55, -.28, 0, false);
    line(c, "M344 170q11 -17 21 -2", blue, 3);
    return;
  }
  if (mark === "bread") {
    for (const [i, x] of [120, 400].entries()) {
      oval(c, x, 146, 73, 90, C.machine);
      nucleus(c, x - 18, 129, 32); mito(c, x + 19, 180, 83, 41, -.36, 0, !i);
      if (i) line(c, "M411 179q7 -12 15 0", blue, 2.6);
      arrow(c, i ? 313 : 207, 145, i ? 275 : 245, 145, ink, 2);
    }
    note(c, 120, 267, tr("完整", "Intact"));
    note(c, 400, 267, tr("缺了一段", "A piece missing"));
    return;
  }
  for (const y of [83, 203]) {
    for (const v of [-5, 5]) line(c, `M36 ${y + v}h448`, ink, 2.2);
    for (let x = 39; x < 484; x += 7)line(c, `M${x} ${y - 5}v10`, C.machine, 1.2);
    for (let i = 0; i < (y === 83 ? 1 : 7); i++) {
      const x = 44 + i * 63;
      line(c, `M${x} ${y}h52`, blue, 5);
      if (mark !== "starts") {
        line(c, `M${x + 25} ${y - 8}v-28`, ink, 2);
        dot(c, x + 25, y - 34, 6, ochre);
      }
    }
    note(c, 260, y + 39, y === 83 ? tr("完整的一份", "Intact DNA") : tr("重复的一小段", "A short stretch, repeated"));
  }
}

function families(c: Pen, mark: string) {
  for (let i = 0; i < 2; i++) {
    const x = 135 + i * 250, bubble = mark === "bubbles";
    note(c, x, 31, bubble ? (i ? tr("帮手多", "More helpers") : tr("帮手少", "Fewer helpers"))
      : i ? tr("只从母亲传", "Mother only") : tr("双亲各半", "Half from each"));
    const group = (cx: number, y: number, n: number) => {
      blobPath(c, cx, y, 38, .017); hostSurface(c, cx, y, 38);
      for (let k = 0; k < 10; k++) {
        const a = 2 * Math.PI * k / 10, dx = cx + 24 * Math.cos(a), dy = y + 24 * Math.sin(a);
        if (k < n) dot(c, dx, dy, 5, red);
        else line(c, `M${dx - 3} ${dy + 3}l6 -6`, green, 5);
      }
    };
    group(x - 51, 104, bubble ? i ? 1 : 8 : 6);
    if (!bubble) group(x + 51, 104, 0);
    if (bubble) {
      for (let j = 0; j < (i ? 2 : 1); j++) {
        const a = x - 51 + j * 98;
        arrow(c, x - 51, 149, a, 189); group(a, 235, i ? 1 : 8);
      }
    } else {
      arrow(c, x + 51, 149, x + 15, 190);
      if (!i) arrow(c, x - 51, 149, x - 15, 190);
      group(x, 233, i ? 0 : 3);
    }
  }
}

function chloroplast(c: Pen, x: number, y: number, scale = 1) {
  c.save(); c.translate(x, y); c.rotate(-.27); c.scale(scale, scale);
  oval(c, 0, 0, 107, 60, green);
  line(c, ellipse(0, 0, 101, 54), green, 2);
  line(c, "M-80 -2Q-23 -19 37 -3T89 -4", ink, 2);
  for (let i = 0; i < 5; i++) {
    for (let j = -2; j <= 2; j++) {
      const dx = -75 + i * 35, dy = j * 6 + 7 * Math.sin(i * 3.6);
      line(c, `M${dx} ${dy}h22`, ink, 5);
      line(c, `M${dx} ${dy}h22`, green, 2.8);
    }
  }
  line(c, ellipse(17, 34, 15, 9), blue, 2.6);
  c.restore();
}

// Paulinella has a test of overlapping silica plates, an opening with
// filamentous pseudopodia and, typically, two curved chromatophores.
function paulinella(c: Pen) {
  const shell = new Path2D("M126 130C158 88 202 34 312 34C442 33 469 253 306 262Q198 269 126 177Z");
  washShape(c, shell, C.water, 275, 146, 156, 118);
  c.save(); c.clip(shell);
  for (let k = 0; k < 8; k++) {
    const y = 31 + 31 * k;
    line(c, `M114 ${y}q146 ${(k - 4) * 7} 340 0`, wash(ink, .65), 1.35);
    for (let j = 0; j < 8; j++) {
      const x = 110 + j * 45 + (k % 2) * 21;
      line(c, `M${x} ${y - 10}q8 20 0 43`, wash(ink, .45), 1.2);
    }
  }
  c.restore();
  for (let i = -2; i <= 2; i++) {
    const y = 153 + i * 45;
    line(c, `M136 155Q82 148 32 ${y}m39 ${(153 - y) * .6}l-24 ${i * 11 - 7}`, ink, 1.4);
  }
  oval(c, 130, 153, 10, 27, C.machine);
  for (const sign of [-1, 1]) {
    c.save(); c.translate(275, 148); c.scale(1, sign);
    const organelle = new Path2D("M-80 -16C-49 -87 33 -102 86 -43C107 -20 87 -9 66 -21C10 -51 -13 -46 -56 -6Q-93 17 -80 -16Z");
    washShape(c, organelle, green, 0, -39, 84, 41);
    for (let i = 0; i < 4; i++) line(c, `M-67 ${-12 - i * 4}Q5 ${-80 - i * 15} 78 ${-26 - i * 5}`, wash(ink, .7), 1.4);
    c.restore();
  }
  nucleus(c, 291, 147, 23);
}

function maize(c: Pen, mark: string) {
  if (mark === "paulinella") return paulinella(c);
  if (mark === "three") {
    for (const [x, layers] of [[132, 4], [389, 3]]) {
      chloroplast(c, x, 142, .81);
      c.save(); c.translate(x, 142); c.rotate(-.27);
      for (let i = 2; i < layers; i++) line(c, ellipse(0, 0, 96 + (i - 2) * 11, 58 + (i - 2) * 11), i === 2 ? ink : blue, 2.8);
      c.restore();
      note(c, x, 252, tr(`${layers} 层膜`, `${layers} membranes`));
    }
    return;
  }
  const leaf = mark === "leaf" || mark === "lesions" || mark === "green" || mark === "again";
  if (leaf) {
    c.save();
    if (mark === "lesions") c.translate(121, 0);
    const shape = new Path2D("M27 276Q37 69 247 26Q239 220 27 276Z");
    washShape(c, shape, green, 130, 157, 114, 123);
    c.save(); c.clip(shape);
    line(c, "M27 276Q69 165 247 26", ink, 2.4);
    for (let i = 0; i < 8; i++) {
      const x = 55 + 20 * i, y = 225 - i * 23;
      line(c, `M${x} ${y}q-12 -34 3 -55M${x} ${y}l49 -17`, wash(ink, .46), 1.3);
    }
    if (mark === "leaf" || mark === "lesions") {
      for (let i = 0; i < 11; i++) {
        c.save(); c.translate(68 + i * 15, 203 - i * 12 - 27 * Math.cos(3 * i)); c.rotate(-.82);
        oval(c, 0, 0, 18, 4, bark); c.restore();
      }
    }
    c.restore();
    c.restore();
    if (mark === "lesions") return;
    line(c, "M189 142L314 82M189 162L318 220", ink, 1);
    chloroplast(c, 382, 149, .97);
    if (mark === "again") line(c, ellipse(408, 177, 25, 18), blue, 2);
    return;
  }
  function plant(x: number, fertile: boolean) {
    c.save(); c.translate(x, 280);
    line(c, "M0 0Q-6 -80 0 -219", ink, 9); line(c, "M0 0Q-6 -80 0 -219", green, 6);
    for (let i = 0; i < 6; i++) {
      c.save(); c.translate(-2, -27 - i * 21); c.scale(i % 2 ? -1 : 1, 1);
      const blade = new Path2D("M0 0Q37 -79 111 -58Q50 -52 0 0Z");
      washShape(c, blade, green, 52, -33, 54, 28);
      line(c, "M0 0Q41 -69 98 -60", wash(ink, .7), 1);
      c.restore();
    }
    c.save(); c.rotate(-.36); oval(c, 12, -94, 13, 40, ochre);
    for (let i = -1; i <= 1; i++)line(c, `M${11 + i * 6} -126v62`, wash(ink, .5), .9);
    for (let j = 0; j < 10; j++)line(c, `M4 ${-124 + j * 6}h16`, wash(ink, .6), .9);
    c.restore();
    if (fertile) for (let i = -3; i <= 3; i++) {
      const dx = i * 12, dy = -261 + i * i * 3;
      line(c, `M0 -193Q${dx * .7} -222 ${dx} ${dy}`, bark, 2.4);
      for (let j = 0; j < 6; j++)oval(c, dx * (1 - j * .09) + 3 * (j % 2), dy + j * 5, 2.5, 4, ochre);
    }
    c.restore();
  }
  plant(128, mark === "maize"); plant(398, true);
  const rnd = brushRandom(13);
  for (let i = 0; i < 37; i++) {
    const t = rnd();
    const x = mark === "maize" ? 150 + t * 222 : 368 - t * 234;
    const y = 40 + 104 * t * t + 17 * rnd();
    dot(c, x, y, 2 + 2 * rnd(), ochre);
  }
  if (mark !== "maize") arrow(c, 278, 117, 180, 168, ink, 2);
}

function hatena(c: Pen, mark: string) {
  const split = mark !== "hatena";
  for (let i = 0; i < (split ? 2 : 1); i++) {
    const x = split ? 135 + i * 250 : 250, r = split ? 93 : 111;
    line(c, `M${x} ${145 - r}q-28 -41 46 -34t67 39`, ink, 2);
    line(c, `M${x + 11} ${145 - r}q34 -41 88 14t27 109`, blue, 1.5);
    blobPath(c, x, 151, r, .045, 1);
    hostSurface(c, x, 151, r);
    nucleus(c, x - 38, 183, r * .23);
    if (i === 0) {
      oval(c, x + 16, 127, r * .59, r * .55, green);
      chloroplast(c, x + 16, 127, r * .0045);
    } else if (mark === "mouth" || mark === "reverse") {
      const lips = new Path2D(`M${x + 16} 75q-30 51 32 45q42 -15 16 -43q-10 33 -48 -2Z`);
      washShape(c, lips, C.machine, x + 39, 95, 25, 30);
      oval(c, x + 68, 42, 19, 15, green);
      arrow(c, x + 60, 62, x + 49, 86, ink, 1.8);
    }
  }
}
