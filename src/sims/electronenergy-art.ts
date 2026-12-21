import { tr } from "../i18n";
import { arrow, C, easeInOut as ease, label, mix, wash } from "./lib";
import { bloom, disc, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { bilayer } from "./crista";
import { waterField } from "./energy-art";
import { proteinSurface } from "./protein-surface";
import { places, type Light, type transfer } from "./electronenergy-model";

export const middle = { align: "center", halo: false } as const;
export const title = { ...middle, size: 14, weight: 600 } as const;
export const height = 352;

function sunPlate() {
  return plate(48, 48, c => {
    c.translate(24, 24);
    const edge = mix(C.energy, C.ink, 0.3);
    for (let i = 0; i < 28; i++) {
      c.rotate(Math.PI / 14);
      line(c, i % 2 ? "M12 0H16" : "M12 0H21", edge, i % 2 ? 0.65 : 1.2);
    }
    dot(c, 0, 0, 10, C.energy);
    c.strokeStyle = edge; c.lineWidth = 1.2; c.stroke(); c.clip();
    bloom(c, -3, -4, 11, 9, C.paper, 0.58, 71);
  });
}

function charge(colour: string, positive: boolean) {
  const bead = disc(colour);
  return plate(24, 24, c => {
    dot(c, 12, 12, 12, C.paper);
    c.drawImage(bead, 1, 1, 22, 22);
    line(c, positive ? "M7 12H17M12 7V17" : "M7 12H17", C.card, 2.2);
  });
}

// Use the same four-lobed silhouette for the water splitter and its close-up.
function splitterPlate() {
  return plate(144, 144, c => {
    c.translate(72, 72);
    const lobe = new Path2D("M-12 -27C-47 -12 -68 -37 -41 -53Q-32 -70 -8 -64C16 -66 26 -50 16 -37Q8 -22 -12 -27Z");
    const cuts = new Path2D();
    for (let i = -63; i < 22; i += 3.2) {
      cuts.moveTo(i, -69); cuts.bezierCurveTo(i + 19, -59, i + 2, -43, i + 28, -24);
    }
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      fill(c, lobe, mix(C.machine, C.paper, 0.46));
      c.save(); c.clip(lobe);
      bloom(c, -34, -46, 31, 21, C.machine, 0.8, 13 + i);
      grain(c, lobe, 0.66); c.restore();
      hatch(c, lobe, cuts, wash(C.ink, 0.43));
      line(c, lobe, C.inkSoft);
    }
    dot(c, 0, 0, 28, C.paper);
    c.strokeStyle = C.ink; c.lineWidth = 1.4; c.stroke();
  });
}

export function components() {
  const chlorophyll = proteinSurface(53, 43, [
    [15, 17, 12, 12, 1], [32, 14, 14, 11], [39, 26, 11, 11, 1],
    [23, 29, 13, 11, 1], [12, 25, 9, 9],
  ], C.ok);
  return { electron: charge(C.electron, false), proton: charge(C.proton, true),
    splitter: splitterPlate(), sun: sunPlate(), chlorophyll };
}

export type Parts = ReturnType<typeof components>;

/** Energy is vertical. The separate membrane inset shows physical movement. */
export function energyArt(c: Pen, a: Parts) {
  const membrane = bilayer();
  const bath = waterField(200, 121);
  const carrier = proteinSurface(55, 58, [
    [15, 24, 12, 17, 1], [20, 40, 13, 14], [36, 16, 12, 13, 1],
    [41, 31, 11, 17], [34, 44, 9, 10, 1],
  ]);
  const lift1 = new Path2D("M52 189L96 57");
  const drop = new Path2D("M96 57H110L124 81H138L152 106H215L257 137");
  const lift2 = new Path2D("M257 137L302 33");
  const firstBeam = new Path2D("M28 98L43 156M33 99L48 158M38 98L53 156");
  const secondBeam = new Path2D("M217 60L240 107M222 59L245 106M226 56L249 104");
  const backdrop = plate(340, height, p => {
    p.drawImage(a.electron, 12, 10, 19, 19);
    label(p, tr("电子的能量 ↑", "Electron energy ↑"), 36, 20, { size: 14, weight: 600, halo: false });
    label(p, tr("供造糖用", "For sugar"), 327, 14, { align: "right", weight: 600, halo: false });
    for (const route of [lift1, drop, lift2]) line(p, route, C.dead, 2);
    arrow(p, 73, 126, 89, 78, C.inkSoft);
    arrow(p, 269, 109, 294, 51, C.inkSoft);
    arrow(p, 52, 244, 52, 215, C.machine, 1.5);
    p.drawImage(a.chlorophyll, 25.5, 167.5, 53, 43);
    p.drawImage(a.chlorophyll, 230.5, 115.5, 53, 43);
    label(p, tr("阳光", "Light"), 55, 49, middle);
    label(p, tr("第一处叶绿素", "Chlorophyll 1"), 84, 189, { weight: 600, halo: false });
    label(p, tr("第二处叶绿素", "Chlorophyll 2"), 269, 173, { ...middle, weight: 600 });
    p.drawImage(a.splitter, 22, 243, 60, 60);
    label(p, tr("拆水机器", "Water splitter"), 52, 315, { ...middle, weight: 600 });
    p.drawImage(bath, 129, 202, 200, 121);
    p.drawImage(membrane, 136, 241, 186, 38);
    p.drawImage(carrier, 192, 231, 55, 58);
    label(p, tr("膜", "Membrane"), 138, 297, { halo: false });
    label(p, tr("质子", "Proton"), 314, 221, { align: "right", weight: 600, halo: false });
    arrow(p, 254, 292, 254, 228, C.proton, 2);
    p.setLineDash([3, 3]);
    line(p, "M118 86Q102 143 152 164L192 199", C.machine, 1);
    p.setLineDash([]); dot(p, 118, 86, 2.5, C.machine);
  });
  const lightInk = mix(C.energy, C.ink, 0.13);

  function shine(x: number, y: number, beam: Path2D, on: boolean) {
    c.globalAlpha = on ? 1 : 0.28;
    c.drawImage(a.sun, x - 24, y - 24, 48, 48);
    if (on) line(c, beam, lightInk, 2.2);
    c.globalAlpha = 1;
  }

  function electron(x: number, y: number, r = 10.5) {
    c.drawImage(a.electron, x - r, y - r, 2 * r, 2 * r);
  }

  function path(first: boolean, second: boolean, down: boolean) {
    c.drawImage(backdrop, 0, 0, 340, height);
    shine(29, 75, firstBeam, first);
    shine(211, 37, secondBeam, second);
    if (first) line(c, lift1, C.electron, 2.6);
    if (down) line(c, drop, C.electron, 2.6);
    if (second) line(c, lift2, C.electron, 2.6);
  }

  function climb(t: number, refill = ease((t - 0.24) / 0.76)) {
    electron(52 + 44 * t, 189 - 132 * t);
    if (t > 0) {
      electron(52, 273 - 84 * refill);
    }
  }

  function descent(t: number, end: number) {
    const a = ease(t * 5), b = ease((t - 0.2) * 5), d = ease((t - 0.4) * 5);
    const e = ease((t - 0.6) * 5), across = ease((t - 0.8) * 5);
    electron(96 + 14 * (a + b + d + e) + (end - 152) * across, 57 + 24 * b + 25 * e);
  }

  function launch(t: number, refill: number) {
    electron(257 + 45 * t, 137 - 104 * t);
    electron(215 + 42 * refill, 106 + 31 * refill);
  }

  function proton(t: number) {
    c.drawImage(a.proton, 208, 290 - 80 * t, 22, 22);
  }

  function guide(step: number, t: number, separate = false) {
    path(step === 1 || step === 0, step === 3 || step === 0, step >= 2);
    if (step >= 2) line(c, lift1, C.electron, 2.6);
    if (step === 1 && separate) climb(ease(t * 2), ease(t * 2 - 1));
    else if (step === 1) climb(ease(t));
    else electron(52, 189);
    if (step === 2) descent(t, 215);
    if (step === 3) launch(ease(t * 1.5), ease((t - 0.42) / 0.58));
    else electron(257, 137);
    proton(step < 2 ? 0 : step === 2 ? ease((t - 0.22) / 0.65) : 1);
    label(c, tr("小图只画质子过膜的方向，不计数量。", "The inset shows direction only, not proton counts."), 170, 338, middle);
  }

  function free(light: Light, move: ReturnType<typeof transfer>, sent: number, t: number) {
    const { stored, out, into, remaining } = move;
    path(light !== "second", light !== "first", !!into);
    const shift = out * ease((t - 0.26) / 0.35);
    for (let i = 0; i < places; i++) {
      const x = 215 - 21 * i;
      dot(c, x, 106, 9.3, C.paper);
      c.strokeStyle = C.machine; c.lineWidth = 1.3; c.stroke();
    }
    for (let i = out; i < stored; i++) electron(215 - 21 * (i - shift), 106, 9.4);
    if (out) launch(ease(t * 2), shift);
    else electron(257, 137);
    if (into && t < 0.46) climb(ease(t / 0.46));
    else {
      electron(52, 189);
      if (into) descent((t - 0.46) / 0.54, 215 - 21 * (remaining - 1));
    }
    proton(into ? ease((t - 0.51) / 0.42) : 0);
    const count = stored - (shift === 1 ? out : 0) + (t === 1 ? into : 0);
    label(c, tr(`暂存 ${count} / 4`, `Held ${count} / 4`), 181, 128, { ...title, halo: C.paper });
    const delivered = sent - (t < 0.5 ? out : 0);
    label(c, tr(`送出 ${delivered} 颗`, `${delivered} sent on`), 183, 149, { ...middle, weight: 600, halo: C.paper });
    label(c, tr("中间只画四个位置，起初已有两颗电子。", "We show four places for electrons. Two start full."), 170, 338, middle);
  }

  return { guide, free };
}

/** Keep the respiratory product off the plate until its own bet is open. */
export function comparison(c: Pen, a: Parts, revealed: boolean, t: number) {
  label(c, tr("光合作用", "Photosynthesis"), 85, 21, title);
  label(c, tr("呼吸链", "Respiratory chain"), 253, 21, title);
  line(c, "M170 40V306M12 310H328", C.line, 1.3);
  label(c, tr("供造糖用", "For sugar"), 117, 52, middle);
  label(c, tr("来自食物", "From food"), 226, 52, middle);
  c.drawImage(a.sun, 12, 94, 35, 35);
  c.drawImage(a.sun, 86, 75, 35, 35);
  line(c, "M29 130L32 171M103 112L106 135", C.energy, 2.5);
  arrow(c, 35, 195, 68, 87, C.electron, 3);
  line(c, "M68 87H76L88 115H97L111 153", C.electron, 2.7);
  arrow(c, 111, 153, 145, 69, C.electron, 3);
  c.drawImage(a.chlorophyll, 17, 181, 36, 29);
  c.drawImage(a.chlorophyll, 93, 139, 36, 29);
  c.drawImage(a.electron, 26, 186, 18, 18);
  c.drawImage(a.electron, 102, 144, 18, 18);
  c.drawImage(a.splitter, 13, 222, 52, 52);
  arrow(c, 39, 222, 36, 211, C.machine);
  label(c, tr("水交出电子", "From water"), 69, 238, { halo: false });
  label(c, tr("放出氧气", "O₂ released"), 69, 258, { weight: 600, halo: false });
  label(c, tr("拆水机器", "Water splitter"), 83, 288, title);
  line(c, "M190 72H210L231 111H251L272 152H292", C.electron, 2.7);
  arrow(c, 292, 152, 313, 195, C.electron, 2.7);
  const slide = ease(t) * 3;
  const leg = Math.min(2, Math.floor(slide));
  const u = slide - leg;
  const y = 72 + leg * (38 + leg) + (39 + leg * 2) * Math.max(0, 2 * u - 1);
  c.drawImage(a.electron, 179 + leg * 41 + 20 * Math.min(1, 2 * u) + 21 * Math.max(0, 2 * u - 1), y - 11, 22, 22);
  label(c, tr("释放能量", "Energy out"), 230, 182, middle);
  if (revealed) {
    label(c, tr("氧气接走电子", "O₂ takes electrons"), 252, 237, middle);
    label(c, tr("生成水", "Water forms"), 252, 259, title);
  }
  label(c, tr("试试只照一处，或点左下角放大拆水机器。", "Light one site or tap the splitter for a closer look."), 170, 331, middle);
}
