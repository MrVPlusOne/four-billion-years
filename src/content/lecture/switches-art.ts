import { tr } from "../../i18n";
import { arrow, C, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { bead, protein } from "../../sims/molecular-art";
import { hostSurface, mito, nucleus } from "../../sims/symbiosis-art";
import { drawCell, landscape } from "../../sims/fate-valleys-art";
import { turbine } from "../../sims/crista";
import { ellipse, note, washShape } from "./plate";

const blue = C.membrane, red = C.selfish, gold = C.energy, ink = C.ink;
const indigo = mix(ink, blue, .33), olive = mix(C.ok, C.ink, .47);
const machine = protein(C.machine), helper = protein(blue), blocker = protein(red);
const sugar = bead(gold), rotor = turbine();

export function switchesDrawing(name: string, mark: string) {
  const canvas = plate(520, 296, c => {
    const pool = new Path2D("M23 126C59 17 213 28 284 23C444 8 511 61 498 180Q488 276 327 266C158 270 -13 280 23 126Z");
    c.save();
    c.clip(pool);
    bloom(c, 144, 108, 194, 128, blue, .14, 18);
    bloom(c, 355, 175, 178, 104, C.machine, .13, 83);
    grain(c, pool, .22);
    c.restore();
    switch (name) {
      case "tadpole": return swim(c, mark);
      case "school": return school(c, mark);
      case "lining": return lining(c, mark);
      case "egg": return egg(c, mark);
      case "ewe": return lamb(c);
      case "menu": case "message": return lunch(c, mark);
      case "printing": return printing(c, mark);
      case "pen": return pen(c, mark);
      case "turnover": return turnover(c, mark);
      case "rivals": return rivals(c, mark);
      case "glow": case "drop": return drop(c, mark);
      case "packing": return packing(c, mark);
      case "fork": return fork(c, mark);
      case "skin": return skin(c, mark);
      case "network": return network(c, mark);
      case "colony": return colony(c, mark);
      case "counts": return counts(c, mark);
      case "wall": return wall(c, mark);
      case "power": return power(c, mark);
      default: throw new Error("Missing gene switch plate " + name);
    }
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function ring(c: Pen, x: number, y: number, rx: number, ry = rx) {
  const p = ellipse(x, y, rx, ry);
  line(c, p, C.paper, 6);
  line(c, p, ink, 2);
}

function tadpole(c: Pen, bend: boolean) {
  const fin = new Path2D(bend
    ? "M152 98C264 15 313 214 485 163C406 251 302 219 256 192Q194 165 149 189Z"
    : "M154 107C257 105 385 14 491 79C389 74 316 248 148 195Z");
  washShape(c, fin, C.machine, 320, 141, 188, 108);
  const muscle = new Path2D(bend
    ? "M135 110C247 53 298 224 470 170C297 250 247 122 148 171Z"
    : "M141 121C245 136 385 41 475 79C372 63 290 196 147 178Z");
  fill(c, muscle, mix(C.machine, olive, .55));
  line(c, muscle, ink);
  const cuts = new Path2D();
  for (let x = 175; x < 470; x += 9) {
    const y = bend ? 149 - 41 * Math.cos((x - 178) / 70) : 114 + 38 * Math.cos((x - 190) / 75);
    cuts.moveTo(x, y - 50); cuts.lineTo(x + 9, y); cuts.lineTo(x, y + 50);
  }
  hatch(c, muscle, cuts, wash(C.paper, .78));
  const body = new Path2D("M32 137C31 76 120 46 187 103Q207 120 230 128Q210 150 197 175C153 239 32 215 32 137Z");
  washShape(c, body, olive, 123, 139, 102, 72);
  c.save(); c.clip(body);
  bloom(c, 75, 83, 124, 49, ink, .56, 65);
  bloom(c, 111, 178, 84, 38, C.paper, .87, 3);
  const rng = brushRandom(83);
  for (let i = 0; i < 290; i++) dot(c, 35 + 200 * rng(), 70 + 61 * rng(), .5 + rng(), wash(ink, .49));
  c.restore();
  const gut = "M78 145C119 133 173 125 173 160C173 202 83 202 84 163C85 133 158 132 158 161C158 183 100 184 101 162C102 147 142 147 142 162Q141 172 118 164";
  line(c, gut, olive, 7); line(c, gut, mix(gold, C.paper, .65), 3.8);
  line(c, "M34 150Q48 155 56 149M75 134Q79 146 70 151M86 128Q91 137 88 145", ink, 1.7);
  dot(c, 68, 112, 15, ink); dot(c, 68, 112, 12, gold); dot(c, 68, 112, 9, ink);
  dot(c, 44, 129, 2, ink);
}

function swim(c: Pen, mark: string) {
  tadpole(c, mark === "flick");
  if (mark === "gut" || mark === "tailgut") {
    ring(c, 128, 163, 53, 40);
    line(c, "M126 205v28", ink);
    note(c, 126, 254, tr("肠子", "Gut"));
  }
  if (mark !== "gut") {
    line(c, mark === "flick" ? "M327 158L305 61H266" : "M327 117L305 61H266", ink);
    note(c, 260, 40, tr("肌肉", "Muscle"));
  }
}

function school(c: Pen, mark: string) {
  if (mark === "single") return swim(c, "tailgut");
  for (let i = 0; i < 10; i++) {
    c.save();
    c.translate(18 + i % 3 * 153 + (i === 9 ? 153 : 0), Math.floor(i / 3) * 63 - 9);
    c.rotate(i % 2 ? -.066 : .06);
    c.scale(.3, .3);
    tadpole(c, !!(i % 2));
    c.restore();
  }
  if (mark === "one") ring(c, 246, 223, 77, 35);
}

function gutCell(c: Pen, x: number, y: number, showNucleus = true) {
  c.save();
  c.translate(x, y);
  const side = new Path2D("M-44 -87Q0 -95 44 -87C40 -20 35 1 39 66Q38 94 0 92T-39 66Q-37 -15 -44 -87Z");
  washShape(c, side, blue, 0, 0, 46, 98);
  for (let i = -41; i <= 41; i += 3.3) {
    const top = -91 + .0024 * i * i;
    line(c, `M${i} ${top + 3}l${1.4 * Math.sin(i)} ${-18 + 2 * Math.cos(i)}`, indigo, 2);
  }
  for (const [u, v, a] of [[-20,-61,-.8],[14,-44,.7],[-19,-21,1.3],[20,70,-.6]]) mito(c, u, v, 26, 12, a, 0, false);
  if (showNucleus) {
    c.scale(1, 1.27);
    nucleus(c, 0, 23, 24);
    fill(c, ellipse(0, 23, 22), wash(indigo, .36));
  }
  c.restore();
}

function lining(c: Pen, mark: string) {
  const single = mark === "room" || mark === "nucleus";
  for (const i of single ? [0] : [-2,-1,0,1,2]) gutCell(c, 260 + 87 * i, 160);
  if (single) {
    rod(c, 98, 152, .34, C.ok);
    note(c, 98, 194, tr("细菌", "Bacterium"));
  }
  if (mark === "brush") {
    ring(c, 260, 61, 53, 19);
    note(c, 260, 22, tr("刷毛", "Bristles"));
  } else if (mark === "nucleus") {
    line(c, "M280 185L345 151H422", ink);
    note(c, 396, 130, tr("细胞核", "Nucleus"));
  } else if (mark === "room") {
    line(c, "M259 219v37", ink);
    note(c, 260, 274, tr("细胞核", "Nucleus"));
  }
}

function egg(c: Pen, mark: string) {
  const moved = ["transfer", "deadline", "cytoplasm", "stall"].includes(mark);
  gutCell(c, 99, 158, !moved);
  note(c, 99, 272, tr("肠细胞", "Gut cell"));
  c.beginPath(); c.arc(361, 141, 105, 0, 2 * Math.PI);
  hostSurface(c, 361, 141, 105, olive);
  if (moved) nucleus(c, 349, 140, 26);
  if (mark === "transfer") arrow(c, 136, 183, 316, 144, indigo, 3);
  if (mark === "cytoplasm" || mark === "stall") {
    ring(c, 408, 180, 21);
    line(c, "M414 201l13 40", ink);
    note(c, 420, 268, tr("细胞质", "Cytoplasm"));
  } else note(c, 361, 272, tr("蛙卵", "Frog egg"));
}

function lamb(c: Pen) {
  const fleece = mix(C.paper, C.dead, .52);
  for (const x of [186,226,341,375]) {
    const leg = new Path2D(`M${x-13} 163l5 43 -4 54 13 1 7 -48 11 -44Z`);
    washShape(c, leg, C.dead, x, 216, 18, 55);
    line(c, `M${x-11} 260l12 1`, ink, 7);
  }
  const body = new Path2D("M167 75Q191 45 216 62Q233 46 267 60Q288 47 312 61Q342 53 363 67Q404 72 402 100Q430 121 405 150Q408 174 380 188Q358 211 333 198Q301 214 281 200Q245 207 226 193Q196 201 176 180Q142 188 131 161Q103 128 133 100Z");
  washShape(c, body, fleece, 271, 126, 157, 86);
  c.save(); c.clip(body);
  const rng = brushRandom(126);
  for (let i = 0; i < 520; i++) {
    const x = 120 + 300 * rng(), y = 50 + 160 * rng();
    line(c, `M${x} ${y}q4 10 11 2t9 -1`, wash(ink, .15 + .26 * rng()), .93);
  }
  c.restore();
  for (const dir of [-1, 1]) {
    c.save(); c.translate(126, 66); c.scale(dir, 1);
    washShape(c, new Path2D("M25 6Q59 -14 86 9Q70 32 32 23Z"), C.dead, 55, 13, 37, 20);
    line(c, "M31 16Q66 8 79 12", C.muted); c.restore();
  }
  const head = new Path2D("M91 102Q75 68 104 53Q115 37 129 48Q156 36 168 64Q179 92 151 122L141 145Q121 168 97 145Z");
  washShape(c, head, fleece, 129, 99, 47, 63);
  line(c, "M92 78q12 -10 19 -4q13 -13 28 -4q10 -8 24 -3M113 145l6 4 12 -6M119 139v10", C.inkSoft, 1.6);
  for (const x of [99,148]) {
    fill(c, ellipse(x, 95, 6, 4), ink);
    line(c, `M${x-7} 90q5 -6 14 0`, C.muted);
  }
  fill(c, "M107 131Q120 127 134 131L121 141Z", indigo);
  for (let i = 0; i < 48; i++) {
    const x = 132 + i * 6.3;
    line(c, `M${x} 270q2 -7 ${11 * Math.sin(i)} ${-9 - 15 * rng()}`, wash(olive, .6), 1.2);
  }
  note(c, 282, 26, tr("1996 · 多莉", "1996 · Dolly"));
}

function rod(c: Pen, x: number, y: number, scale: number, colour: string, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  const body = new Path2D();
  body.roundRect(-58, -26, 116, 52, 26);
  washShape(c, body, colour, 0, 0, 58, 26);
  line(c, "M-48 2Q-46 19 -26 19H26Q41 19 47 9", wash(ink, .5), 1.8);
  c.restore();
}

function helix(c: Pen, x: number, y: number, turns: number) {
  c.save(); c.translate(x, y);
  for (let i = 0; i < turns * 2; i++) {
    const v = i % 2 ? 14 : -14;
    for (let j = 1; j < 6; j++) {
      const h = 10 * Math.sin(Math.PI * j / 6);
      line(c, `M${6*j} ${-h}v${2*h}`, C.machine, 1.6);
    }
    line(c, `M0 0q18 ${-1.5*v} 36 0`, C.machine, 2);
    line(c, `M0 0q18 ${1.5*v} 36 0`, ink, 3);
    c.translate(36, 0);
  }
  c.restore();
}

function lunch(c: Pen, mark: string) {
  const message = ["messenger", "signal", "land", "flash"].includes(mark);
  const membrane = new Path2D("M27 114Q260 93 493 114L493 252Q272 285 28 252Z");
  fill(c, membrane, wash(blue, .07));
  for (let i = 0; i < 46; i++) {
    const x = 35 + i * 10, y = 102 + .00024 * (x - 260) ** 2;
    for (const side of [-1, 1]) {
      dot(c, x, y + side * 10, 4, blue);
      line(c, `M${x-1} ${y+side*7}v${-side*6}M${x+1} ${y+side*7}v${-side*6}`, blue, 1.3);
    }
  }
  const moved = ["inside","split"].includes(mark);
  const pair = (x: number, y: number, split = false) => {
    if (!split) line(c, `M${x-16} ${y}h32`, ink, 6);
    for (const d of [-1,1]) sugar(c, x + d * (split ? 47 : 16), y, 32);
  };
  note(c, 108, 24, tr("葡萄糖", "Glucose"));
  sugar(c, 109, 63, 32);
  machine(c, 106, 109, 72, 65);
  if (message) {
    arrow(c, 130, 133, 180, 176);
    machine(c, 208, 196, 67);
    helix(c, 254, 221, 3);
    const y = mark === "land" || mark === "flash" ? 193 : 139;
    helper(c, 372, y, 69);
    if (mark !== "messenger") {
      arrow(c, 240, 194, 330, y);
      dot(c, 353, y - 12, 8, C.ok);
      note(c, 265, 135, tr("信号", "Signal"));
    }
    note(c, 408, 64, tr("帮手", "Helper"));
    line(c, `M404 78L387 ${y-30}`, ink);
    note(c, 206, 253, tr("酶", "Enzyme"));
    return;
  }
  if (mark === "lunch") return;
  note(c, 360, 24, tr("乳糖", "Lactose"));
  if (!moved) pair(360, 63);
  if (mark === "sugars") return;
  for (const x of [333,387]) machine(c, x, 104, 59, 76);
  if (mark !== "split") arrow(c, 360, 88, 360, 147, ink, 2.4);
  if (moved) pair(360, 177, mark === "split");
  if (mark === "split") {
    machine(c, 361, 217, 71);
    note(c, 360, 269, tr("拆开乳糖的酶", "Splitting enzyme"));
  } else {
    line(c, "M303 116L242 168", ink);
    note(c, 205, 188, tr("搬运工", "Carrier"));
  }
}

function printing(c: Pen, mark: string) {
  const copy = "M36 197q26 -35 65 -11T178 189T272 186T366 192T475 192";
  if (mark === "copy") {
    helix(c, 44, 82, 6);
    note(c, 259, 41, "DNA");
    arrow(c, 256, 106, 256, 155, indigo, 2.5);
    line(c, copy, ink, 4);
    note(c, 255, 239, tr("信使 RNA", "Messenger RNA"));
    return;
  }
  if (mark === "entrance" || mark === "genes" || mark === "clear") {
    helix(c, 44, 127, 6);
    const x = 126;
    line(c, `M${x} 109V82h44`, ink, 2);
    arrow(c, x, 82, 174, 82);
    if (mark === "clear") ring(c, x, 126, 30, 22);
    note(c, 123, 53, mark === "clear" ? tr("抄写入口空着", "Start unblocked") : tr("抄写入口", "Start"));
    for (let i = 0; i < 3; i++) {
      const gene = new Path2D(`M${148 + i * 111} 156h83l14 12 -14 12h-83Z`);
      fill(c, gene, wash(blue, .23)); line(c, gene, indigo);
    }
    if (mark === "genes") {
      line(c, "M120 192v14h355v-14", ink);
      note(c, 292, 236, tr("乳糖操纵子", "lac operon"));
    }
    return;
  }
  line(c, copy, ink, 4);
  machine(c, 244, 181, 154, 125);
  machine(c, 251, 216, 117, 62);
  const path = new Path2D("M226 152Q171 151 174 92T248 45Q318 82 344 46");
  line(c, path, C.inkSoft, 4);
  const chain = [[219,150],[198,144],[183,128],[175,107],[175,84],[183,63],[200,48],[221,41],[244,44],[265,52],[287,58],[310,60],[332,53]];
  for (const [i,[x,y]] of chain.entries()) {
    dot(c, x, y, 10, i%3 ? C.machine : blue);
    line(c, ellipse(x,y,10), ink, 1.3);
  }
  note(c, 92, 227, tr("信使 RNA", "Messenger RNA"), ink, 18);
  line(c, "M306 149l64 -36", ink);
  note(c, 408, 98, tr("核糖体", "Ribosome"));
}

function pen(c: Pen, mark: string) {
  const pressed = mark === "bell";
  washShape(c, ellipse(106, 95, 63), C.machine, 106, 95, 63, 63);
  for (const y of [47,143]) {
    dot(c, 106, y, 5, ink); line(c, `M103 ${y-2}l6 4`, C.paper);
  }
  const button = ellipse(106, 95, pressed ? 27 : 32);
  washShape(c, button, gold, 106, 95, 32, 32);
  if (pressed) for (let i = 0; i < 3; i++) line(c, `M${178+i*12} 65q16 32 0 60`, indigo, 2.4);
  if (["click","bell","silent"].includes(mark)) return;
  const out = ["extended","spring"].includes(mark);
  const barrel = new Path2D("M77 188H368Q388 188 412 199L455 213V220L407 235Q380 243 368 243H77Z");
  fill(c, "M41 202H109V229H41Z", C.machine);
  if (out) line(c, "M445 216h32", ink, 8);
  washShape(c, barrel, C.machine, 264, 215, 204, 36);
  line(c, "M83 191h283M104 189v53M87 185h103l12 3M352 190v52", indigo, 3);
  const shift = out ? 19 : 0;
  line(c, `M${126+shift} 216h305`, ink, 5);
  for (let i = 0; i < 11; i++) line(c, `M${240+shift+i*(10-shift/11)} 230l12 -27`, ink, 1.8);
  if (mark === "spring") { ring(c, 305, 216, 64, 26); note(c, 311, 160, tr("弹簧", "Spring")); }
  if (mark === "extended") ring(c, 471, 216, 22);
}

function turnover(c: Pen, mark: string) {
  // Four intact proteins remain after two are broken down. Follow those
  // same four into the pair of daughters.
  const divided = mark === "divide";
  rod(c, 129, 148, 1.83, C.water);
  for (const x of [78, 180]) for (const y of [129, 167]) machine(c, x, y, 38);
  for (const y of [129, 167]) {
    if (mark === "stock") machine(c, 129, y, 38);
    else for (const [dx, dy] of [[-9,-7], [8,-9], [-4,9], [11,5]]) dot(c, 129 + dx, y + dy, 4, indigo);
  }
  if (!divided) {
    line(c, "M129 109L161 61H286", indigo);
    note(c, 310, 39, mark === "stock" ? tr("蛋白质", "Protein") : tr("拆开的零件", "Fragments"));
    return;
  }
  for (const y of [81, 215]) {
    arrow(c, 237, 148, 298, y, ink, 2);
    rod(c, 390, y, 1.38, C.water);
    for (const x of [364, 416]) machine(c, x, y, 38);
  }
}

function rivals(c: Pen, mark: string) {
  const bHigh = mark === "signalB";
  for (const [i, colour] of [blue,red].entries()) {
    const y = i ? 206 : 84, part = i ? blocker : helper;
    helix(c, 43, y, 3);
    const count = (mark === "pulse" || bHigh) && Number(bHigh) === i ? 3 : 1;
    for (let j = 0; j < count; j++) part(c, 343 + j * 45, y, 58);
    arrow(c, 267, y, 305, y, colour, 2);
    note(c, 157, y + (i ? 35 : -35), tr(`造 ${i ? "B" : "A"}`, `Make ${i ? "B" : "A"}`), ink, 18);
    note(c, 344, y - 46, i ? "B" : "A", colour, 25);
  }
  if (mark === "rivals") return;
  line(c, "M318 90Q234 95 105 180M96 167l18 27", blue, 4);
  if (mark !== "blockB") line(c, "M318 210Q219 196 102 106M95 118l15 -26", red, 4);
}

function packing(c: Pen, mark: string) {
  if (mark === "packing") {
    c.save(); c.translate(258,146); c.scale(5.4,5.4);
    drawCell(c, 0, 0, 1, indigo);
    c.restore();
    return;
  }
  const close = mark === "trade" || mark === "marks";
  const markNew = mark === "renew" || mark === "trade";
  const strand = new Path2D();
  strand.moveTo(15, 157);
  for (let i = 0; i < 7; i++) {
    const x = 260 + (i - 3) * (close ? 42 : 68), y = 147 + (i % 2 ? 1 : -1) * (close ? 23 : 5);
    const old = i % 2 === 0;
    washShape(c, ellipse(x, y, 28, 24), old || close ? C.machine : C.dead, x, y, 28, 24);
    strand.lineTo(x - 27, y + 13);
    strand.bezierCurveTo(x+26,y+48,x+43,y-29,x,y-27);
    strand.bezierCurveTo(x-42,y-29,x-36,y+15,x+30,y+12);
    if ((old && mark !== "loose") || markNew) {
      line(c, `M${x} ${y-15}l-4 -28`, indigo, 2);
      fill(c, `M${x-4} ${y-48}l8 8 -8 8 -8 -8Z`, red);
    }
  }
  strand.lineTo(505, 144);
  line(c, strand, C.paper, 7); line(c, strand, ink, 3.4);
  note(c, 260, 246, tr("DNA 与包装蛋白", "DNA and its packing proteins"));
  if (mark === "copied" || mark === "renew") note(c, 260, 47, tr("化学记号", "Chemical marks"));
}

function fork(c: Pen, mark: string) {
  // Reuse the live model's exact front edge. The ball is still at the
  // fork, before either of the two experimental runs has begun.
  const art = plate(520, 418, ctx => {
    const paint = landscape({ ctx, canvas: ctx.canvas, w: 520, h: 418 }, true);
    const middle = new Float64Array(1);
    paint(0, middle, middle, 550, false);
  });
  c.drawImage(art, 0, 0, 1040, 450, 0, 10, 520, 225);
  if (mark === "bothsides") {
    note(c, 107, 264, tr("A 多", "High A"), blue);
    note(c, 413, 264, tr("B 多", "High B"), red);
  }
}

function skin(c: Pen, mark: string) {
  const skin = new Path2D("M35 69Q100 44 180 63T334 63T485 77V240Q396 220 331 242T156 238T35 232Z");
  washShape(c, skin, mix(C.dead, red, .24), 260, 146, 238, 106);
  c.save(); c.clip(skin);
  const rng = brushRandom(57);
  for (let i = 0; i < 26; i++) {
    const x = 35 + i * 18, y = 57 + 8 * Math.sin((x - 130) / 48);
    const cell = ellipse(x, y + 17, 11, 19);
    fill(c, cell, mix(C.paper, red, .22)); line(c, cell, C.inkSoft, 1);
    dot(c, x, y + 22, 4, C.machine);
  }
  for (let i = 0; i < 55; i++) {
    const y = rng() * 123 + 108;
    line(c, `M30 ${y}q85 ${72 * rng()-36} 157 0t170 -5t141 7`, wash(red, .35), 1.1);
  }
  c.restore();
  for (const [x,y,a] of [[124,135,.2],[238,195,.08],[393,132,-.25],[375,209,.31]]) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(1.47,1.47);
    drawCell(c, 0, 0, -1, indigo);
    c.restore();
  }
  ring(c, 237, 196, 75, 28);
  if (mark === "skin") note(c, 255, 277, tr("成纤维细胞", "Fibroblast"));
}

function network(c: Pen, mark: string) {
  if (["four", "candidates", "shortlist"].includes(mark)) {
    const many = mark !== "four";
    const n = many ? 24 : 4;
    for (let i = 0; i < n; i++) {
      const x = many ? 85 + i % 6 * 70 : 125 + i * 90;
      const y = many ? 48 + 57 * Math.floor(i / 6) : 130;
      const selected = [1,9,12,22].includes(i) && mark === "shortlist";
      (selected || !many ? helper : machine)(c, x, y, many ? 51 : 87);
      if (selected) ring(c, x, y, 28);
    }
    note(c, 260, 267, mark === "shortlist" ? "24 → 4" : many ? "24" : "4", ink, 26);
    return;
  }
  const n = mark === "factors" ? 5 : 4;
  for (let row = 0; row < 3; row++) {
    const lit = mark === "spread" || mark === "packed" || (row === 0 && mark === "keys") || (row < 2 && mark === "active");
    for (let j = 0; j < n; j++) {
      const x = 260 + (j - (n - 1) / 2) * 100, y = 38 + row * 96;
      if (row < 2) {
        const direction = j === n-1 || (row === 1 && j > 0) ? -1 : 1;
        arrow(c, x, y+23, x, y+56, lit ? indigo : C.muted, lit ? 2.5 : 1.2);
        arrow(c, x+12*direction, y+18, x+82*direction, y+56, lit ? indigo : C.muted, lit ? 2.5 : 1.2);
      }
      if (mark === "packed" && row === 2 && (j === 0 || j === 2)) {
        for (const dx of [-18, 0, 18]) {
          washShape(c, ellipse(x + dx, y - 23, 11, 13), C.machine, x + dx, y - 23, 11, 13);
        }
        line(c, `M${x-35} ${y-19}q13 -24 29 -2t32 -1`, ink, 3);
        continue;
      }
      if (row) {
        const gene = new Path2D(`M${x-34} ${y-35}h56l12 9 -12 9h-56Z`);
        fill(c, gene, lit ? blue : C.paper);
        line(c, gene, indigo);
      }
      (lit ? helper : machine)(c, x, y+4, 43);
    }
  }
}

function colony(c: Pen, mark: string) {
  if (mark === "prize" || mark === "nobel") {
    c.save(); c.translate(12,56); c.scale(.49,.49); tadpole(c, false); c.restore();
    c.save(); c.translate(375,129); c.scale(2.2,2.2); drawCell(c, 0, 0, -1, blue); c.restore();
    note(c, 130, 216, tr("1962 · 格登", "1962 · Gurdon"));
    note(c, 378, 216, tr("2006 · 山中", "2006 · Yamanaka"));
    if (mark === "nobel") note(c, 260, 42, tr("2012 · 诺贝尔奖", "2012 · Nobel Prize"));
    return;
  }
  for (let i = 0; i < 48; i++) {
    const x = 134 + 12.6 * Math.sqrt(i) * Math.cos(i * 2.4), y = 143 + Math.sqrt(i) * 12.6 * Math.sin(i * 2.4);
    washShape(c, ellipse(x,y,16,15), C.machine, x,y,16,15);
    dot(c, x-1, y+1, 7, indigo);
  }
  if (mark === "paths") {
    for (let i = -1; i <= 1; i++) {
      arrow(c, 233, 145 + i * 35, 319, 146 + i * 78, C.inkSoft, 2.5);
      c.save(); c.translate(404, 148 + i * 85); c.scale(1.5,1.5);
      if (i) drawCell(c, 0, 0, i, i > 0 ? red : blue);
      else {
        for (let x = -30; x <= 30; x += 20) {
          washShape(c, ellipse(x,0,11,17), olive, x,0,11,17);
          dot(c, x,4,5,ink);
        }
      }
      c.restore();
    }
  }
}

function drop(c: Pen, mark: string) {
  if (mark === "colours") {
    c.save(); c.beginPath(); c.rect(0, 0, 260, 296); c.clip();
    rod(c,260,145,3,C.reporterA); c.restore();
    c.save(); c.beginPath(); c.rect(260, 0, 260, 296); c.clip();
    rod(c,260,145,3,C.reporterB); c.restore();
    line(c,"M260 67v156", C.paper, 2);
    note(c, 169, 255, tr("青光", "Cyan"));
    note(c, 347, 255, tr("黄光", "Yellow"));
    return;
  }
  const two = mark === "glow";
  for (let k = 0; k < 2; k++) {
    const rng = brushRandom(two ? 45 : 45+k);
    const centre = 143 + k * 235;
    if (two) {
      const dish = ellipse(centre, 131, 106);
      fill(c, dish, mix(ink, blue,.14));
      line(c, dish, C.machine, 3);
      note(c, centre, 266, k ? tr("收到过信号", "After a signal") : tr("没收到过", "No signal"), ink, 18);
    }
    for (let i = 0; i < 16; i++) {
      const x = centre + (i%4-1.5)*53 + (rng()-.5)*13;
      const y = (two ? 134 : 148) + (Math.floor(i/4)-1.5)*51 + (rng()-.5)*18;
      if (two && Math.hypot(x-centre,y-131)>84) continue;
      const a = (rng()-.5)*1.9, size = mark === "both" ? .2 + .25*rng() : .35;
      if (mark === "remnant" && i !== (k ? 2 : 11)) continue;
      const hue = two ? mix(ink, C.ok, k ? .97 : .24) : ["snapshot","both"].includes(mark) ? mix(ink, C.reporterA, rng()) : C.machine;
      c.save();
      if (two && !k) c.globalAlpha = .4;
      rod(c,x,y,size,hue,a);
      c.restore();
    }
  }
}

function counts(c: Pen, mark: string) {
  const more = mark !== "few";
  for (let i = 0; i < 2 + Number(more); i++) machine(c, 70+i*63, 141, 60);
  if (more) ring(c, 196,141,32);
  note(c, 135, 263, more ? "2 + 1" : "2");
  for (let i = 0; i < 2000; i++) dot(c, 271 + i % 50 * 4, 61 + Math.floor(i/50)*4, 1.5, C.machine);
  if (mark === "thousands") dot(c, 471, 217, 1.5, ink);
  note(c, 374, 263, mark === "thousands" ? "2,000 + 1" : "2,000");
}

function wall(c: Pen, mark: string) {
  const outer = new Path2D();
  outer.roundRect(56, 64, 408, 172, 86);
  washShape(c, outer, C.ok, 260, 152, 210, 93);
  line(c, outer, indigo, 6);
  c.save(); c.clip(outer);
  for (let i = 0; i < 6; i++) {
    const rim = new Path2D();
    rim.roundRect(58+i*3,66+i*3,404-i*6,168-i*6,84-i*3);
    line(c, rim, wash(ink,.7), 1);
  }
  for (const y of [68,227]) for (let j = 0; j < 13; j++)
    line(c, `M${136+j*20} ${y-6}l6 17`, ink, 1);
  c.restore();
  line(c,"M87 163Q124 106 159 140T232 135Q302 98 330 147T400 144Q449 155 367 185T211 176Q72 209 87 163Z",indigo,2.5);
  if (mark === "break") {
    fill(c,"M218 56h82v33h-82Z",C.paper);
    ring(c,260,72,57,27);
  } else {
    line(c,"M257 36v27",ink);
    note(c,257,19,tr("细胞壁", "Cell wall"));
  }
}

function power(c: Pen, mark: string) {
  if (mark === "ending") {
    c.beginPath(); c.ellipse(260, 146, 205, 127, -.07, 0, 2 * Math.PI);
    hostSurface(c, 260, 146, 203);
    nucleus(c, 165, 137, 72);
    mito(c, 348, 151, 169, 86, -.2);
    line(c, "M160 144L126 262M349 151L391 262", indigo, 2);
    note(c, 126, 280, tr("核内 DNA", "Nuclear DNA"), ink, 18);
    note(c, 391, 280, tr("线粒体 DNA", "Mitochondrial DNA"), ink, 18);
    return;
  }
  const zoom = mark !== "outside";
  if (!zoom) {
    c.beginPath(); c.ellipse(260,150,197,127,-.07,0,2*Math.PI);
    hostSurface(c,260,145,193);
    nucleus(c,217,143,70);
    for (const [x,y,a] of [[346,94,.4],[337,186,-.6],[267,229,.12],[148,221,.34],[126,103,-.71],[388,143,.1]])
      mito(c,x,y,63,32,a,0,false);
    ring(c,344,95,41,31);
    return;
  }
  // The enlarged cutaway keeps the same folds when the DNA is singled out.
  const outer = new Path2D();
  outer.roundRect(44, 51, 432, 188, 94);
  washShape(c, outer, gold, 260, 145, 219, 97);
  line(c, outer, mix(C.proton, ink, .3), 4);
  const folds = new Path2D("M138 218A73 73 0 0 1 138 72");
  for (const dir of [1,-1]) {
    for (const i of [0,1,2,3,4]) {
      const x = 260 + dir * (i < 2 ? -83 + i * 38 : 42 + (i-2)*33);
      const base = 145-73*dir;
      const tip = 145 - dir * (i % 2 ? 27 : 9);
      folds.lineTo(x-10*dir,base);
      folds.bezierCurveTo(x-5*dir,base+20*dir,x-22*dir,tip,x-2*dir,tip);
      folds.bezierCurveTo(x+14*dir,tip,x+4*dir,base+19*dir,x+10*dir,base);
    }
    if (dir === 1) folds.arc(382,145,73,-Math.PI/2,Math.PI/2);
  }
  folds.closePath();
  fill(c,folds,mix(C.paper,gold,.16));
  line(c,folds,C.proton,5);
  c.save(); c.translate(153,73); c.scale(.73,.73); rotor(c,0,0); c.restore();
  if (mark === "turbine") {
    line(c,"M146 55l-14 -23H85", ink);
    note(c,85,17,tr("质子涡轮", "Turbine"),ink,19);
  } else {
    line(c,"M251 124C274 98 291 157 265 165C238 173 268 127 251 124Z", blue, 4);
    ring(c,263,142,27,35);
    if (mark === "inspect") return;
    line(c,"M263 177v76",ink);
    note(c,263,274,"DNA");
  }
}
