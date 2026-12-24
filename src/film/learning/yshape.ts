import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { edge } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { nib } from "../membrane-art";
import { dna, dnaThread, letter } from "../molecules";
import { antibody } from "./binding";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("yshape", zh, en);
  return {
    start: m("yshape"), y: at("像一个字母", "Like the letter"),
    chains: at("两条长链", "Two long chains"), rise: at("并排往上走", "run up side by side"),
    fork: at("到了岔口", "at the fork"), arms: at("一边一条", "each goes off"),
    outside: at("手臂外面", "Along the outside"), light: at("再各贴一条短链", "there's a short chain"),
    tip: at("最尖上", "At the very tip"), heavyHalf: at("长的出一半", "the long one makes"),
    lightHalf: at("短的出一半", "the short one makes"), pocket: at("合成一个凹口", "there's a pocket"),
    grab: at("专门抓东西", "for grabbing"), alone: at("光是长链的尖端", "For the tip of the long chain"),
    piles: at("三堆零件", "there are three piles"),
    counts: [at("四十块", "forty parts"), at("二十三块", "twenty-three"), at("六块", "and six")],
    pick: at("各挑一块", "you pick one"), pair: at("长的再配上短的", "Pair the long"),
    million: at("上百万种", "over a million"),
    add: at("再加上接口", "Add those random letters"), more: at("就多得数不清了", "and there's no end"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), add = ease(t, p.add, 1.35);
  const inspect = Math.max(p.alone, p.grab + 1.96);
  const dive = ease(t, inspect, Math.max(1.55, Math.min(p.piles, p.counts[0]) - inspect));
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, dive, () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, 1 - ease(t, p.y, .5), () => {
    const y = 251 + Math.sin(t) * 8;
    dna(c, [[-80, y + 64], [1040, y - 64]], { seq: "ATCCTGAGTACAAGCATACGTACAGTTACTAC", twist: 1, t: 1.3 * t });
  });
  faded(c, 1 - ease(t, p.add, .65), () => key(c, t, p, dive));
  if (dive > 0) choices(c, t, p, dive, add);
}

function initial(c: Pen) {
  c.drawImage(cached("Y", () => plate(490, 450, q => {
    const y = new Path2D("M15 9H137L245 161L353 9H475L301 239V433H189V239Z");
    fill(q, y, long);
    q.clip(y);
    bloom(q, 80, 38, 145, 198, C.membrane, .42, 41);
    bloom(q, 392, 89, 124, 134, C.paper, .24, 53);
    bloom(q, 260, 361, 110, 160, C.ink, .57, 65);
    grain(q, y, .87);
    line(q, y, C.ink, 4);
  })), -245, -228, 490, 450);
}

function key(c: Pen, t: number, p: Plan, detail: number) {
  const a = t - p.start;
  const arrive = ease(t, p.y, .62), appear = ease(t, p.chains, .75);
  const close = ease(t, Math.max(p.tip - .68, p.heavyHalf - 1.65), 1.76);
  const drift = 1 - close, x = 480 + 5 * Math.sin(.8 * a) * drift, y = 254 + 4 * Math.cos(.9 * a) * drift;
  faded(c, .13 * appear * drift, () => {
    antibody(c, 55 - 13 * Math.cos(a * .6), 88, 178, { angle: -.68, t, tip: "step" });
    antibody(c, 910, 438 + 12 * Math.sin(a * .6), 253, { angle: .87, t, tip: "point" });
  });
  faded(c, arrive * (1 - .75 * appear) * (1 - ease(t, p.arms, 1.66)), () => {
    c.translate(x, y);
    initial(c);
  });

  const up = through(t, [p.chains, 0], [p.rise, .38], [p.fork, .94], [p.fork + .42, 1]);
  const branch = through(t, [p.fork, 0], [p.arms, .26], [p.outside - .36, 1]);
  const seat = ease(t, Math.max(p.outside + .41, p.light - .5), .86);
  const split = detail * (1 - ease(t, p.pair, 1.21)), active = ease(t, p.outside, .8) * (1 - split);
  const angle = (side: number) => .815 + .026 * Math.sin(a * 1.14 + side);
  const u = 32 + 234 * Math.sin(angle(1)), v = -10 - 234 * Math.cos(angle(1));

  // Keep the right arm's face in view while turning it upright. Its own
  // small hinge movements cancel out under the camera at full magnification.
  c.save();
  const together = ease(t, p.pocket, .86), tip = close * (1 - detail);
  const zoom = 1 + 2.95 * close - 1.87 * detail;
  const centre = lerp(468 + 6 * Math.sin(a), 208, detail);
  const height = lerp(147 + 94 * together + 4 * Math.cos(a), 207, detail);
  c.translate(lerp(x + u, centre, close), lerp(y + v, height, close));
  c.scale(zoom, zoom);
  c.rotate(close * (.08 + .29 * detail - angle(1)));
  c.translate(-u, -v);
  c.lineJoin = c.lineCap = "round";
  faded(c, ease(up, .81, .19), () => {
    line(c, "M-32-13H32M-32-4H32", C.inkSoft, 3.4);
  });
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    trunk(c, up);
    c.translate(32, -10);
    c.rotate(angle(side));
    c.translate(0, -234);
    const trace = tip * (1 - ease(t, p.grab + .2, .45));
    inner(c, branch);
    faded(c, trace, () => lip(c, left, ease(t, p.heavyHalf, .8)));
    faded(c, active, () => {
      c.translate(61 * (1 - seat) + 17 * split + 10 * tip * (1 - together), -8 * (1 - seat));
      faded(c, seat * (1 - split), () => line(c, "M-16 179L19 174", C.inkSoft, 2.8));
      outer(c);
      faded(c, trace, () => lip(c, "M0 38" + right, ease(t, p.lightHalf, .8)));
    });
    if (side === 1) faded(c, 1 - ease(detail, .01, .34), () => catchMolecule(c, ease(t, p.grab, .66)));
    c.restore();
  }
  c.restore();

  const heavyName = tr("长链", "Long chain"), lightName = tr("短链", "Short chain");
  const label = { size: 23, weight: 660, halo: false };
  const wide = 1 - ease(close, 0, .25);
  faded(c, ease(t, p.rise, .6) * wide, () => {
    line(c, `M333 374H390L${x - 46} ${y + 121}`, edge(long), 1.6);
    say(c, heavyName, 324, 374, { ...label, color: edge(long), align: "right" });
  });
  faded(c, ease(t, p.light, .4) * wide, () => {
    const theta = angle(1);
    const endX = x + 32 + 52 * Math.cos(theta) + 115 * Math.sin(theta);
    const endY = y - 10 + 52 * Math.sin(theta) - 115 * Math.cos(theta);
    line(c, `M740 250H690L${endX} ${endY}`, edge(short), 1.6);
    say(c, lightName, 751, 250, { ...label, color: edge(short), align: "left" });
  });
  const tips = ease(close, .7, .3) * (1 - ease(detail, 0, .18));
  say(c, heavyName, 116, 333, { ...label, color: edge(long), alpha: tips * ease(t, p.heavyHalf) });
  say(c, lightName, 841, 333, { ...label, color: edge(short), alpha: tips * ease(t, p.lightHalf) });
}

// A section through the familiar antibody in cells.ts. In this view the
// binding face is hollow and its two halves have to move independently.
const long = mix(C.machine, C.ink, .26);
const short = mix(C.membrane, C.ok, .56);

// Coordinates of an arm run from its binding face down towards the hinge.
// The very same curves cut the two sides of the pocket and the antigen.
const left = "M-34 2C-28 4-29 19-21 21C-9 24-15 38 0 38";
const right = "C15 38 15 28 20 23C31 17 23 5 34 2";
const heavy = left + "C4 52-4 63-2 76Q0 91-7 98C-1 108-5 131-2 149Q1 166-4 187C-5 200-9 216-19 222Q-30 227-39 213" +
    "C-50 209-49 196-52 186Q-59 151-54 127C-54 111-47 105-45 99Q-56 96-58 80C-66 66-64 45-61 32C-63 15-55-8-34 2Z";
const light = "M0 38" + right + "C45-7 60 5 59 20C66 34 64 58 60 67Q62 89 49 99C57 113 60 125 58 141Q63 158 56 175" +
    "C52 192 41 198 33 195C18 200 8 189 7 176Q3 160 7 142C3 120 8 108 11 100Q2 92 3 78C5 61-2 57 0 38Z";
const lock = left + right + "C35-11 28-19 22-20C26-33 15-49 1-46C-18-53-27-36-24-26Q-43-18-34 2Z";
const stem = "M21-37Q27-46 40-39C49-33 40-18 49-5Q61 10 53 39C63 58 55 87 48 99C58 118 60 154 54 164C54 189 49 211 32 213" +
    "Q15 218 7 199C-1 183 7 162 3 150Q0 120 11 101C4 91 1 68 6 53Q-1 39 6 15C8-2 32-15 21-37Z";

function fold(c: Pen, colour: string, outline: string, cuts: string, seed: number) {
  // A little more pigment as the folds turn away from the light. The
  // fine lines bend with them, disappearing towards the open side.
  const shape = new Path2D(outline);
  const sign = outline === heavy ? -1 : 1, gold = outline === lock;
  c.drawImage(cached("fold-" + seed, () => plate(296, gold ? 198 : 582, p => {
    p.scale(2, 2);
    p.translate(74, gold ? 54 : 56);
    fill(p, shape, mix(colour, C.paper, colour === long ? .12 : .48));
    p.clip(shape);
    for (let i = 0; i < (gold ? 1 : 2); i++) {
      const x = gold ? 0 : sign * 32, y = gold ? -48 : i * 102;
      bloom(p, x + 13, y + 63, 36, 51, colour, .65, seed + i);
      bloom(p, x + 22, y + 74, 22, 37, edge(colour), .37, seed + i + 10);
      bloom(p, x - 18, y + 23, 27, 35, C.paper, .48, seed + i + 31);
      bloom(p, x - 4, y + 43, 15, 36, C.card, .18, seed + i + 18);
    }
    line(p, shape, wash(edge(colour), .33), 6);
    line(p, cuts, wash(C.paper, .39), 2);
    line(p, cuts, wash(edge(colour), .75), .92);
    grain(p, shape, .56);
  })), -74, gold ? -54 : -56, 148, gold ? 99 : 291);
  line(c, shape, edge(colour), nib(c, 1.94));
}

// Let the wet end of the stroke run a little ahead in the middle.
function reveal(c: Pen, x: number, y: number) {
  c.save();
  c.beginPath();
  c.moveTo(x - 38, 240);
  c.lineTo(x - 38, y + 34);
  c.bezierCurveTo(x - 38, y - 11, x + 38, y - 11, x + 38, y + 34);
  c.lineTo(x + 38, 240);
  c.clip();
}

function trunk(c: Pen, rise: number) {
  reveal(c, 30, 217 - rise * 275);
  fold(c, long, stem, "M12 102Q29 115 47 100M24 99Q38 103 44 97M30 95Q42 96 48 85M15 18Q17 7 26 1M14 41Q13 30 16 24" +
    "M43 49Q52 67 42 81M40 58Q44 72 38 79M17 187Q22 204 36 201M26 190Q40 199 47 178M33 188Q47 185 46 161M37 180Q42 170 41 153" +
    "M14 146Q10 126 19 116", 11);
  c.restore();
}

function inner(c: Pen, rise: number) {
  reveal(c, -30, 231 - rise * 266);
  fold(c, long, heavy, "M-45 99Q-24 112-8 98M-52 81Q-42 97-27 95M-39 93Q-17 102-11 87M-48 72Q-42 87-29 89M-15 77Q-23 63-19 51" +
    "M-21 73Q-27 58-24 47M-28 61Q-30 49-27 43M-51 36Q-52 14-43 11M-46 32Q-47 21-42 17M-50 133Q-50 114-42 111" +
    "M-40 192Q-35 213-20 210M-33 196Q-15 212-12 182M-24 195Q-12 190-16 166", 82);
  c.restore();
}

function outer(c: Pen) {
  fold(c, short, light, "M11 100Q25 110 49 99M14 82Q22 104 46 90M31 91Q49 89 52 74M39 82Q49 78 49 66M14 44Q23 42 28 32" +
    "M15 49Q26 48 31 35M16 55Q28 53 30 46M39 11Q49 10 50 23M45 8Q56 11 55 28M14 142Q9 120 16 113M17 152L16 134" +
    "M18 178Q29 194 45 182M32 181Q49 180 51 157M38 173Q47 169 46 150", 37);
}

function lip(c: Pen, d: string, trace: number) {
  drawn(c, d, 57, trace, C.ink, nib(c, 8.5));
  drawn(c, d, 57, trace, C.energy, nib(c, 5.6));
}

function catchMolecule(c: Pen, grab: number) {
  faded(c, ease(grab, 0, .51), () => {
    c.translate(8 * (1 - grab), -94 * (1 - grab));
    c.rotate((1 - grab) * .38);
    fold(c, C.energy, lock, "M-16-29Q-19-39-3-39M-27-7Q-27-14-19-17M12-14Q23-10 21 2M8-8Q18-6 16 8M0 27Q6 28 10 16M-5 22Q4 24 6 15", 61);
  });
}

// The three libraries and schematic lengths of the course's V(D)J figure.
const piles = [
  { n: 40, columns: 5, x: 412, bases: 9, colour: C.membrane },
  { n: 23, columns: 4, x: 641, bases: 6, colour: C.ok },
  { n: 6, columns: 2, x: 838, bases: 6, colour: C.energy },
];
const total = piles.reduce((n, part) => n * part.n, 1);

function piece(c: Pen, i: number, x: number, y: number, w: number, h: number) {
  const { colour, bases } = piles[i];
  const tile = cached("piece-" + i, () => plate(270, 74, q => {
    const shape = new Path2D();
    shape.roundRect(2, 2, 266, 70, 9);
    fill(q, shape, mix(colour, C.paper, .35));
    q.clip(shape);
    bloom(q, 61, 33, 128, 51, colour, .52, 91 + i);
    bloom(q, 231, 69, 103, 52, edge(colour), .44, 56 + i);
    grain(q, shape, .89);
    line(q, "M4 14H266M4 60H266", wash(C.paper, .64), 2);
    for (let j = 1; j < bases; j++) {
      const a = 270 * j / bases;
      line(q, `M${a} 4V${j % 3 ? 19 : 27}M${a} 70V${j % 3 ? 53 : 45}`, edge(colour), 2.4);
    }
  }));
  c.drawImage(tile, x - w / 2, y - h / 2, w, h);
  const border = new Path2D();
  border.roundRect(x - w / 2, y - h / 2, w, h, h * .1);
  line(c, border, edge(colour), 1 + h / 54);
}

function choices(c: Pen, t: number, p: Plan, detail: number, add: number) {
  const count = ease(t, p.pick + .51, .4), pair = ease(t, p.pair, .67);
  const open = ease(t, p.add + .45, .9);
  const many = ease(t, p.more + .43, .82);
  const pitch = lerp(24, 28, add), centre = lerp(617, 480, add);
  const row = lerp(395, 257, add);
  const seam = open * 138;
  const first = centre - 10.5 * pitch - seam;
  const pos = [first + 4.5 * pitch, first + 12 * pitch + seam, first + 18 * pitch + 2 * seam];

  faded(c, ease(detail, .8, .2) * (1 - pair), () => {
    const color = edge(long);
    say(c, tr("长链的尖端", "Tip of the long chain"), 168, 82, { size: 23, weight: 650, color });
    line(c, "M161 109V151L143 204", color, 1.6);
    dot(c, 143, 204, 4, color);
  });
  const libraries = ease(t, Math.min(p.counts[0], p.piles), .74);
  dnaThread(c, `M${324 - ease(add, .21, .69) * 380} ${row}h1030`, 16, { t, alpha: libraries });
  const remaining = 1 - ease(t, p.pick + .41, .45);
  const select = ease(t, p.pick, .4);
  for (const [i, part] of piles.entries()) {
    const { n, x, columns, bases, colour } = part;
    const show = ease(t, p.counts[i], .52);
    const ready = lerp(.27 * ease(t, p.piles, .5), 1, show);
    if (!ready) continue;
    const choose = ease(t, p.pick + .14 + i * .08, .79);
    const selected = n - [4, 2, 1][i];
    faded(c, show * (1 - ease(pair, 0, .51)), () => {
      say(c, String(n), x, 81, { size: 58, weight: 730, color: edge(colour), halo: false });
      if (i) say(c, "×", (x + piles[i - 1].x) / 2, 81, { size: 40, weight: 520, halo: false });
    });
    for (let j = 0; j < n; j++) {
      const take = selected === j, k = take ? choose : 0;
      const fromX = x + (j % columns - (columns - 1) / 2) * 37;
      const fromY = 288 - (Math.floor((n - 1) / columns) - Math.floor(j / columns)) * 22;
      faded(c, ready * (take ? 1 : (1 - .64 * select) * remaining), () => {
        piece(c, i, lerp(fromX, pos[i], k), lerp(fromY + 14 * (1 - ready), row, k),
          lerp(30, pitch * bases - 3, k), lerp(15, 58 + 12 * add, k));
      });
    }
  }

  faded(c, count * (1 - ease(t, p.more, .48)), () => {
    const combine = ease(pair, .56, .44) * (1 - add);
    say(c, "=", 460, 202, { size: 42, weight: 560, alpha: 1 - ease(pair, 0, .33) });
    say(c, total.toLocaleString("en-US"), centre - 161 * pair, 202 - 68 * pair,
      { size: 62 - 17 * pair, weight: 730, halo: false, alpha: 1 - add });
    faded(c, combine, () => {
      say(c, tr("长链", "Long chain"), 456, 65, { size: 24, weight: 650, color: edge(long) });
      say(c, "×", 584, 131, { size: 49, weight: 580 });
      say(c, tr("短链", "Short chain"), 752, 65, { size: 24, weight: 650, color: edge(short) });
      // Light chains use V and J, without the heavy chain's green D.
      for (const i of [0, 2]) {
        for (let j = 0; j < (i ? 5 : 40); j++) {
          piece(c, i, i ? 850 : 645 + 23 * (j % 8), 105 + 15 * Math.floor(j / (i ? 1 : 8)), i ? 38 : 19, 11);
        }
      }
    });
    say(c, tr("上百万种", "Over a million"), centre, 265 - 182 * add,
      { size: 55, weight: 730, alpha: ease(t, p.million, .38) });
  });

  if (!open) return;
  const strings = [["A", "GT"], ["GG", "ACG"], ["CTG", "AGG"], ["TA", "C"], ["AAG", "GC"]];
  for (let j = -2; j <= 2; j++) {
    const more = j ? ease(many, Math.abs(j) === 1 ? 0 : .39, .6) : 1;
    const y = row + 98 * j;
    faded(c, more * (1 - .27 * Math.abs(j)), () => {
      if (j) {
        dnaThread(c, `M-30 ${y}H${first}M${W - first} ${y}H990`, 16, { t });
        piles.forEach(({ bases }, i) => piece(c, i, pos[i], y, pitch * bases - 3, 70));
      }
      for (const [gap, seq] of strings[j + 2].entries()) {
        const a = first + (gap ? 15 : 9) * pitch + gap * seam;
        for (const [k, base] of [...seq].entries()) {
          const fall = ease(t, p.add + 1.11 + (k + 3 * gap) * .076, .53);
          const x = a + seam / 2 + (k - (seq.length - 1) / 2) * 46;
          letter(c, x, y - (1 - fall) * 76, 46, { base, t, drift: 1 - fall, alpha: clamp(fall * 1.7) });
        }
      }
    });
  }
}
