import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

const gold = mix(C.energy, C.proton, .25), graphite = mix(C.ink, C.machine, .21);
const { sin, PI } = Math;

// The left edge of each piece and the right edge of its neighbour are
// literally the same fibres. Leave the last corner turned up throughout.
const seams = [0, 324, 486, 567, 648].map((x, i) => {
  const rand = brushRandom(519 * (1 + i));
  return Array.from({ length: 173 }, (_, j) => {
    const s = i === 0 || i === 4 ? .4 : 3;
    return [x + s * (sin(j * .2 + i) + .48 * sin(j * .47) + 1.73 * (rand() - .5)), j * 2];
  });
});

const sheet = () => cached("sun paper", () => plate(648, 344, c => {
  const all = new Path2D("M0 0H612L648 36V344H0Z");
  const rand = brushRandom(873);
  c.clip(all);
  fill(c, all, mix(C.energy, C.paper, .52));
  bloom(c, 103, 58, 247, 173, C.card, .82, 11);
  bloom(c, 532, 304, 210, 156, gold, .66, 12);
  c.save();
  c.translate(324, 172);
  for (let i = 0; i < 192; i++) {
    c.rotate(PI / 96);
    const x = 87 + 12 * rand();
    line(c, `M${x} 0H${i % 4 ? 147 + rand() * 222 : 390}`, wash(gold, .38), i % 4 ? .75 : 1.6);
  }
  const sun = oval(0, 0, 76);
  fill(c, sun, mix(C.energy, C.paper, .2));
  line(c, oval(0, 0, 82), gold, 1.3);
  c.clip(sun);
  bloom(c, -32, -52, 96, 96, C.paper, .91, 6);
  bloom(c, 63, 67, 89, 47, C.proton, .45, 24);
  c.restore();
  for (let i = 0; i < 1500; i++) {
    line(c, `M${648 * rand()} ${344 * rand()}l${rand() * 7} -1`, wash(C.inkSoft, .12), .56);
  }
  grain(c, all, .27);
  fill(c, "M612 0Q620 14 612 39Q633 32 648 36Z", C.paper);
  line(c, "M612 0Q620 14 612 39Q633 32 648 36", C.inkSoft, 1.35);
}));

function piece(c: Pen, from: number, to: number, spent = 0) {
  const edge = new Path2D();
  for (const [x, y] of seams[from]) edge.lineTo(x, y);
  for (const [x, y] of seams[to].slice().reverse()) edge.lineTo(x, y);
  edge.closePath();
  c.save();
  c.clip(edge);
  c.globalAlpha *= 1 - .37 * spent;
  c.drawImage(sheet(), 0, 0, 648, 344);
  fill(c, edge, wash(C.water, .54 * spent));
  c.clip(new Path2D("M0 0H612L648 36V344H0Z"));
  line(c, edge, C.paper, 4.5);
  c.restore();
}

export function tear(c: Pen, t: number, starts: number[]) {
  const cuts = starts.map((a, i) => clamp((t - a) / Math.min(1.02, (starts[i + 1] ?? a + 2) - a)));
  const gaps = cuts.map(k => 39 * ease(k, .61, .39));
  const offset = gaps.reduce((s, n) => s + n) / 2;
  c.save();
  c.translate(480, 249 + 1.5 * sin(t));
  c.rotate(-.026);
  c.translate(-324 - offset, -172);
  let i = 0;
  for (; i < cuts.length && cuts[i] >= .61; i++) {
    const drop = gaps[i] / 39;
    c.save();
    c.translate(0, drop * (i % 2 ? -17 : 19));
    c.rotate(drop * (i % 2 ? .029 : -.032));
    piece(c, i, i + 1, drop);
    c.restore();
    c.translate(gaps[i], 0);
    const bend = .093 * (1 - drop);
    c.transform(1, 0, -bend, 1, bend * 344, 0);
  }
  const k = cuts[i] ?? 0;
  if (k > 0) {
    // The crack travels down the sheet. Both sides stay joined below
    // its tip, and the upper corner flexes out as the fibres give way.
    const tip = 344 * ease(k, 0, .61);
    c.save();
    c.clip(new Path2D(`M-2 0H710V${tip}H-2Z`));
    piece(c, i, i + 1);
    const bend = .093;
    c.transform(1, 0, -bend, 1, bend * tip, 0);
    piece(c, i + 1, 4);
    c.restore();
    c.clip(new Path2D(`M-1 ${tip - 1}H649V345H-1Z`));
  }
  piece(c, i, 4);
  c.restore();
}

const pencil = () => cached("cedar", () => plate(720, 68, c => {
  c.translate(1, 34);
  const wood = new Path2D("M0 0L108 -29H720V29H108Z");
  fill(c, wood, mix(C.energy, C.paper, .59));
  c.clip(wood);
  bloom(c, 77, 18, 68, 21, C.proton, .49, 32);
  fill(c, "M0 0L115 10V29Z", wash(C.ink, .27));
  for (let i = 0; i < 24; i++) line(c, `M${32 + 12 * sin(i)} ${i * .71 - 8}L118 ${2.5 * i - 29}`, wash(C.ink, .24), .74);
  fill(c, "M0 0L25 -8Q20 0 26 8Z", graphite);
  const barrel = "M105 -30H720V30H106Q78 24 92 11Q69 0 95 -12Q87 -24 105 -30Z";
  fill(c, barrel, gold);
  fill(c, "M95 -12Q87 -24 105 -30H720V-12Z", wash(C.paper, .57));
  fill(c, "M92 11H719V30H106Q78 24 92 11Z", wash(C.ink, .48));
  line(c, "M95 -12H720M92 11H720", wash(C.paper, .75), 1.8);
  line(c, barrel, C.inkSoft, 1);
  grain(c, wood, .28);
  line(c, wood, C.ink, 3);
}));

// These strokes are part of the illustration. Each one follows the
// pencil point, including the turns and lifts between strokes.
const chinese = [
  "M49 4Q63 10 75 20",
  "M33 38L72 33L71 122Q71 130 50 115",
  "M6 62L43 56Q34 89 2 110",
  "M122 32Q102 53 83 62",
  "M74 48Q90 88 134 105",
  "M215 17L276 14",
  "M201 46L289 40",
  "M233 46Q231 81 201 98",
  "M259 43L257 84Q258 95 282 90Q290 89 292 71",
  "M162 8L181 24",
  "M151 53L180 49L166 74L180 78L173 104",
  "M148 118Q174 97 196 108Q226 124 302 119",
];
const english = [
  "M13 75C31 58 71 15 53 8C35 1 25 90 17 124", "M4 54L66 49",
  "M103 60C100 37 70 47 63 72C53 106 89 108 102 74C106 61 100 48 94 54Q98 70 123 56",
  "M127 49L116 97Q136 41 154 51Q158 53 157 62",
  "M162 80C207 68 207 39 183 50C153 64 146 128 216 80",
  "M220 50Q222 80 230 96Q257 72 262 47Q258 65 278 63",
  "M273 81C321 65 316 37 292 50C262 65 258 125 329 77",
  "M340 49L327 95C336 65 363 32 369 61",
];

function strokes(paths: string[]) {
  const ink = paths.map(d => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    const length = path.getTotalLength();
    return { d, path, length, begin: path.getPointAtLength(0), end: path.getPointAtLength(length) };
  });
  // Travel with the point just clear of the paper between strokes.
  return ink.map((s, i) => {
    const next = ink[i + 1]?.begin ?? new DOMPoint(s.end.x + 28, s.end.y - 17);
    const lift = .66 * Math.hypot(next.x - s.end.x, next.y - s.end.y);
    return { ...s, next, lift };
  });
}

let writing: ReturnType<typeof strokes>;
export function forever(c: Pen, k: number) {
  const zh = tr("永远", "forever") === "永远";
  c.drawImage(cached("scrap", () => plate(740, 380, p => {
    const edge = new Path2D("M0 27L666 6L728 61L740 345L15 376Z");
    fill(p, edge, C.paper);
    p.clip(edge);
    bloom(p, 648, 334, 264, 185, gold, .35, 51);
    bloom(p, 65, 51, 176, 201, C.energy, .18, 82);
    grain(p, edge, .2);
    fill(p, "M666 5Q678 27 669 63Q696 53 728 61Z", mix(C.paper, C.dead, .31));
    line(p, "M666 5Q678 27 669 63Q696 53 728 61", C.inkSoft, 1.6);
    line(p, "M666 5L728 61", C.card, 2.1);
    const rand = brushRandom(342);
    for (let i = 0; i < 2400; i++) dot(p, rand() * 740, rand() * 380, .63 * rand(), wash(C.ink, .22));
  })), 110, 70, 740, 380);
  c.save();
  c.translate(zh ? 291 : 253, 177);
  c.scale(1.23, 1.23);
  writing ??= strokes(zh ? chinese : english);
  let left = k * writing.reduce((n, s) => n + s.length + s.lift, 0);
  let tip = writing[0].begin;
  const tooth = cached("graphite", () => plate(110, 110, p => {
    const rand = brushRandom(278);
    p.fillStyle = graphite;
    p.fillRect(0, 0, 110, 110);
    for (let i = 0; i < 4600; i++) {
      const x = rand() * 110, y = rand() * 110;
      line(p, `M${x} ${y}l${.4 + rand()} -.25`, wash(C.paper, .39 * rand()), .54 + rand() * .49);
    }
  }));
  const lead = c.createPattern(tooth, "repeat")!;
  lead.setTransform(new DOMMatrix().scale(110 / tooth.width));
  c.strokeStyle = lead;
  c.lineWidth = zh ? 6.4 : 5.5;
  for (const { d, path, length, end, next, lift } of writing) {
    const u = clamp(left / length);
    if (u < 1) c.setLineDash([length * u, length * 2]);
    if (u > 0) c.stroke(new Path2D(d));
    left -= length;
    if (left < 0) {
      tip = path.getPointAtLength(length * u);
      break;
    }
    const v = ease(left, 0, lift);
    tip = new DOMPoint(lerp(end.x, next.x, v), lerp(end.y, next.y, v) - 8 * sin(PI * v));
    left -= lift;
    if (left <= 0) break;
  }
  c.translate(tip.x, tip.y);
  // Pivot the barrel at the far edge of the page, so the nib can turn
  // a tight corner without the entire pencil sweeping up and down.
  c.rotate(Math.atan2(-116 - tip.y, 612 - tip.x));
  faded(c, ease(k, 0, .04), () => c.drawImage(pencil(), -1, -34, 720, 68));
  c.restore();
}
