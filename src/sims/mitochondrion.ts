import { tr } from "../i18n";
import { C, guide, label, mix, readout, row, segmented } from "./lib";
import { bilayer, pumpBody, turbine } from "./crista";
import { proteinSurface } from "./protein-surface";
import { bloom, disc, fill, grain, line, plate } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";

/** Two enlargements locate the machinery on a fold of the inner membrane. */
export function mount(el: HTMLElement): void {
  const f = molecularFigure(el, 326, tr(
    "放大细胞里的一枚线粒体，能看见外膜和向里折叠的内膜。再放大一段内膜，电子要走的台阶和涡轮都嵌在上面。",
    "One mitochondrion is enlarged to show its outer membrane and folded inner membrane. A close-up of a fold shows the electron staircase and turbine.",
  ));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  let fold = true;
  const controls = row(f.host);
  const out = readout(f.host);
  const trace = segmented(controls, tr("找一找", "Trace"), [
    { label: tr("外膜", "Outer membrane"), value: false },
    { label: tr("内膜", "Inner membrane"), value: true },
  ], true, v => { fold = v; f.redraw(); });
  out.setAttribute("aria-live", "polite");
  const lipids = bilayer(), pump = pumpBody(), rotor = turbine();
  const protein = proteinSurface(46, 62, [
    [15,21,13,19], [31,28,13,25], [19,39,14,20], [33,11,8,8], [10,27,9,11,16],
  ]);
  const carrier = disc(C.machine), proton = disc(C.proton);
  const edge = mix(C.membrane, C.ink, 0.25);
  const cell = new Path2D("M12 76 C5 45 35 32 55 31 S103 27 110 67 Q126 119 74 129 C41 138 19 119 12 76Z");
  const outer = new Path2D("M139 83 C140 44 169 28 200 35 Q232 43 267 32 C309 20 329 49 328 83 C326 118 296 135 261 129 Q218 121 194 130 C160 139 136 113 139 83Z");
  const inner = new Path2D("M149 87 Q147 58 166 49 C180 42 158 95 173 96 C184 97 177 47 189 45 C207 44 184 104 202 104 L239 104 C261 104 231 46 251 45 C264 44 251 91 265 89 C278 88 264 42 282 40 Q312 40 317 72 C316 84 300 58 292 70 C285 80 318 90 306 104 Q300 114 285 115 C273 115 289 91 278 92 S276 122 259 119 Q222 112 190 121 Q148 130 149 87Z");
  const specimen = plate(340, 140, c => {
    const cytoplasm = mix(C.paper, C.water, 0.74);
    fill(c, cell, cytoplasm);
    c.save(); c.clip(cell);
    bloom(c, 32, 103, 64, 34, C.membrane, 0.21, 27);
    bloom(c, 93, 64, 39, 61, C.machine, 0.24, 33);
    grain(c, cell, 0.26);
    c.restore();
    fill(c, outer, mix(C.water, C.membrane, 0.6));
    c.save(); c.clip(outer);
    bloom(c, 196, 59, 87, 39, C.water, 0.56, 15);
    bloom(c, 258, 114, 123, 36, edge, 0.66, 36);
    grain(c, outer, 0.66);
    c.restore();
    fill(c, inner, cytoplasm);
    c.save(); c.clip(inner);
    bloom(c, 256, 54, 83, 56, C.membrane, 0.35, 26);
    bloom(c, 187, 101, 73, 37, C.membrane, 0.18, 9);
    bloom(c, 220, 89, 39, 29, C.paper, 0.67, 21);
    grain(c, inner, 0.35);
    c.restore();
  });
  const engrave = (path: Path2D, weight: number) => {
    line(ctx, path, edge, weight);
    line(ctx, path, C.water, 0.6);
  };
  const folds = new Path2D("M152 60 Q145 94 163 107 Q171 117 181 111 M155 60Q150 90 164 102 Q172 109 181 107 M185 53Q186 111 194 113 M215 51 Q211 81 212 96 M220 51Q217 74 217 96 M225 51Q224 78 222 97 M230 51Q228 77 227 97 M284 48Q277 87 295 103 M288 47Q283 90 302 101");
  const bodies = [[33, 48, -0.63], [67, 46, 0.31], [89, 104, -0.76], [49, 115, 0.45], [91, 73, -0.18]];
  f.drawWith(() => {
    ctx.lineCap = ctx.lineJoin = "round";
    label(ctx, tr("细胞", "Cell"), 60, 15, { align: "center", weight: 600, size: 14 });
    label(ctx, tr("线粒体", "Mitochondrion"), 233, 15, { align: "center", weight: 600, size: 14 });
    ctx.fillStyle = C.water;
    ctx.fill(new Path2D("M98 63L163 40L161 122L96 83Z M197 107L12 211H328L245 107Z"));
    ctx.drawImage(specimen, 0, 0, 340, 140);
    engrave(cell, 2);
    ctx.save(); ctx.clip(cell);
    for (let i = 0; i < 85; i++) {
      f.dot(13 + (i * 41) % 103, 80 + Math.sin(i * i * 0.9) * 42, 0.55 + i % 3 * 0.25, mix(C.machine, C.water, 0.48));
    }
    ctx.strokeStyle = C.machine; ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(50, 77, 24 + i * 3, 21 + i * 3, 0.25, -1.3, 1.8); ctx.stroke();
    }
    const nucleus = new Path2D("M28 76Q29 55 50 56C78 54 79 98 50 98Q29 98 28 76Z");
    fill(ctx, nucleus, mix(C.machine, C.water, 0.68));
    line(ctx, nucleus, C.machine, 1.6);
    line(ctx, "M30 79Q36 99 56 95M35 83Q46 98 62 89M32 69Q40 57 53 59", C.machine, 0.8);
    ctx.drawImage(carrier, 47, 68, 15, 15);
    for (const [x, y, a] of bodies) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      const capsule = new Path2D("M-10 0Q-10-6 1-5Q11-5 10 0Q10 5-2 5Q-10 5-10 0Z");
      fill(ctx, capsule, C.membrane);
      line(ctx, capsule, edge, 0.85);
      line(ctx, "M-7 1Q-8-3-5-3C-2-3-5 3-2 3S-2-3 1-3S1 3 4 3Q7 3 7-1", C.water, 1.24);
      ctx.restore();
    }
    ctx.restore();
    ctx.setLineDash([3, 4]);
    f.line([[103, 66], [163, 40]], C.machine, 1.2); f.line([[103, 81], [165, 126]], C.machine, 1.2);
    f.line([[198, 112], [13, 207]], C.machine, 1.3); f.line([[244, 112], [326, 207]], C.machine, 1.3);
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(91, 73, 14, 0, 2 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.stroke();
    engrave(outer, fold ? 1.7 : 4.5);
    engrave(inner, fold ? 4 : 1.7);
    ctx.save(); ctx.clip(inner);
    ctx.strokeStyle = C.machine; ctx.globalAlpha = 0.64; ctx.lineWidth = 0.55; ctx.stroke(folds);
    for (let i = 0; i < 70; i++) f.dot(151 + i * 37 % 163, 46 + i * i * 29 % 77, 0.85, mix(C.membrane, C.water, 0.66));
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(196, 96, 48, 16, 6); ctx.lineWidth = 1.4; ctx.strokeStyle = C.ink; ctx.stroke();
    label(ctx, tr("内膜（放大）", "Inner membrane"), 203, 151, { align: "center", size: 13, halo: C.water });
    for (let i = 0; i < 12; i++) ctx.drawImage(proton, 85 + i * 79 % 193, 173 + Math.sin(i * i) * 9, 7, 7);
    ctx.drawImage(lipids, 12, 186, 316, 54);
    ctx.drawImage(pump, 22, 188, 77, 71);
    ctx.drawImage(protein, 105, 184, 42, 60); ctx.drawImage(protein, 162, 190, 37, 53);
    ctx.drawImage(carrier, 93, 212, 12, 12); ctx.drawImage(carrier, 147, 192, 13, 13);
    rotor(ctx, 268, 215);
    f.line([[24, 267], [24, 273], [199, 273], [199, 267]], C.machine, 1.5);
    label(ctx, tr("电子要走的台阶", "Electron staircase"), 111, 303, { align: "center", weight: 600, size: 14 });
    label(ctx, tr("涡轮", "Turbine"), 268, 303, { align: "center", weight: 600, size: 14 });
    out.textContent = fold
      ? tr("沿粗线看，内膜向里折，放大的正是其中一折。", "Follow the thick line into a fold of the inner membrane. That fold is enlarged below.")
      : tr("外膜沿着线粒体的外缘，包住整张折叠的内膜。", "The outer membrane wraps around all the folds of the inner one.");
  });
  guide(el, inside => trace.set(!!inside));
}
