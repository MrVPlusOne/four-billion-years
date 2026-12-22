import { learningResult } from "./learning-result";
import { animateStep } from "./step-player";
import { tr } from "../i18n";
import { arrow, button, C, circle, easeInOut, guide, label, mix, readout, reducedMotion, row, stage, stepDots, markRestart } from "./lib";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { membrane, vesicle, volume } from "./cell-illustration";

// Draw a sample and its key in the same coordinates, with their meeting
// surface at y = 0. The notched key stays identical in both AIRE settings.
const insulin = "M-15 0 H-11 V6 H-4 V0 H3 V8 H11 V0 H15";
const samples = [
  "M-15 0 H-9 L0 8 L9 0 H15", insulin,
  "M-15 0 H-7 Q0 13 7 0 H15", "M-15 0 H-6 Q0 -4 6 0 H15",
].map(edge => new Path2D(edge + " V-8 H-15 Z"));
const keys = [
  "M-15 0 H-7 L0 -7 L7 0 H15", insulin,
  "M-15 0 L-8 4 L0 0 L8 4 L15 0",
].map(edge => new Path2D(edge + " Q16 11 4 15 V25 H-4 V15 Q-16 11 -15 0 Z"));
const cuts = new Path2D("M-17 -11L-13 -15M-13 -11L-9 -15M-9 -11L-5 -15M7 -11L11 -15M11 -11L15 -15");
const holder = new Path2D("M-4 -27 H4 V-17 Q25 -19 18 1 L14 -8 H-14 L-18 1 Q-25 -19 -4 -17 Z");

// One press per step: each young T cell meets its sample in turn, then the
// same test runs again with AIRE faulty and the insulin page missing.
const STEPS: [string, string][] = [
  ["胸腺里的细胞把身体各处的蛋白质切成小片，用托架举起来。三个年轻的 T 细胞，各拿着一把随机拼出来的钥匙来过关。",
    "Cells in the thymus cut proteins from all over the body into small pieces and hold them up on holders. Three young T cells, each with a randomly assembled key, come to be tested."],
  ["左边这个连托架都认不出。将来入侵者的碎片也要靠托架送到它眼前，它看不见，所以活不下来。",
    "The one on the left can't even recognise the holder. Later, fragments of an invader will also be brought to it on holders; it would never see them, so it dies."],
  ["中间这个紧紧咬住了胰岛素的碎片。出了胸腺，它会去攻击造胰岛素的细胞，所以在这里就被淘汰。",
    "The middle one grips the insulin fragment tightly. Outside the thymus it would attack the cells that make insulin, so it is eliminated here."],
  ["右边这个认得托架，对自身的样本又只是轻轻一碰，可以离开胸腺。通常每一百个里只有三到五个走得出去。",
    "The one on the right recognises the holder and only lightly touches the body's own sample, so it may leave. Usually only 3 to 5 in 100 make it out."],
  ["再来一遍，这次让 AIRE 失灵：样本册里没有胰岛素这一页。中间那个只碰到别的样本，轻轻一碰就混了出去；到了胸腺外，它遇上了造胰岛素的细胞。",
    "Once more, with AIRE faulty: the sample book has no insulin page. The middle cell meets only some other sample, touches it lightly and slips out. Outside the thymus, it meets an insulin-making cell."],
];
const STEP_S = 2.2;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const report = learningResult(host);
  const s = stage(host, 0.69, 404, draw, 1.03);
  const c = s.ctx;
  const still = reducedMotion();
  const colours = [C.machine, C.selfish, C.ok, C.membrane];
  const fills = colours.map(colour =>
    volume(c, C.card, mix(colour, C.water, 0.28)));
  const wall = plate(180, 34, pen => {
    pen.fillStyle = C.water;
    pen.fillRect(0, 0, 180, 34);
    bloom(pen, 59, 28, 83, 17, C.membrane, 0.22, 12);
    bloom(pen, 146, 16, 49, 28, C.machine, 0.17, 23);
    const field = new Path2D();
    field.rect(0, 0, 180, 34);
    grain(pen, field, 0.26);
  });
  const nuclei = colours.map(colour => plate(40, 40, pen => {
    const contour = new Path2D("M1 20Q1 2 19 2C30 1 39 9 38 20C37 33 30 39 19 38Q1 38 1 20Z");
    fill(pen, contour, colour);
    pen.save();
    pen.clip(contour);
    bloom(pen, 15, 10, 12, 13, C.paper, 0.35, 19);
    bloom(pen, 30, 22, 21, 13, C.ink, 0.26, 29);
    grain(pen, contour, 0.45);
    pen.restore();
    line(pen, contour, C.inkSoft, 1.3);
    line(pen, "M4 24Q7 36 23 35M7 24Q12 34 22 32", C.inkSoft, 0.85);
    dot(pen, 24, 16, 4.1, mix(colour, C.ink, 0.58));
  }));
  const names = [tr("来自眼睛", "From eye"), tr("胰岛素", "Insulin"), tr("来自甲状腺", "From thyroid"), tr("别的样本", "Other sample")];
  const ctl = row(host);
  let step = 0, time = STEP_S;
  const back = button(ctl, tr("← 上一步", "← Back"), () => go(step - 1));
  const next = button(ctl, tr("下一步 →", "Next →"), () => go(step === STEPS.length - 1 ? 0 : step + 1));
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  function go(i: number) {
    if (i < 0) return;
    // Going back shows that step's end; going forward plays it.
    time = i < step || still || i === 0 ? STEP_S : 0;
    step = i;
    back.disabled = step === 0;
    next.textContent = step === STEPS.length - 1 ? tr("从头看", "Start over") : tr("下一步 →", "Next →");
    markRestart(next, step === STEPS.length - 1);
    report([
      tr("看三颗细胞能不能认出样品", "Which cells recognise the sample?"),
      tr("认不出托架，活不下来", "No grip on the holder. The cell dies."),
      tr("抓自己抓得太紧，被淘汰", "Too tight a grip. The cell dies."),
      tr("认出托架，轻轻一碰，可以离开", "A light touch. The cell can leave."),
      tr("少了胰岛素样品，中间这颗可能漏过", "Missing sample. The cell can slip out."),
    ][step]);
    out.textContent = tr(...STEPS[step]);
    s.canvas.setAttribute("aria-label", out.textContent);
    draw();
  }
  // How far cell i is through its own test: 0 waiting, STEP_S done.
  function local(i: number) {
    if (step === STEPS.length - 1) return i === 1 ? time : STEP_S;
    return i + 1 < step ? STEP_S : i + 1 === step ? time : 0;
  }

  function sample(i: number) {
    c.fillStyle = C.machine; c.fill(holder);
    c.strokeStyle = C.inkSoft; c.lineWidth = 1.3; c.stroke(holder);
    c.fillStyle = i === 1 ? C.selfish : C.membrane;
    c.fill(samples[i]);
    c.strokeStyle = C.ink; c.lineWidth = 1; c.stroke(samples[i]);
    line(c, cuts, C.inkSoft, 0.7);
  }

  function cell(i: number, radius: number) {
    vesicle(c, 0, 0, radius, fills[i]);
    const r = radius * 0.64;
    c.drawImage(nuclei[i], 2 - r, 2 - r, 2 * r, 2 * r);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.91;
      circle(c, 0.8 * radius * Math.cos(a), 0.8 * radius * Math.sin(a), 1.2);
      c.fillStyle = C.machine; c.fill();
    }
  }

  function young(i: number, x: number, y: number, scale: number, angle = 0) {
    c.save(); c.translate(x, y); c.scale(scale, scale); c.rotate(angle);
    cell(i, 22);
    c.translate(0, -44);
    c.fillStyle = colours[i]; c.fill(keys[i]);
    c.strokeStyle = C.ink; c.lineWidth = 1.4; c.stroke(keys[i]);
    c.restore();
  }

  function draw() {
    const { w, h } = s;
    const k = h / 344, x = (i: number) => (i + 0.5) * w / 3;
    const title = { weight: 600, size: 13, halo: false } as const;
    const centre = { align: "center", halo: false } as const;
    c.lineJoin = c.lineCap = "round";
    c.fillStyle = C.paper; c.fillRect(0, 0, w, h);
    label(c, tr("胸腺里的 T 细胞", "T cells in the thymus"), 12, 17, title);
    stepDots(c, step + 1, STEPS.length, w - 14 - STEPS.length * 12, 17);
    c.fillStyle = C.water; c.fillRect(0, 219 * k, w, h);
    c.strokeStyle = C.machine; c.lineWidth = 1; c.setLineDash([3, 5]);
    c.beginPath(); c.moveTo(12, 219 * k); c.lineTo(w - 12, 219 * k); c.stroke(); c.setLineDash([]);
    label(c, tr("胸腺外", "Outside the thymus"), 12, 235 * k, title);

    // The same insulin fragment can be encountered again in the pancreas.
    const isletX = w / 2 - 88 * k, outside = 280 * k;
    c.save(); c.translate(isletX, outside); c.scale(k, k);
    cell(3, 27);
    c.translate(50, 0); c.rotate(-Math.PI / 2); sample(1);
    c.restore();
    label(c, tr("造胰岛素的细胞", "Insulin-making cell"), isletX, 325 * k, centre);

    const faulty = step === STEPS.length - 1;
    for (let i = 0; i < 3; i++) {
      const cx = x(i), sampleY = 85 * k;
      const escaped = i === 1 && faulty, leaves = i === 2 || escaped;
      const kind = escaped ? 3 : i;
      c.save(); c.translate(cx, sampleY); c.scale(k, k);
      const span = Math.min(88, w / (6 * k) - 5);
      c.save();
      c.beginPath();
      c.moveTo(-span, -54); c.lineTo(span, -54);
      c.bezierCurveTo(span, -17, span * 0.6, -28, 0, -24);
      c.bezierCurveTo(-span * 0.6, -28, -span, -17, -span, -54);
      c.clip();
      c.drawImage(wall, -span, -54, 2 * span, 34);
      c.restore();
      membrane(c);
      sample(kind);
      c.restore();
      label(c, escaped ? tr("缺了胰岛素页", "No insulin page") : names[kind], cx, 44 * k, { ...centre, weight: 600 });

      const t = local(i);
      const arrive = easeInOut(t / 0.72);
      const depart = easeInOut((t - 0.95) / (leaves ? 1.1 : 0.74));
      const gap = i === 0 ? 21 : escaped ? 7 : i === 2 ? 7 : 1;
      const cy = sampleY + (44 + gap) * k;
      // A cell that leaves is drawn only where it travels, not twice.
      if (!(leaves && depart > 0)) {
        c.globalAlpha = 1 - depart * 0.52;
        young(i, cx, cy + (1 - arrive) * 35 * k, k);
        c.globalAlpha = 1;
      }
      if (depart > 0 && !leaves) {
        c.strokeStyle = C.ink; c.lineWidth = 2.6;
        c.globalAlpha = depart;
        c.beginPath();
        for (const sign of [-1, 1]) {
          c.moveTo(cx - 8 * k, cy - sign * 8 * k); c.lineTo(cx + 8 * k, cy + sign * 8 * k);
        }
        c.stroke(); c.globalAlpha = 1;
      }
      if (leaves && depart > 0) {
        const dest = escaped ? isletX + 50 * k + 44 * k * 0.86 : cx;
        const turn = escaped ? -Math.PI / 2 : Math.PI;
        arrow(c, cx, 212 * k, cx, 239 * k, colours[i], 2);
        young(i, cx + (dest - cx) * depart, cy + (outside - cy) * depart, k * (1 - 0.14 * depart), turn * depart);
      }
      const contact = i === 0 ? tr("认不出", "No grip") : leaves ? tr("轻轻碰到", "Light touch") : tr("抓得太紧", "Too tight");
      const fate = escaped ? tr("可能漏过", "Can slip out") : i === 2 ? tr("能离开", "Can leave") : i === 0 ? tr("活不下来", "Dies") : tr("被淘汰", "Eliminated");
      if (t < 0.72) continue;
      label(c, contact, cx, 183 * k, { ...centre, weight: 600, size: 14 });
      if (depart > 0) label(c, fate, cx, 201 * k, centre);
    }
  }
  next.dataset.action = "advance";
  go(0);
  guide(el, (i, at, previous) => {
    if (previous < 0) go(i);
    time = STEP_S * at / 1000;
    draw();
  });
  animateStep(ctl, () => time < STEP_S, dt => {
    time = Math.min(STEP_S, time + dt);
    draw();
  });
}
