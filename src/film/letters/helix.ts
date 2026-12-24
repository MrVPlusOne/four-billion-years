// From the lettering along a vein, through a fibre pattern and the last
// lines of a paper, to the same fourteen rungs that open the next shot.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, tenfold, through, wash } from "../kit";
import { dna, dnaThread } from "../molecules";
import { leaf } from "./language-title";
import { black, light, shine } from "./tobacco-plant";
import { paint as zipper } from "./zipper";

function times(m: Moments) {
  const h = (zh: string, en: string) => m("helix", zh, en);
  return {
    title: m("title"), start: m("helix"), dna: h("写在 DNA", "On DNA"), thin: h("一根细得", "a thread"),
    year: h("一九五三年", "In nineteen fifty-three"), names: h("沃森和克里克弄清", "James Watson"),
    shape: h("弄清了", "worked out"), two: h("两条长链", "Two long strands"), turn: h("互相缠着", "winding around"),
    rungs: h("像一架", "like a twisted ladder"), clue: h("最要紧的线索", "The most important clue"),
    authors: h("富兰克林", "Rosalind Franklin"), xray: h("用 X 光", "X-ray pictures"),
    paper: h("论文的结尾", "And near the end"), wrote: h("沃森和克里克轻描", "Watson and Crick"),
    line: h("补了一句", "one quiet sentence"), pairs: h("字母这样配对", "The way the letters pair"),
    copy: h("它可以怎么抄", "how they could be copied"), how: h("先看它们", "So how do they"),
    next: m("zipper"), twist: m("zipper", "拧起来的拉链", "twisted zipper"),
  };
}
type Times = ReturnType<typeof times>;

const soot = mix(C.ink, black, .8);
const teal = mix(C.ok, C.membrane, .61);
const ochre = mix(C.energy, C.ink, .35);

// A fibre diagram, with horizontal layer lines spaced by the inverse pitch.
// Leave the fourth orders out. The close stack of bases gives the two
// meridional arcs, about ten layer spacings from the centre.
const emulsion = () => cached("emulsion", () => plate(394, 394, p => {
  p.translate(197, 197);
  const border = new Path2D("M-194-194H194V194H-194Z");
  fill(p, border, mix(C.paper, C.machine, .18));
  p.save();
  p.clip(border);
  const rng = brushRandom(124);
  const fog = (x: number, y: number, rx: number, ry: number, a: number) => {
    p.save();
    p.translate(x, y);
    p.scale(1, ry / rx);
    shine(p, 0, 0, rx, soot, a);
    p.restore();
  };
  bloom(p, -126, 69, 231, 212, C.dead, .28, 35);
  bloom(p, 87, -119, 192, 182, C.machine, .13, 11);
  fog(0, 0, 325, 222, .36);
  fog(0, 0, 115, 109, .47);
  const step = 16;
  for (const side of [-1, 1]) {
    fog(59 * side, 0, 127, 22, .38);
    fog(33 * side, 0, 14, 9, .62);
    fog(84 * side, 0, 21, 7, .43);
    for (const s of [-1, 1]) {
      fog(121 * side, s * 68, 132, 69, .14);
      p.save();
      p.rotate(side * s * .675);
      fog(side * 74, 0, 114, 24, .63);
      p.restore();
      for (const [i, x, strength] of [[1, 21, .91], [2, 40, .99], [3, 59, 1], [5, 96, .92], [6, 113, .43], [7, 134, .2]]) {
        const y = s * i * step;
        fog(side * (x + 15), y, 56, 8, strength * .41);
        fog(side * x, y, 21 + i * 2.2, 14, strength * .96);
        fog(side * x, y, 13 + i * 2.3, 8, strength);
        fog(side * (x + 38), y, 21, 7, strength * .33);
        fog(side * (x + 78), y, 25, 7, strength * .22);
      }
      // The innermost meridional streak broadens to a sickle at either end.
      for (let i = 0; i < 17; i++) {
        const x = i * 3;
        fog(side * x, s * (step * 10 - x * x / 330), 19, 9, .45 * (1 - i / 17));
      }
      fog(0, s * step * 10, 64, 23, .42);
    }
  }
  fog(0, 0, 18, 19, 1);
  dot(p, 0, 0, 8, mix(C.paper, C.machine, .46));
  for (let i = 0; i < 18000; i++) {
    const ink = i % 2 ? C.paper : soot;
    dot(p, (rng() - .5) * 392, (rng() - .5) * 392, .2 + rng() * .69, wash(ink, .14));
  }
  grain(p, border, .37);
  p.restore();
  line(p, border, mix(soot, C.paper, .34), 1.8);
}));

// A bound page, the ink massed in columns. Only the authors and year
// are typeset. One line near the foot is left for the moving wash.
const paper = () => cached("paper", () => plate(470, 512, p => {
  const body = new Path2D("M8 21Q32 11 61 20Q201 9 461 22L465 499Q255 487 60 500Q27 492 4 500Z");
  fill(p, body, mix(C.dead, C.paper, .65));
  line(p, body, mix(C.dead, C.ink, .4), 1.2);
  const page = new Path2D("M7 12Q33 4 59 13Q245 0 458 15L461 490Q233 478 59 492Q31 485 6 492Z");
  fill(p, page, C.paper);
  p.save();
  p.clip(page);
  bloom(p, 364, 470, 271, 89, C.energy, .08, 46);
  bloom(p, 200, 128, 193, 162, C.card, .54, 77);
  for (const [w, alpha] of [[49, .08],[28, .12],[12, .13],[4, .19]]) line(p, "M59 12Q52 258 59 492", wash(C.ink, alpha), w);
  line(p, "M83 41H435M83 46H435M83 96H435", C.inkSoft, 1.2);
  const random = brushRandom(9275);
  for (const left of [-164, 87, 269]) {
    for (let i = 0; i < 30; i++) {
      const y = 116 + i * 11;
      if (left === 269 && i >= 22) continue;
      const end = left + ([6, 16, 24, 29].includes(i) ? 73 + 51 * random() : 161);
      for (let x = left + ([7, 17, 25].includes(i) ? 12 : 0); x < end;) {
        const span = Math.min(end - x, 6 + 22 * random());
        line(p, `M${x} ${y}h${span}`, wash(C.ink, .37 + .32 * random()), 3.3);
        x += span + 4 + 3 * random();
      }
    }
  }
  // The sentence, the signatures below it, and the rule before the notes.
  line(p, "M270 374h34m6 0h18m7 0h37m7 0h11m7 0h30", C.ink, 4.3);
  line(p, "M348 405h24m6 0h42M356 417h26m7 0h31", C.inkSoft, 3.7);
  line(p, "M270 439h158M270 447h72m6 0h32m5 0h22", wash(C.ink, .59), 1.6);
  grain(p, page, .33);
  p.restore();
  line(p, page, mix(C.dead, C.ink, .4), 1.4);
}));

// Follow one hairline through the loose skein. The curl straightens as we
// get close enough to see that what looked like a single line is two.
function thread(c: Pen, t: number, w: Times, magnify: number) {
  const u = ease(t, w.dna + .21, w.year - w.dna - .21);
  const x = lerp(472, 626, u), y = 270;
  const curl = 1 - .56 * u - .44 * magnify;
  const sweep = new Path2D("M-695 108C-360 288-177-378-353-289C-473-222-270-15-86-5S310 92 391-94S171-256 218-66S528 278 732 127");
  const shape = new Path2D();
  shape.addPath(sweep, new DOMMatrix().scale(1 + 1.3 * u, Math.max(.0001, curl)));
  c.save();
  c.translate(x, y);
  c.rotate(-.29 - 1.28 * u);
  const width = 5 - 1.6 * ease(t, w.thin, .56) + 24 * magnify;
  dnaThread(c, shape, width, { t, ink: mix(light, teal, ease(t, w.year - .69, .82)) });
  c.restore();
  faded(c, during(t, w.dna + .29, w.year, .6), () => {
    shine(c, 260, 246, 156, black, .93);
    say(c, "DNA", 260, 246, { color: C.paper, halo: false, size: 58, weight: 700 });
  });
}

function background(c: Pen, t: number, w: Times) {
  const dive = ease(t, w.start, w.dna - w.start + .44);
  const inCell = ease(t, w.dna - .34, 1.16);
  const day = ease(t, w.year - .55, 1.28);
  if (inCell < 1) camera(c, 480, lerp(270, 163, dive), tenfold(1, 2.26, dive), () => leaf(c, t - w.title));
  if (day < 1) faded(c, inCell, () => c.drawImage(ground("night"), 0, 0, W, H));
  faded(c, day, () => c.drawImage(ground("water"), 0, 0, W, H));
  const seen = inCell * (1 - ease(t, w.copy, 1.54)) * (1 - .81 * ease(t, w.turn, 2.6));
  faded(c, seen, () => {
    // Soft neighbouring lengths, far enough away that their twist is lost.
    const far = cached("tangle", () => plate(1080, 620, p => {
      p.translate(60, 40);
      bloom(p, 48, 120, 309, 235, C.membrane, .29, 26);
      bloom(p, 807, 467, 247, 282, C.ok, .19, 163);
      const paths = [
        "M-61 258C233-16 457 67 265 76S38-49 84-87",
        "M18 620C354 366-261 252-68 464S397 387 411 648",
        "M965-64C827 79 892 298 1057 158S810-32 787-193",
        "M1091 456C865 651 765 350 887 330S1118 576 832 617",
      ];
      for (const d of paths) {
        line(p, d, wash(C.membrane, .12), 22);
        dnaThread(p, d, 8, { ink: teal, alpha: .31 });
      }
    }));
    c.drawImage(far, -55 + 16 * Math.sin(.21 * t), -46 + 20 * Math.sin(.18 * t), 1080, 620);
    shine(c, 484, 261, 470, C.water, day * .53);
  });
  const magnify = ease(t, w.year - .3, w.two - w.year);
  faded(c, inCell * (1 - ease(t, w.shape, .72)), () => thread(c, t, w, magnify));
}

// Before the bases are close enough to read, show just the paired bars.
// Use the shared helix's own phase, step, and gentle sway for every rung.
const seq = "TGCACTAGCTCGTA";
function ladder(c: Pen, t: number, w: Times) {
  if (t <= w.shape) return;
  const face = ease(t, w.copy, w.next - w.copy - .38);
  const detail = ease(t, w.how, w.next - w.how - .38);
  const show = ease(t, w.shape, w.two - w.shape + .36);
  const centre = through(t, [w.two - .74, 0], [w.turn + .67, 1], [w.clue, 1], [w.clue + 1.61, 0]);
  const move = ease(t, w.clue - .1, 1.68);
  const angle = lerp(-Math.PI / 2 + .13 * centre, -.1, face);
  const x = lerp(626 - 121 * centre + 66 * move, 480, face);
  const y = lerp(270, 262 + 3 * Math.sin(t * 1.5), face);
  // Enlarge before tipping the ends past the frame's two far corners.
  const pitch = lerp(43 + 12 * centre + 6 * move, 94, 1 - (1 - face) ** 4);
  const width = lerp(.05, 1.58, show) * (1 - face) + face;
  const turn = .68 * (t - w.twist);
  const rungs = ease(t, w.rungs, .82) * (1 - detail);
  // The wash on the last sentence travels to the seam of a single pair.
  // Pick a rung that will be face-on halfway through that sentence,
  // even when the voice changes the interval between it and the zipper.
  const phase = (i: number, turn: number) => Math.PI * 2 * (i - 6.5) / 10.5 + turn * .78;
  const mid = .68 * ((w.pairs + w.copy + 1) / 2 - w.twist);
  const pair = [4, 5, 6, 7, 8].reduce((a, b) =>
    Math.abs(Math.cos(phase(a, mid))) > Math.abs(Math.cos(phase(b, mid))) ? a : b);
  const pass = ease(t, w.pairs, .96);
  const lit = during(t, w.pairs, w.copy + 1.04, .63);
  if (lit && pass < 1) {
    const u = clamp(pass / .91), at = y - pitch * (pair - 6.5);
    shine(c, lerp(435, x, u), lerp(384, at, u), 86, C.energy, .97 * lit * (1 - ease(pass, .72, .28)));
  }
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(1, width);
  if (rungs) faded(c, rungs, () => {
    const bar = cached("rungs", () => plate(72, 232, p => {
      const shape = new Path2D("M21 1H49L52 116L49 231H20L18 116Z");
      fill(p, shape, mix(C.paper, teal, .31));
      p.save();
      p.clip(shape);
      fill(p, "M12 116H59V235H12Z", mix(C.paper, C.energy, .51));
      bloom(p, 47, 57, 25, 97, C.membrane, .36, 76);
      bloom(p, 31, 230, 36, 80, ochre, .51, 42);
      grain(p, shape, .64);
      line(p, "M13 116H54", C.ink, 3);
      p.restore();
      line(p, shape, C.inkSoft, 2.7);
    }));
    // At a crossing, cut both ends of each painted bar to the curved rails.
    const sway = (i: number) => .045 * Math.sin((i + .5) * .65 - turn * 1.4);
    const span = (i: number) => 1.86 * Math.cos(phase(i, turn));
    const edge = new Path2D();
    for (const side of [-1, 1]) {
      for (let j = 0; j <= 8 * seq.length; j++) {
        const i = (side < 0 ? j / 8 : seq.length - j / 8) - .5;
        edge.lineTo((i - 6.5) * pitch, (sway(i) + side * span(i)) * pitch);
      }
    }
    c.clip(edge);
    for (let i = 0; i < seq.length; i++) {
      const a = i + .5 - seq.length / 2;
      c.save();
      c.translate(a * pitch, sway(i) * pitch);
      c.scale(pitch / 72, Math.sign(span(i)) * 1.86 * pitch / 116);
      c.drawImage(bar, -36, -116, 72, 232);
      if (i === pair && lit) {
        line(c, "M-1-110V110", wash(C.energy, .81 * lit * ease(pass, .56, .4)), 26);
        line(c, "M-15 0H13", C.ink, 3);
      }
      c.restore();
    }
  });
  dna(c, [[-7 * pitch, 0], [7 * pitch, 0]], {
    seq, twist: 1, t: turn, alpha: ease(t, w.shape, .56),
    strands: [mix(teal, C.inkSoft, detail), mix(ochre, C.inkSoft, detail)],
    mark: () => ({ missing: 1 - detail }),
  });
  c.restore();
}

function evidence(c: Pen, t: number, w: Times) {
  const watson = tr("沃森 · 克里克", "Watson · Crick");
  const year = tr("1953 年", "1953");
  const clear = 1 - ease(t, w.two - .28, .78);
  say(c, year, 260, 229, { size: 61, serif: true, weight: 650, halo: false, alpha: ease(t, w.year + .12, .67) * clear });
  say(c, watson, 260, 300, { size: 32, weight: 600, halo: false, alpha: ease(t, w.names, .55) * clear });
  const pattern = during(t, Math.min(w.authors, w.xray), w.paper + .65, .73);
  faded(c, pattern, () => {
    c.drawImage(emulsion(), 66, 23, 394, 394);
    say(c, tr("富兰克林 · 戈斯林", "Franklin · Gosling"), 263, 451, {
      size: 30, weight: 650, halo: false, alpha: ease(t, w.authors, .49),
    });
  });

  const page = ease(t, w.paper + .34, .86);
  const leave = ease(t, w.copy, 1.41);
  faded(c, page * (1 - leave), () => {
    c.translate(2 - 23 * leave, 10);
    c.drawImage(paper(), 0, 0, 470, 512);
    say(c, watson, 89, 69, { align: "left", size: 27, weight: 650, halo: false, alpha: ease(t, w.wrote, .46) });
    say(c, year, 431, 69, { align: "right", size: 24, weight: 600, serif: true, halo: false });
    const k = ease(t, w.line, 1.25);
    if (k) {
      c.globalCompositeOperation = "multiply";
      line(c, `M264 374h${169 * k}`, wash(C.energy, .68), 18);
      shine(c, 264 + 169 * k, 374, 55, C.energy, .49 * (1 - k));
    }
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = times(m);
  if (t >= w.next - .38) return zipper(c, t, m);
  background(c, t, w);
  evidence(c, t, w);
  ladder(c, t, w);
}
