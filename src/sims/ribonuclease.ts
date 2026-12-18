import { C, circle, css, label, mix, PEN, readout, row, segmented, wash } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { bloom, dot, grain, plate } from "./illustration";
import { tr } from "../i18n";

// Bovine RNase A, PDB 7RSA, chain A. Orthographic projection of the 124
// Cα atoms in sequence order, looking from (0, 9, -10), rolled -10°.
// The third coordinate is relative depth (100 nearest), for crossings.
const folded = [
  [138,310,91], [154,300,83], [170,280,86], [169,256,81], [195,261,78], [188,285,74], [166,274,69], [182,256,64],
  [198,275,60], [176,288,57], [164,268,52], [185,254,49], [208,268,47], [215,282,39], [242,286,39], [239,307,32],
  [237,292,24], [249,270,21], [227,259,16], [202,268,13], [206,283,4], [181,282,0], [157,270,1], [148,291,7],
  [166,286,15], [148,272,21], [128,289,19], [144,310,22], [155,298,30], [134,286,34], [122,311,35], [144,325,38],
  [149,308,46], [123,310,49], [118,284,47], [94,290,43], [84,308,50], [65,292,54], [63,273,47], [77,263,39],
  [96,246,43], [95,225,36], [121,219,36], [144,230,39], [171,227,37], [189,247,37], [216,241,38], [235,255,33],
  [255,252,39], [267,266,47], [254,266,56], [276,256,61], [276,235,54], [250,229,57], [253,232,67], [274,215,66],
  [257,195,63], [250,193,73], [274,181,75], [272,165,67], [259,141,65], [241,136,72], [218,125,68], [192,121,71],
  [176,141,67], [155,134,61], [139,135,70], [155,119,75], [168,137,81], [194,133,82], [203,159,82], [206,159,72],
  [229,162,67], [236,157,56], [255,172,52], [278,159,49], [278,174,40], [259,180,33], [250,206,33], [239,222,26],
  [213,223,28], [190,233,24], [167,219,25], [144,233,24], [120,221,23], [96,232,22], [85,231,12], [60,224,9],
  [55,251,8], [62,259,18], [42,271,22], [45,286,31], [52,305,32], [63,301,22], [79,280,25], [92,269,17],
  [113,253,17], [128,238,10], [155,242,12], [171,220,11], [198,221,12], [211,200,16], [234,193,21], [229,176,29],
  [236,169,39], [220,181,46], [209,172,55], [204,189,63], [195,187,72], [211,199,80], [206,209,89], [216,225,97],
  [239,236,100], [251,243,93], [241,221,88], [230,229,80], [213,223,72], [187,227,74], [174,212,67], [179,205,57],
  [172,179,56], [179,171,47], [196,171,39], [206,147,35],
];
// Ends of the three side chains in the same projection (NE2, NZ, ND1).
const pocket = [[12, 166, 233], [41, 135, 235], [119, 154, 200]];

export function mount(el: HTMLElement): void {
  const alt = tr("核糖核酸酶展开时，第 12、41、119 位沿链相隔很远。折起来后，它们伸出的侧链围在活性位点旁。", "Positions 12, 41 and 119 lie far apart along the unfolded ribonuclease chain. In the fold their side chains converge at the active site.");
  const f = molecularFigure(el, 358, alt);
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const loose = folded.map((_, i) => [
    Math.round(12 + 2.25 * i + 3 * Math.cos(i * 0.22) + 3 * Math.max(0, i - 118)),
    Math.round(55 + 13 * Math.sin(i * 0.17) + 5 * Math.sin(i * 0.35)),
  ]);
  const colours = [C.ok, C.membrane, C.machine, css("--accent")];
  const segment = (n: number) => Math.min(3, Math.floor((n - 1) / 30));
  const colour = (n: number) => colours[segment(n)];
  const coloursAtDepth = colours.map(hue => Array.from({ length: 21 }, (_, i) => mix(hue, C.paper, 0.6 - 0.026 * i)));
  const drawing = plate(320, 358, pen => {
    // The wash follows the measured footprint without drawing a second
    // outline that might be mistaken for another strand.
    for (let i = 0; i < folded.length; i += 6) {
      const [x, y] = folded[i];
      bloom(pen, x, y, 28, 23, colour(i + 1), 0.07, 15 + i);
    }
    backbone(pen, loose);
    backbone(pen, folded);
    const area = new Path2D();
    area.rect(0, 0, 320, 358);
    pen.globalCompositeOperation = "source-atop";
    grain(pen, area, 0.46);
  });

  // The same quadratic interpolation in x, y and depth gives the crossing
  // order. Underprint a keyline, then wash over it with the coloured ribbon.
  function backbone(pen: CanvasRenderingContext2D, points: number[][]) {
    const samples = [];
    const contour = new Path2D();
    for (let i = 0; i < points.length; i++) {
      const a = points[i - 1] ?? points[i], b = points[i], c = points[i + 1] ?? points[i];
      const steps = points === folded ? 14 : 3;
      for (let j = 0; j < steps; j++) {
        const t = j / steps;
        const at = (k: number) => b[k] + (a[k] - b[k]) * (1 - t) ** 2 / 2 + (c[k] - b[k]) * t ** 2 / 2;
        const x = at(0), y = at(1), z = points === folded ? at(2) : 77;
        const r = (7 + z * 0.063) / 2;
        contour.moveTo(x + r, y);
        contour.arc(x, y, r, 0, Math.PI * 2);
        samples.push({ x, y, z, r, i, j });
      }
    }
    pen.fillStyle = C.inkSoft;
    pen.fill(contour);
    samples.sort((a, b) => a.z - b.z);
    pen.strokeStyle = wash(C.ink, 0.5); pen.lineWidth = PEN.hairline;
    for (const { x, y, z, r, i, j } of samples) {
      dot(pen, x, y, r - 0.85, coloursAtDepth[segment(i + 1)][Math.round(z / 5)]);
      if (j === 0) pen.stroke();
    }
  }
  let selected = 0;
  const messages = [
    tr("沿着链相隔很远的三处，折起来围住了同一个活性位点。", "Three distant positions on the chain meet around the active site."),
    tr("第 12 位在绿色段，侧链从右下方伸向活性位点。", "At position 12 on the green stretch, the side chain reaches in from the lower right."),
    tr("第 41 位在蓝色段，侧链从左边伸向活性位点。", "At position 41 on the blue stretch, the side chain reaches in from the left."),
    tr("第 119 位在靠近链尾的砖红色段，侧链也伸到了这个活性位点。", "Position 119 is near the end of the chain, on the rust-red stretch. Its side chain reaches the same active site."),
  ];
  const positions = [0, 12, 41, 119];
  segmented(row(f.host), tr("追踪", "Trace"), positions.map(n => ({
    label: n ? String(n) : tr("全部", "All"), value: n,
  })), 0, n => { selected = n; f.redraw(); });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(() => {
    ctx.translate(10, 0);
    ctx.drawImage(drawing, 0, 0, 320, 358);
    label(ctx, tr("展开的链 · 124 个氨基酸", "Unfolded · 124 amino acids"), 10, 18, { size: 14, weight: 600 });
    f.line([[10, 89], [310, 89]], C.line, 1.3);
    label(ctx, tr("折好的核糖核酸酶", "Folded ribonuclease"), 10, 108, { size: 14, weight: 600 });
    circle(ctx, 152, 222, 30); ctx.fillStyle = C.paper; ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = C.inkSoft; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]);
    f.line([[65, 158], [90, 158], [132, 200]], C.paper, 5);
    f.line([[65, 158], [90, 158], [132, 200]], C.inkSoft, 1.5);
    label(ctx, tr("活性位点", "Active site"), 10, 147, { size: 13 });
    for (const [n, u, v] of pocket) {
      const [fx, fy] = folded[n - 1], match = n === selected;
      const muted = selected !== 0 && !match;
      const ink = mix(colour(n), C.ink, 0.28);
      f.line([[fx, fy], [u, v]], muted ? C.dead : colour(n), match ? 5 : 3.5);
      f.dot(u, v, 5, C.paper); f.dot(u, v, 4, muted ? C.dead : ink);
      for (const points of [loose, folded]) {
        const [x, y] = points[n - 1], r = n === 119 ? 15 : 13;
        f.dot(x, y, r + 1.5, C.paper); f.dot(x, y, r, muted ? C.paper : ink);
        if (match) {
          circle(ctx, x, y, r + 2); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
        }
        label(ctx, String(n), x, y, { size: 13, align: "center", weight: 600, color: muted ? C.ink : C.card, halo: false });
      }
    }
    out.textContent = messages[positions.indexOf(selected)];
  });
}
