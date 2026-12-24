// From the picture on the monitor to an effect outside it. A forecast, a
// move on the chessboard, and finally a real load on the electricity meter.
import { tr } from "../../i18n";
import { BACK, COPY, STEP, marks } from "../../sims/byte-soup";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { typhoon } from "../replicators/island-art";
import { box, deep, room, slate } from "./trick-art";

export function study(c: Pen, t: number, m: Moments, strips: () => void) {
  const a = (zh: string, en: string) => m("storm", zh, en);
  const forecast = a("天气预报的电脑里", "Inside a weather forecaster"),
    wind = a("刮着一场台风", "there's a typhoon"),
    tree = a("你家窗外的树", "the tree outside"),
    chess = a("可要是电脑里", "But if a computer"),
    think = a("算出了下一步怎么走", "works out the next move"),
    tell = a("再告诉你", "and tells you"),
    play = a("你照着走了", "and you play it"),
    code = a("会抄自己的", "That scrap of code"),
    letters = a("抄的也是真的字母", "is copying real letters"),
    cost = a("只是", "It's just that"),
    power = a("它用的电", "somebody else is paying"),
    pay = a("得有人替它交钱", "somebody else is paying");
  // Pull back from the two matching strips before the forecast. The
  // tree stays in the frame for the entire time the storm is turning.
  const wide = ease(t, m("storm") + .34, forecast - m("storm") - .34);
  const board = during(t, chess, code + .7, .7), meter = ease(t, cost, .87);
  camera(c, 300 + 180 * wide ** 2, 216 + 54 * wide, lerp(1.875, 1, wide), () => {
    c.drawImage(room(), 0, 0, W, H);
    const veil = ease(t, chess, .7);
    faded(c, veil, () => c.drawImage(wall(), 0, 0, W, H));
    c.save();
    c.clip(box(44, 72, 512, 288));
    fill(c, box(44, 72, 512, 288), deep);
    faded(c, 1 - ease(t, forecast, .69), () => {
      c.translate(44, 72);
      c.scale(512 / W, 288 / H);
      strips();
    });
    faded(c, during(t, forecast, chess + .66, .66), () => {
      c.drawImage(chart(), 44, 72, 512, 288);
      faded(c, ease(t, wind, .66), () => typhoon(c, 352 - 4.5 * (t - wind), 214, 172, 1.6 * (t - wind)));
    });
    const move = ease(t, play + .17, 1.14);
    faded(c, board * (1 - ease(t, code, .37)), () => {
      const advice = ease(t, think + .17, Math.min(1.3, tell - think));
      chessboard(c, false, advice, move);
      say(c, tr("车到 c7", "Rook to c7"), 431, 216, { size: 32, color: C.paper, halo: false, weight: 650, alpha: ease(t, tell, .45) });
    });
    faded(c, ease(t, code + .33, .44), () => copy(c, t, code, letters, cost));
    c.restore();
    faded(c, during(t, wind, chess + .28, .42), () => {
      const town = tr("花莲", "Hualien");
      dot(c, 185, 196, 11, deep);
      dot(c, 185, 196, 7, C.energy);
      line(c, "M184 208L140 286", C.card, 3);
      say(c, town, 130, 316, { size: 31, weight: 670, color: C.paper, halo: false });
      say(c, town, 749, 320, { size: 31, weight: 670, alpha: ease(t, tree, .45) });
    });
    const hand = during(t, play - .34, play + 2.04, .53);
    faded(c, board, () => chessboard(c, true, 0, move, hand));
    faded(c, meter, () => electricity(c, t, cost, power, pay));
  });
}

const wall = () => cached("power-wall", () => plate(W, H, c => {
  // A wash across the window leaves a quiet space for the real board.
  const path = new Path2D("M447 -2H963V390H562Q577 390 577 376V65Q577 49 562 49H447Z");
  c.clip(path);
  fill(c, path, mix(C.paper, C.dead, .24));
  bloom(c, 898, 312, 324, 193, C.energy, .13, 25);
  bloom(c, 558, 37, 179, 350, C.machine, .17, 47);
  grain(c, path, .18);
}));

const chart = () => cached("study-chart", () => plate(512, 288, c => {
  const sheet = box(0, 0, 512, 288);
  fill(c, sheet, deep);
  bloom(c, 383, 55, 304, 178, C.membrane, .64, 54);
  bloom(c, 201, 283, 214, 159, C.ok, .28, 62);
  const land = "M-4 -4H174L166 8L148 6L157 11L143 12L150 15L151 20L134 25L137 36L130 36L129 43L120 51L124 56L117 60L102 74L96 71L102 82L98 85L93 84L92 91L79 98L80 103L74 108L64 110L52 119L43 118L42 126L32 129L27 136L17 132L17 140L6 134L14 143L-3 147Z" +
    "M132 108Q139 100 144 106L147 108Q141 118 141 127L133 143L131 154L126 146L121 143L120 130L128 115Z" +
    "M149 221L152 206L166 201L169 206L177 200L180 218L175 231L179 235L173 242L189 245L193 258L180 251L173 251L167 260L156 256L162 250L155 246L150 251L146 241L149 238L140 220L146 223L148 227ZM150 265L158 262L164 267L163 283L157 277Z";
  fill(c, land, mix(C.ok, C.paper, .26));
  line(c, land, mix(C.ok, C.paper, .67), 1.4);
  c.save();
  c.clip(new Path2D(land));
  bloom(c, 80, 40, 76, 56, C.ink, .48, 18);
  bloom(c, 12, 116, 63, 46, C.energy, .34, 36);
  c.restore();
  for (const [x, y, r] of [[170, 17, 2], [155, 23, 2], [141, 39, 1.4], [99, 97, 1.7],
    [116, 132, 1.4], [145, 165, 1.7], [154, 189, 2], [164, 182, 1.4], [156, 117, 1.3], [179, 99, 2.2]]) {
    dot(c, x, y, r, mix(C.ok, C.paper, .48));
  }
  for (let i = 0; i < 9; i++) {
    const x = 12 + i * 61, y = 30 + i * 52;
    line(c, `M${x} -4l${(x - 255) * .18} 298M0 ${y}q256 29 512 0`, wash(C.water, .23), 1);
  }
  grain(c, sheet, .33);
}));

const oak = mix(C.energy, C.ink, .56), ivory = mix(C.paper, C.energy, .22);
const boardArt = (real: boolean) => cached(`board-${real}`, () => plate(416, 416, c => {
  const edge = box(2, 2, 412, 412, 4);
  fill(c, edge, real ? oak : deep);
  const rand = brushRandom(12);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const dark = (i + j) % 2;
    const stain = dark ? (real ? oak : mix(deep, C.membrane, .64)) : real ? ivory : mix(C.paper, C.membrane, .36);
    fill(c, box(16 + i * 48, 16 + j * 48, 48, 48), stain);
  }
  if (!real) return;
  for (let i = 0; i < 72; i++) {
    const x = 7 + rand() * 396, y = 9 + rand() * 275, w = rand() * 3;
    for (let j = 0; j < 3; j++) {
      const d = 6 * rand() - 3;
      line(c, `M${x + j * 3} ${y}q${w} 24 ${d} ${60 + 55 * rand()}`, wash(i % 2 ? C.paper : oak, .13), .68);
    }
  }
  bloom(c, 76, 306, 98, 170, C.energy, .15, 29);
  bloom(c, 333, 65, 103, 171, C.paper, .18, 26);
  grain(c, edge, .29);
  line(c, edge, C.ink, 2);
  line(c, box(11, 11, 394, 394), ivory, 1.7);
}));

function piece(c: Pen, x: number, y: number, king: boolean, black = false) {
  c.save();
  c.translate(x, y);
  const contour = black ? C.paper : C.ink, body = black ? C.ink : C.card;
  const shape = new Path2D(king
    ? "M-21 13Q-20 6 -13 4Q-7 2 -9 -9L-15 -18L-10 -23L-4 -20L-4 -25H-10V-31H-4V-37H4V-31H10V-25H4V-20L10 -23L15 -18L9 -9Q7 2 13 4Q20 6 21 13Q0 21 -21 13Z"
    : "M-21 14V8L-15 5L-10 0V-8L-18 -13V-27H-10V-20H-5V-27H5V-20H10V-27H18V-13L10 -8V0L15 5L21 8V14Q0 21 -21 14Z");
  fill(c, shape, body);
  line(c, shape, contour, 2.4);
  line(c, "M-10 -8Q0 -4 10 -8M-14 4Q0 8 14 4M-21 9Q0 14 21 9", contour, 2);
  line(c, "M7 -4L9 2M12 8L15 10M11 13L14 15", wash(contour, .65), 2.5);
  c.restore();
}

// White rook from c2 to c7. On the screen the proposal stays put while
// the actual rook on the desk catches up.
function chessboard(c: Pen, real: boolean, advice: number, move: number, hand = 0) {
  c.save();
  if (real) {
    c.translate(526, 63);
    c.transform(.97, -.035, .025, .96, 0, 0);
    fill(c, "M1 399H414V424H2Z", mix(oak, C.ink, .55));
    line(c, "M1 399V424H414V399", C.ink, 2);
  } else {
    c.translate(56, 73);
    c.scale(.686, .686);
  }
  c.drawImage(boardArt(real), 0, 0, 416, 416);
  const x = 136, from = 328, to = 88;
  const start = real ? move : 0;
  if (real) {
    // The same square takes the colour of the recommendation as the
    // rook arrives. Its file and rank can be matched without notation.
    fill(c, box(x - 24, to - 24, 48, 48), wash(C.energy, .84 * ease(move, .54, .4)));
  } else {
    fill(c, box(x - 24, to - 24, 48, 48), wash(C.energy, advice));
    const arrow = "M136 293V85L118 108L136 85L154 108";
    drawn(c, arrow, 296, advice, C.ink, 13);
    drawn(c, arrow, 296, advice, C.energy, 7.2);
  }
  piece(c, 328, 40, true, true);
  piece(c, 280, 232, true);
  const y = lerp(from, to, start);
  piece(c, x, y, false);
  if (real) faded(c, hand, () => {
    c.translate(x + 123 * (1 - hand), y + 13 * (1 - hand));
    pinch(c);
  });
  c.restore();
}

// Thumb below the rook, index finger curled over the far edge.
function pinch(c: Pen) {
  const skin = mix(C.proton, C.paper, .66), shade = mix(oak, C.selfish, .37);
  const hand = new Path2D(`M355 84L154 32Q121 28 93 43L41 51Q21 52 8 39L-10 21
    Q-17 8-5 5Q8 2 17 10L31 17L58 9Q70 -1 53 -11L22 -25Q13 -27 6 -23
    Q-10 -21-9 -33Q-5 -47 18 -50L48 -55Q77 -64 101 -49L158 -19L376 10Z`);
  fill(c, hand, skin);
  c.save();
  c.clip(hand);
  bloom(c, 38, 32, 135, 31, C.proton, .5, 37);
  bloom(c, 90, -46, 160, 26, C.paper, .65, 21);
  grain(c, hand, .15);
  c.restore();
  line(c, hand, shade, 2.5);
  fill(c, "M-7 17Q-9 4 5 9L16 19Q12 25 4 26Z", wash(C.paper, .76));
  line(c, "M45 -54Q34 -46 33 -37M60 -53Q49 -41 49 -30M86 -37L114 -22M56 10Q83 5 104 18M35 22L29 33M33 21L27 29", wash(shade, .63), 2.2);
  fill(c, "M153 -34L128 54L400 120V-7Z", slate);
  line(c, "M164 -31L140 50M174 -29L150 53", C.machine, 4);
}

// Letters in place of the five symbols of the little language. Each one
// leaves its own column intact, as the marks on the paper did.
function copy(c: Pen, t: number, code: number, letters: number, cost: number) {
  const write = clamp((t - letters) / Math.min(1.64, cost - letters));
  const symbols = [5, COPY, STEP, BACK, 4];
  const move = ease(t, code + .59, .73);
  for (let i = 0; i < 5; i++) {
    const x = 126 + 87 * i, at = clamp((write * 5.5 - i) / 1.5), k = at * at * (3 - 2 * at);
    const colour = mix(C.card, C.energy, Math.sin(Math.PI * k));
    const letter = "DCMBZ"[i];
    const style = { size: 53, weight: 660, color: colour, halo: false };
    c.save();
    c.translate(x, lerp(209, 119, move));
    c.scale(3.5 - 1.45 * move, 3.5 - 1.45 * move);
    line(c, marks[symbols[i]], mix(C.water, C.membrane, .27), 1.64);
    c.restore();
    say(c, letter, x, 177, { ...style, alpha: ease(move, .72, .28) });
    if (k > 0) say(c, letter, x, lerp(222, 292, k), { ...style, alpha: ease(k, 0, .24) });
    line(c, `M${x - 30} 330h60`, wash(C.paper, .5 * move), 1.7);
  }
}

const meterBody = () => cached("power-meter", () => plate(252, 338, c => {
  const body = box(7, 4, 238, 325, 29);
  fill(c, body, slate);
  bloom(c, 126, 91, 91, 78, C.machine, .56, 23);
  line(c, body, C.ink, 2.5);
  line(c, box(12, 9, 228, 315, 26), C.dead, 1.3);
  line(c, "M17 99V40Q17 14 38 14H108M237 262V295Q237 319 213 319H156", C.machine, 3.5);
  dot(c, 126, 122, 107, C.ink);
  dot(c, 126, 122, 102, C.paper);
  line(c, "M45 175A97 97 0 1 1 207 175", C.machine, 1.3);
  for (let i = 0; i < 50; i++) {
    c.save();
    c.translate(126, 122);
    c.rotate(i * Math.PI / 25);
    line(c, `M0 -92v${i % 5 ? 7 : 16}`, C.ink, i % 5 ? 1.4 : 3);
    c.restore();
  }
  fill(c, box(87, 61, 78, 24, 4), slate);
  fill(c, box(89, 65, 74, 15, 1), mix(C.energy, C.paper, .49));
  line(c, "M89 68H163", C.paper);
  fill(c, box(69, 236, 114, 78, 8), C.dead);
  line(c, box(69, 236, 114, 78, 8), C.ink, 2);
  dot(c, 126, 275, 34, slate);
  for (const x of [36, 216]) {
    dot(c, x, 303, 6, C.dead);
    line(c, `M${x - 3} 306l6 -6`, C.ink);
  }
  grain(c, body, .22);
}));

function electricity(c: Pen, t: number, cost: number, power: number, pay: number) {
  const wire = "M577 337C641 337 569 462 665 462C750 462 762 432 762 344";
  const connect = ease(t, cost, .83);
  c.drawImage(meterBody(), 636, 50, 252, 338);
  // The slot is part of the meter. Slide the coin edge first behind it.
  fill(c, box(834, 294, 16, 68, 8), C.ink);
  const paid = ease(t, pay, 1.46);
  faded(c, during(t, pay, pay + 2.13, .38), () => {
    const x = 920 - 106 * paid;
    c.save();
    c.clip(box(842, 258, 160, 140));
    c.translate(x, 326);
    c.scale(.68, 1);
    dot(c, 0, 0, 30, C.energy);
    line(c, box(-1, -19, 2, 38), oak, 4);
    const rim = new Path2D();
    rim.arc(0, 0, 24, 0, Math.PI * 2);
    line(c, rim, oak, 3);
    c.restore();
    c.translate(x + 20 + 146 * ease(t, pay + 1.25, .47), 332);
    c.scale(.72, .72);
    pinch(c);
  });
  // A stripe on the rotating aluminium disc passes the inspection slit.
  const elapsed = Math.max(0, t - power);
  c.save();
  c.clip(box(725, 115, 74, 15));
  for (let i = 0; i < 12; i++) {
    const x = 725 + ((elapsed * 39 + i * 9) % 108);
    line(c, `M${x} 129v${i === 6 ? -16 : -5}`, slate, i === 6 ? 8 : 1);
  }
  c.restore();
  say(c, "kWh", 762, 220, { size: 30, weight: 650, halo: false });
  c.save();
  c.translate(762, 172);
  c.rotate(-2.02 + 1.62 * elapsed);
  fill(c, "M-4 14L0 -83L4 14Z", C.selfish);
  dot(c, 0, 0, 9, C.ink);
  dot(c, 0, 0, 4, C.dead);
  c.restore();
  drawn(c, wire, 370, connect, C.ink, 14);
  drawn(c, wire, 370, connect, C.machine, 6);
  faded(c, ease(t, cost + .43, .48), () => {
    const plug = "M738 305H786V328Q786 342 772 344V365H752V344Q738 342 738 328Z";
    fill(c, plug, mix(C.paper, C.dead, .52));
    line(c, plug, C.ink, 2.7);
    line(c, "M744 314H780M744 320H780M744 326H780M752 349H772M752 355H772", slate, 2);
  });
}
