import { C, readout, row, segmented } from "./lib";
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
  const alt = tr("核糖核酸酶 A 展开时，第 12、41、119 位沿链相隔很远。折起来后，它们伸出的侧链围在活性口袋旁。", "Residues 12, 41 and 119 lie far apart along the unfolded ribonuclease A chain. In the fold their side chains converge at the active pocket.");
  const loose = folded.map((_, i) => [
    Math.round(12 + 2.25 * i + 3 * Math.cos(i * 0.22) + 3 * Math.max(0, i - 118)),
    Math.round(55 + 13 * Math.sin(i * 0.17) + 5 * Math.sin(i * 0.35)),
  ]);
  const arms = pocket.map(([n, x, y]) => {
    const [cx, cy] = folded[n - 1];
    return `<g data-site="${n}"><path d="M${cx},${cy} L${x},${y}" stroke="${colour(n)}" stroke-width="4"/>
      <circle cx="${x}" cy="${y}" r="4.5" fill="${colour(n)}" stroke="var(--paper)" stroke-width="1.3"/></g>`;
  }).join("");
  const host = document.createElement("div");
  el.prepend(host);
  host.insertAdjacentHTML("afterbegin", `<svg role="img" aria-label="${alt}" viewBox="0 0 320 343"
    style="display:block;width:100%;max-width:460px;margin:auto;background:var(--paper);border-radius:12px;font:14px var(--sans)" fill="var(--ink-soft)">
    <text x="13" y="21">${tr("展开的链 · 124 个氨基酸", "Unfolded · 124 amino acids")}</text>
    ${backbone(loose)}
    ${markers(loose)}
    <path d="M12 89 H308" stroke="var(--line)"/>
    <text x="13" y="111">${tr("折好的核糖核酸酶 A", "Folded ribonuclease A")}</text>
    ${backbone(folded)}
    <circle cx="152" cy="222" r="29" fill="var(--paper)" fill-opacity=".96" stroke="var(--ink-soft)" stroke-width="1.5" stroke-dasharray="3 3"/>
    ${arms}
    ${markers(folded)}
    <path d="M66 158 L90 158 L132 200" fill="none" stroke="var(--paper)" stroke-width="5"/>
    <path d="M66 158 L90 158 L132 200" fill="none" stroke="var(--ink-soft)" stroke-width="1.7"/>
    <text x="12" y="151" fill="var(--ink)" stroke="var(--paper)" stroke-width="4" paint-order="stroke">${tr("活性口袋", "Active pocket")}</text>
  </svg>`);
  const sites = host.querySelectorAll<SVGGElement>("[data-site]");
  const messages = [
    tr("沿着链相隔很远的三处，折起来围住了同一个口袋。", "Three distant sites on the chain surround one pocket in the fold."),
    tr("第 12 位是组氨酸，侧链从右下方伸向口袋。", "Histidine 12 reaches into the pocket from the lower right."),
    tr("第 41 位是赖氨酸，侧链从左边伸向口袋。", "Lysine 41 reaches in from the left."),
    tr("第 119 位也是组氨酸，靠近链尾，侧链从上方伸向口袋。", "Histidine 119, near the end of the chain, reaches in from above."),
  ];
  const positions = [0, 12, 41, 119];
  segmented(row(host), tr("追踪", "Trace"), positions.map(n => ({
    label: n ? String(n) : tr("全部", "All"), value: n,
  })), 0, selected => {
    for (const site of sites) {
      const match = Number(site.dataset.site) === selected;
      const muted = selected !== 0 && !match;
      const ring = site.querySelector("circle")!;
      const number = site.querySelector("text");
      ring.setAttribute("stroke", match ? C.ink : C.paper);
      // Keep all three numbers legible, even over a crossing of the chain.
      ring.style.fill = muted ? C.paper : "";
      if (number) number.style.fill = muted ? C.inkSoft : "";
      else site.style.opacity = muted ? "0.45" : "1";
    }
    out.textContent = messages[positions.indexOf(selected)];
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  out.textContent = messages[0];
}

function colour(n: number) {
  return n <= 30 ? "var(--green)" : n <= 60 ? "var(--blue)" : n <= 90 ? C.machine : "var(--accent)";
}

function markers(points: number[][]) {
  return pocket.map(([n]) => {
    const [x, y] = points[n - 1];
    return `<g data-site="${n}"><circle cx="${x}" cy="${y}" r="${n === 119 ? 15 : 13}" fill="color-mix(in srgb,${colour(n)} 83%, var(--ink))" stroke="var(--paper)" stroke-width="2"/>
      <text x="${x}" y="${y + 4}" font-size="12" font-weight="600" text-anchor="middle" fill="white">${n}</text></g>`;
  }).join("");
}

// Round the bends at each Cα and paint the farthest lengths first.
function backbone(points: number[][]) {
  const mid = (a: number[], b: number[]) => `${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2}`;
  const curves = points.map((p, i) => ({
    depth: p[2] ?? 100,
    stroke: colour(i + 1),
    d: `M${mid(points[i - 1] ?? p, p)}Q${p[0]},${p[1]} ${mid(p, points[i + 1] ?? p)}`,
  }));
  return curves.sort((a, b) => a.depth - b.depth).map(({ d, depth, stroke }) =>
    `<path d="${d}" fill="none" stroke="color-mix(in srgb,${stroke} ${Math.round(38 + depth * 0.62)}%,white)"
      stroke-linecap="round" stroke-width="${4.8 + depth * 0.036}"/>`
  ).join("");
}
