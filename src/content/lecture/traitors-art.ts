import { tr } from "../../i18n";
import { C, arrow, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { cellStamp } from "../../sims/cell-stamp";
import { helix } from "../../sims/cell-illustration";
import { ellipse, note, washShape } from "./plate";
import { devil, dog, elephant, opossum } from "./traitors-animals";

const rust = C.selfish, blue = C.membrane, gold = C.energy;
const umber = mix(C.ink, C.proton, .22);
const flesh = mix(rust, C.paper, .64), slate = mix(C.machine, C.ink, .48);
const inks = [mix(C.ok, C.water, .6), rust, gold, C.machine, flesh];
const cells = inks.map(cellStamp);
const smallOpossum = plate(105, 51, c => place(c, 1, 0, .27, () => opossum(c, false)));

export function drawing(name: string, mark: string) {
  const canvas = plate(520, 290, c => {
    const marine = ["sea", "archive", "coast"].includes(name);
    const field = new Path2D("M21 154C-4 49 108 54 204 30C402 -12 495 42 501 114C522 237 406 268 303 260C157 253 40 302 21 154Z");
    c.save();
    c.clip(field);
    bloom(c, 164, 107, 194, 121, marine ? blue : C.machine, .17, 12);
    bloom(c, 356, 151, 180, 122, marine ? blue : gold, .11, 43);
    grain(c, field, .33);
    c.restore();
    illustrate(c, name, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function illustrate(c: Pen, name: string, mark: string) {
  switch (name) {
    case "finger": return finger(c, mark);
    case "devils": {
      if (mark === "bite" || mark === "transfer") {
        place(c, 16, 63, .61, () => devil(c, true));
        place(c, 504, 60, -.61, () => devil(c, false));
        if (mark === "transfer") {
          line(c, "M235 144L174 209M267 141L330 209", slate);
          for (let i = 0; i < 5; i++) cell(c, 175 + i * 40, 225, 36, i < 3 ? 1 : 0);
          arrow(c, 202, 197, 302, 197, rust, 2.5);
        }
        return;
      }
      const sick = !["island", "portrait"].includes(mark);
      place(c, 53, 29, 1.04, () => devil(c, sick));
      if (sick) line(c, ellipse(415, 144, 34), rust, 2);
      return;
    }
    case "coast": return coast(c, mark);
    case "chromosomes": return bands(c, mark);
    case "branches": return branches(c, mark);
    case "skin": return tissue(c, mark);
    case "dogs": return place(c, 73, 39, 1.04, () => dog(c));
    case "shells": return shells(c);
    case "eyelid": return eye(c, mark);
    case "checks": return guards(c, mark);
    case "ends": return telomeres(c, mark);
    case "elephant": return place(c, 44, 14, 1.16, () => elephant(c));
    case "message": return message(c, mark);
    case "sea": case "archive": return sea(c, mark);
    case "remains": return fossils(c, mark);
    case "placenta": return placenta(c, mark);
    case "opossum":
      place(c, 52, 25, 1.08, () => opossum(c, ["pouch", "litter", "litters"].includes(mark)));
      if (mark === "tendon") line(c, ellipse(111, 132, 64, 51), rust, 2.5);
      if (mark === "litter") line(c, ellipse(274, 166, 60, 40), rust, 2.5);
      return;
    case "bat": return bat(c);
    default: throw new Error("Unknown illustration " + name);
  }
}

function place(c: Pen, x: number, y: number, scale: number, draw: () => void) {
  c.save();
  c.translate(x, y);
  c.scale(scale, Math.abs(scale));
  draw();
  c.restore();
}

function cell(c: Pen, x: number, y: number, diameter: number, kind = 0) {
  if (diameter <= 40) {
    c.drawImage(cells[kind], x - diameter / 2, y - diameter / 2, diameter, diameter);
    return;
  }
  const r = diameter / 2;
  washShape(c, ellipse(x, y, r), inks[kind], x, y, r, r);
  const nucleus = ellipse(x - r * .09, y + r * .08, r * .46, r * .4);
  washShape(c, nucleus, mix(inks[kind], slate, .62), x, y, r * .48, r * .4);
  for (let i = 0; i < 7; i++) dot(c, x + r * .7 * Math.cos(i), y + r * .68 * Math.sin(i), r * .04, slate);
}

function finger(c: Pen, mark: string) {
  const hand = new Path2D("M13 109C115 107 197 90 284 92L400 93C509 92 525 182 434 201C326 221 173 190 13 210");
  washShape(c, hand, flesh, 256, 150, 243, 67);
  washShape(c, new Path2D("M376 110Q409 94 451 111Q474 120 471 138L469 157Q434 166 378 156Q364 136 376 110Z"), mix(flesh,C.paper,.6), 425, 131, 53, 30);
  for (let i = 0; i < 5; i++) line(c, `M${301 + i * 5} ${104 + i * 2}q-12 19 -3 42`, wash(slate, .55), .9);
  line(c, "M107 124Q119 141 121 171M100 133Q115 156 113 166M117 123Q132 140 129 151", slate, 1);
  const cut = mark === "opening" || mark === "orders" || mark === "cost";
  line(c, "M213 113q-5 24 14 55", cut ? rust : mix(rust, C.paper, .55), cut ? 5 : 2);
  line(c, "M209 113L160 79M222 113L278 79", slate, 1);
  for (const side of [-1,1]) for (let k = 0; k < 3; k++) {
    cell(c, 219 + side * (k * 31 + (cut ? 41 : 16)), 57, 32, k === 0 ? 2 : 0);
  }
  if (cut) {
    arrow(c, 193, 56, 213, 56, rust, 2);
    arrow(c, 245, 56, 225, 56, rust, 2);
  }
  if (mark === "death") {
    for (let i = 0; i < 9; i++) dot(c, 212 + 15 * Math.sin(i * 2), 50 + 17 * Math.cos(i * 2), 3 + i % 3, rust);
  }
}

function coast(c: Pen, mark: string) {
  const island = new Path2D("M126 40L152 35L189 53L253 62Q301 65 335 45L358 50L375 96L362 125L342 129L356 179L332 157L318 188L326 208L302 198L298 226L278 219L257 245L249 232L234 253L205 234L191 197L168 186L164 158L146 133L132 110L138 84Z");
  washShape(c, island, mix(C.ok, C.paper, .32), 248, 140, 130, 116);
  c.save();
  c.clip(island);
  for (let i = 0; i < 12; i++) line(c, `M102 ${46 + i * 10}q64 -21 88 13t118 -8t114 -26`, wash(slate, .31), .9);
  c.restore();
  if (mark !== "land") {
    dot(c, 339, 66, 6, rust);
    if (mark === "spread") {
      arrow(c, 323, 74, 193, 88, rust, 2.5);
      arrow(c, 321, 85, 272, 200, rust, 2.5);
    }
    if (mark === "south") dot(c, 285, 207, 7, blue);
  }
  note(c, 415, 62, mark === "south" ? "1996" : tr("北", "N"), slate);
  if (mark === "south") note(c, 375, 216, "2014", blue);
  else arrow(c, 415, 43, 415, 14);
}

function bands(c: Pen, mark: string) {
  const same = ["bands", "compare", "both"].includes(mark);
  for (let row = 0; row < 2; row++) {
    if (row && ["bands", "inversion", "flip"].includes(mark)) break;
    if (row && mark === "compare") c.globalAlpha = .55;
    const y = 89 + 120 * row;
    const tag = same ? tr("肿瘤", "Tumour") + (row ? " B" : " A") : row ? tr("肿瘤", "Tumour") : tr("自身", "Host");
    note(c, 74, y, tag, slate, 19);
    const order = row || same ? [5, 3, 1, 2, 6, 4] : [1, 2, 4, 3, 5, 6];
    order.forEach((k,i) => {
      const x = 135 + 55 * i;
      const ink = [gold, C.machine, rust, blue, C.ok, gold][k - 1];
      const piece = new Path2D();
      piece.roundRect(x, y - 20, 52, 40, 5);
      washShape(c, piece, ink, x + 26, y, 26, 20);
      note(c, x + 26, y, String(k), C.ink, 22);
    });
    if (!same && ["flip", "missing", "source"].includes(mark)) {
      line(c, ellipse(299, y, 67, 35), row ? slate : rust, 2.5);
    }
  }
}

function branches(c: Pen, mark: string) {
  if (["selection", "exchange", "early", "later", "schedule"].includes(mark)) {
    for (const row of [0, 1]) {
      const y = 79 + 117 * row;
      note(c, 80, y, row ? tr("晚年", "Late") : tr("年轻", "Early"), slate);
      for (let i = 0; i < 8; i++) {
        const present = !row || i < 2;
        if (!present) c.globalAlpha = .14;
        c.drawImage(smallOpossum, 128 + i * 47, y - 11, 43, 21);
        c.globalAlpha = 1;
        if (present && mark !== "schedule") {
          for (let j = 0; j < 3; j++) dot(c, 142 + i * 47 + j * 7, y + 28, 3, row || mark === "selection" ? rust : C.ok);
        }
      }
    }
    return;
  }
  cell(c, 260, 49, 66);
  for (let i = 0; i < 2; i++) {
    const x = 136 + i * 248;
    const ink = mark === "transmit" && i ? C.ok : slate;
    arrow(c, 245 + 30 * i, 80, x, 132, ink, 2);
    if (!i) {
      for (let j = 0; j < 5; j++) cell(c, x + (j - 2) * 35, 166, 38);
    } else cell(c, x, 165, 66);
    helix(c, x - 63, 213, 126, 9, ink);
    line(c, `M${x - 7} 213h15`, rust, 8);
    note(c, x, 249, i ? tr("生殖细胞", "Germ cells") : tr("皮肤细胞", "Skin cells"), ink);
  }
}

function tissue(c: Pen, mark: string) {
  if (mark === "pond") {
    washShape(c, ellipse(260, 145, 110), C.water, 260, 145, 110, 110);
    line(c, ellipse(260, 145, 101), blue, 2);
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4, r = 19 * Math.sqrt(i);
      const x = 260 + r * Math.cos(a), y = 145 + r * Math.sin(a);
      if (i % 3 === 0) dot(c, x, y, 10, C.ok);
      else {
        c.fillStyle = rust;
        c.fillRect(x - 9, y - 9, 18, 18);
      }
    }
    return;
  }
  const patch = ["clone","deadend","host","locks","evidence","survivors","drug","return"].includes(mark);
  const rand = brushRandom(182);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) {
    const x = 58 + 36 * i + j % 2 * 17, y = 57 + j * 34;
    const near = Math.hypot(i - 5, j - 2) < (mark === "deadend" ? 4.5 : 2.5);
    const resistant = Math.hypot(i - 6, j - 2) < (mark === "return" ? 3.1 : 1.1);
    const mutant = patch ? near : i === 5 && j === 2;
    const treatment = ["survivors","drug","return"].includes(mark);
    if (treatment && mark !== "survivors" && mutant && !resistant) c.globalAlpha = .16;
    const shade = treatment && resistant ? 2 : mutant ? 1 : 0;
    cell(c, x + rand() * 4, y + rand() * 5, 38, shade);
    c.globalAlpha = 1;
  }
  if (mark === "crowding") line(c, ellipse(240, 127, 27), rust, 2);
  if (mark === "host") line(c, "M38 30L483 247", C.ink, 3);
}

function shells(c: Pen) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(260 + side * 102, 156);
    c.rotate(side * .45);
    const shell = new Path2D("M-19 90Q-101 10 -89 -38C-68 -124 92 -108 90 -24Q85 24 19 90Z");
    washShape(c, shell, side === 1 ? blue : C.machine, 0, 0, 88, 92);
    for (let i = -8; i <= 8; i++) line(c, `M${i * 1.7} 84Q${i * 7} 27 ${i * 10} ${-86 + i * i * .63}`, wash(slate,.65), 1.3);
    c.restore();
  }
}

function eye(c: Pen, mark: string) {
  const shape = new Path2D("M47 148Q230 10 468 143Q262 254 47 148Z");
  fill(c, shape, C.card);
  c.save();
  c.clip(shape);
  washShape(c, ellipse(255,122,75), blue,255,122,75,75);
  for (let i = 0; i < 75; i++) {
    const a = i * .084;
    line(c, `M${255 + 39 * Math.cos(a)} ${122 + 39 * Math.sin(a)}l${32 * Math.cos(a)} ${32 * Math.sin(a)}`, wash(slate,.55), 1);
  }
  dot(c, 255,122,37,C.ink);
  dot(c, 276,101,11,C.card);
  c.restore();
  line(c, shape, slate, 3);
  line(c, "M55 119Q232 -22 451 112M38 144Q220 -21 465 131M129 208Q246 243 376 190", umber, 1.7);
  for (let i = 0; i < 24; i++) {
    const x = 73 + i * 16, y = 78 + Math.pow((x - 241) / 26, 2);
    line(c, `M${x} ${y}l${(x - 249) / 12} -14`, slate, 1.3);
  }
  if (mark === "eyelid") return;
  const glass = ellipse(385, 139, 111);
  fill(c, glass, C.paper);
  c.save();
  c.clip(glass);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) {
    const x = 272 + i * 27 + j % 2 * 13, y = 45 + j * 26;
    const kind = mark === "quilt" || mark === "colours" ? (i < 4 && j < 4 ? 3 : i > 5 && j > 3 ? 2 : i === 4 && j > 4 ? 4 : 0) : 0;
    cell(c,x,y,30,kind);
  }
  c.restore();
  line(c, glass, slate, 3);
}


function guards(c: Pen, mark: string) {
  if (mark === "response") {
    cell(c, 124, 135, 140, 3);
    helix(c, 87, 135, 74, 8, C.card);
    line(c, "M119 117l12 36M131 117l-12 36", rust, 3);
    arrow(c, 210, 135, 282, 135, slate, 2);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, r = Math.sqrt(i) * 24;
      cell(c, 379 + r * Math.cos(a), 135 + r * Math.sin(a), i % 2 ? 37 : 29, 3);
    }
    note(c, 124, 243, tr("白细胞", "White blood cell"), slate);
    note(c, 380, 243, tr("凋亡", "Apoptosis"), slate);
    return;
  }
  if (mark === "safeguards" || mark === "together") {
    for (let i = 0; i < 3; i++) {
      const x = 100 + 160 * i;
      const open = i === 0 || mark === "together" && i === 1;
      line(c, `M${x-27} 122v-38a27 27 0 1 1 54 0v${open ? 3 : 38}`, slate, 9);
      const lock = new Path2D();
      lock.roundRect(x - 45, 103, 90, 82, 9);
      washShape(c, lock, open ? rust : gold, x, 144, 45, 41);
      dot(c, x, 132, 9, C.ink);
      line(c, `M${x} 134v24`, C.ink, 7);
      note(c, x, 224, [tr("分裂", "Division"), tr("凋亡", "Apoptosis"), tr("侵入", "Invasion")][i], slate);
    }
    return;
  }
  if (["copies", "extra", "price"].includes(mark)) {
    for (const [i,y] of [85,193].entries()) {
      note(c, 87, y, i ? tr("非洲象","Elephant") : tr("人","Human"), slate);
      helix(c, 166, y, 67, 10, blue);
      if (i && mark !== "copies") for (let j = 0; j < 19; j++) {
        const x = 255 + j % 5 * 44, cy = y - 46 + Math.floor(j / 5) * 30;
        helix(c,x,cy,34,6,slate);
      }
    }
    return;
  }
  if (mark === "patrolcell") {
    cell(c, 175, 144, 174, 4);
    cell(c, 378, 143, 147, 3);
    line(c, "M252 129L279 139V158L252 166", slate, 5);
    line(c, "M288 132L285 142L293 153L289 166", rust, 6);
    arrow(c, 286, 61, 286, 111, rust, 2.5);
    note(c, 383, 242, tr("T 细胞","T cell"), slate);
    return;
  }
  helix(c, 43, 164, 184, 14, blue);
  helix(c, 279, 164, 201, 14, blue);
  line(c, "M226 160L242 141M225 168L249 177M279 166L265 182M280 163L267 157", rust, 3);
  line(c, ellipse(254, 161, 44, 35), rust, 2);
  washShape(c, new Path2D("M201 82Q182 51 211 46Q228 13 253 47Q296 17 304 57Q332 83 300 97Q284 124 257 96Q230 122 201 82Z"), C.machine, 250, 70, 61, 36);
  note(c, 253, 70, "p53", C.ink);
  if (mark === "stop") {
    line(c, "M254 106V131M254 196V231M210 231H298", slate, 4);
    note(c, 254, 257, tr("暂停分裂", "Division paused"), slate);
  }
}

function telomeres(c: Pen, mark: string) {
  const full = mark === "caps";
  if (mark === "overhang") {
    for (const [y,n] of [[111,17],[159,13]]) for (let i=0;i<n;i++) {
      const x = 57 + 24 * i;
      const ink = i > 12 ? gold : blue;
      dot(c, x, y, 10, mix(ink,C.paper,.32));
      line(c, ellipse(x,y,10),slate);
      if (y === 159) line(c,`M${x} 149v-28`,C.machine,2);
    }
    line(c, "M363 136v13h89v-13", rust, 2);
    note(c, 390, 184, tr("多出的一段","Overhang"),rust);
    return;
  }
  for (const [i, y] of (full ? [143] : [66,144,222]).entries()) {
    const cap = full ? 96 : 86 - 38 * (mark === "patrol" ? 2-i : i);
    helix(c, 149, y, 222, 15, slate);
    for (const x of [149-cap,371]) {
      helix(c, x, y, cap, 13, rust);
      line(c, `M${x} ${y+23}h${cap}`, gold, 4);
    }
  }
  if (full) {
    note(c, 257, 61, tr("端粒", "Telomeres"), rust);
    for (const x of [91,429]) arrow(c, 258 + Math.sign(x - 258) * 55, 65,x,110,rust,2);
  }
}

function message(c: Pen, mark: string) {
  const rna = "M143 139q18 -35 36 0t36 0t36 0t36 0t36 0t36 0";
  if (mark === "ending") {
    washShape(c, ellipse(386,151,105), mix(blue, C.water, .36),386,151,105,105);
    helix(c,320,151,126,10,slate);
    place(c,-65,38,.74,()=>line(c,rna,rust,4));
    arrow(c,216,141,269,141,slate,2.5);
    return;
  }
  helix(c, 65, 52, 400, 10, blue);
  note(c, 35, 49, "DNA", slate, 17);
  line(c, "M149 34h201", gold, 5);
  if (mark === "duplicate") {
    for (let i = 0; i < 3; i++) {
      const x = 61 + i * 142;
      arrow(c, 254, 75, x + 56, 160, slate, 2);
      helix(c,x,187,116,10,blue);
      line(c,`M${x + 22} 206h70`, rust, 5);
    }
    return;
  }
  line(c, rna, rust, 3);
  note(c, 99, 139, "RNA", rust, 19);
  arrow(c, 252, 76, 252, 109, slate, 2);
  if (mark === "reversecopy") {
    arrow(c, 252, 164, 252, 201, rust, 2);
    helix(c, 65, 224, 108, 10, blue);
    helix(c, 335, 224, 130, 10, blue);
    helix(c, 173, 224, 162, 10, rust);
    note(c, 35, 224, "DNA", slate, 17);
  }
}

function sea(c: Pen, mark: string) {
  if (mark === "drop" || mark === "shore") {
    const water = new Path2D("M257 20C246 81 164 139 177 198C210 299 346 268 345 183Q344 144 257 20Z");
    washShape(c, water, mix(C.water,blue,.22),262,148,90,125);
    const rand = brushRandom(812);
    c.save();
    c.clip(water);
    for (let i=0;i<430;i++) dot(c,170+rand()*190,45+rand()*212,rand()*2.3,slate);
    c.restore();
    note(c, 424, 139, "1 mL", slate, 22);
    return;
  }
  if (mark === "line" || mark === "stars") {
    bloom(c,255,150,209,93,C.machine,.33,77);
    const rand = brushRandom(29);
    for (let i=0;i<230;i++) dot(c,35+455*rand(),69+rand()*158,.5+rand()*1.8, i%3 ? C.card : C.machine);
    for (let i=0;i<21;i++) {
      dot(c,50+i*21,146,9,rust);
      line(c,ellipse(50+i*21,146,9),C.inkSoft);
    }
    if (mark === "stars") arrow(c, 47,183,470,183,slate,2);
    return;
  }
  const host = new Path2D();
  host.roundRect(133,53,338,171,88);
  washShape(c, host, mix(C.ok,C.water,.38),303,140,173,87);
  line(c,"M140 93Q108 75 82 101T30 84M137 159Q88 195 53 173T22 201",slate,1.3);
  line(c, "M230 149C205 65 379 93 327 138C249 198 294 81 371 137Q400 211 312 176T230 149Z", blue, 2.4);
  const rand=brushRandom(165);
  for(let i=0;i<23;i++) {
    const a=rand()*Math.PI*2;
    const x=301+Math.cos(a)*132,y=137+Math.sin(a)*60;
    dot(c,x,y,5,slate);
    dot(c,x+4,y+4,4,C.machine);
  }
  if (mark === "borrow" || mark === "copiesout") line(c,"M150 129q14 -22 29 0t29 0t24 0",rust,3);
  if (mark === "memory" || mark === "remember") {
    line(c,"M241 113Q259 97 290 104",rust,6);
    line(c,ellipse(265,106,47,30),slate,2);
    if(mark==="remember") line(c,"M65 112l26 26M91 112l-26 26",C.ink,4);
  }
  for(let i=0;i<(mark==="copiesout"?10:1);i++) {
    const x=i===0?84:198+rand()*212, y=i===0?131:83+rand()*112;
    const head = new Path2D(`M${x-11} ${y-12}h15l9 12 -9 12h-15l-8 -12Z`);
    fill(c,head,mix(C.paper,rust,.42));
    line(c,head,rust,2);
    line(c,`M${x+13} ${y}h15m-3 0l8 -9m-8 9l8 9`,slate,2);
  }
  note(c, 82, 237, tr("病毒","Virus"), rust);
  note(c, 303, 253, tr("细菌","Bacterium"),slate);
}

function fossils(c: Pen, mark: string) {
  if (mark === "coat") {
    washShape(c, ellipse(260, 111, 67), C.water, 260, 111, 67, 67);
    line(c, ellipse(260, 111, 63), blue, 2);
    for (let k = 0; k < 14; k++) {
      c.save();
      c.translate(260, 111);
      c.rotate(k * Math.PI / 7);
      line(c, "M0 66V81M-6 87Q0 89 0 81Q1 89 6 87", slate, 4);
      c.restore();
    }
    line(c, "M70 228Q139 216 241 225T449 228M70 236Q139 224 241 233T449 236", blue, 3);
    arrow(c, 388, 118, 333, 147, slate, 2);
    note(c, 409, 92, tr("外壳蛋白", "Coat protein"), slate, 19);
    return;
  }
  if (mark === "fossils" || mark === "part") {
    const x = 65, unit = 19.5;
    for (let i = 0; i < 100; i++) {
      const ink = i < 8 ? rust : i < 45 && mark === "part" ? C.machine : C.dead;
      const u=x+i%20*unit,y=87+Math.floor(i/20)*29;
      line(c,`M${u} ${y}v15`,ink,11);
    }
    note(c, 136, 43, tr("约 8%","About 8%"), rust);
    if (mark === "part") note(c, 259, 249, tr("已包括在约 45% 里","Included in the roughly 45%"),slate);
    return;
  }
  for (let r=0;r<3;r++) {
    const y=64+r*79;
    helix(c, 45, y, 430, 9, slate);
    for (const k of [0,1,2,3]) {
      const x=73+103*k+(r*19+k*39)%47;
      line(c,`M${x} ${y}h29`,rust,11);
      line(c,`M${x+1} ${y-13}l25 26m0 -26l-25 26`,C.ink,2);
    }
  }
}

function placenta(c: Pen, mark: string) {
  const mother = tr("母亲", "Mother"), baby = tr("胎儿", "Baby");
  for(let i=0;i<2;i++) {
    const y= i ? 218 : 66;
    note(c,66,y,i?baby:mother,slate,19);
    for(let j=0;j<6;j++) {
      const x=144+61*j;
      const ink=i ? slate : rust;
      washShape(c,ellipse(x,y,23,14),ink,x,y,23,14);
      line(c,ellipse(x,y,12,5),ink,1.3);
    }
  }
  const layer = new Path2D("M45 135Q97 103 172 125T305 121T480 131L480 165Q371 148 320 171T161 161Q84 143 45 173Z");
  washShape(c,layer, mix(blue,C.water,.56),265,143,217,27);
  for(let i=0;i<11;i++) dot(c,64+i*39,144+8*Math.sin(i*1.1),6,slate);
  if (mark === "across") {
    arrow(c,244,72,244,203,rust,2);
    note(c,270,99,"O₂",rust,19);
  } else if (mark !== "sheet") {
    helix(c, 141, 258, 236, 8, slate);
    line(c,"M230 258h52",C.ok,11);
    if (mark==="different") line(c,"M240 245l31 27m0 -27l-31 27",C.ink,3);
  }
}

function bat(c: Pen) {
  for (const side of [1,-1]) {
    c.save();
    c.translate(259,147);
    c.scale(side,1);
    const wing = new Path2D("M8 -15L65 -75L180 -100Q220 -78 238 -14Q170 -37 151 20Q103 -14 80 42Q49 29 12 76Z");
    washShape(c,wing,C.machine,115,-18,111,82);
    line(c,"M11 -7L65 -75L151 20M65 -75L80 42M65 -75Q164 -96 238 -14M65 -75L69 -89", C.ink,2);
    fill(c,"M0 -23L23 -43L13 -8L23 23L9 64L0 59Z",slate);
    dot(c,9,-15,2,C.paper);
    c.restore();
  }
}
