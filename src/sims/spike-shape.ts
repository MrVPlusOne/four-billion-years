// The coronavirus spike's two shapes, one press per step. The view is a close
// up of the bottom of a virus (a big sphere, so only its lower cap shows) above
// a cell. In the "before" shape the spike is a head on a short stalk, its tip
// open; inside the head, part of the stalk is folded back at a hinge like a
// closed folding knife. An antibody that fits the tip covers it. Without one,
// the tip grabs a protein on the cell surface, the head opens and the folded
// part swings out at the hinge into a long spear that stabs the cell membrane
// and pulls the two membranes together. An antibody that fits the spear only
// meets it after the grab. Two prolines at the hinge pin the knife closed.
// Schematic: one spike, no structural detail, lengths not to scale.

import { animateStep } from "./step-player";
import { C, PEN, arrow, button, easeInOut, guide, label, markRestart, mix, readout, reducedMotion, row, stage, stepDots, stepText, wash } from "./lib";
import { disc, grain, hatch, line } from "./illustration";
import { tr } from "../i18n";

// Lengths in scene units, scaled by k pixels per unit. The spike points from
// its anchor on the virus (y = 0) towards the cell (+y).
/** Virus radius: spikes are about a fifth of a virus's width. */
const R = 120;
/** Anchor to the cell membrane at the start. */
const D0 = 128;
/** Stalk from the anchor to the hinge, and the folded part beyond it. */
const HANDLE = 48;
const BLADE = 40;
const SPEAR = HANDLE + BLADE;
/** How far the virus moves before the tip meets the cell's protein. */
const APPROACH = D0 - SPEAR;
/** Half the gap between the stalk's two strands. */
const D = 1.8;
/** The cell-surface protein the tip grabs: its knob sits this high above the membrane. */
const POST = 30;
/** Each membrane moves this far towards the other as the spear pulls. */
const PULL = 9;
/** Neighbouring spikes on the virus, in degrees from straight down. */
const NEIGHBOURS = [-25, 25];

/** Durations of each step's motion, in seconds. */
const STEP_S = [0, 1.8, 4.6, 1.8, 3];

interface Pose {
  /** How far the virus has moved towards the cell, in units. */
  drop: number;
  /** The head opening and falling away, 0 to 1. */
  open: number;
  /** The folded part swinging out at the hinge, 0 (folded) to 1 (a straight spear). */
  swing: number;
  /** The spear pulling the membranes together, 0 to 1. */
  pull: number;
  /** The antibody that fits the tip: how far it has come in, and how visible it is. */
  tipAb: number;
  tipAbAlpha: number;
  /** The antibody that fits the spear coming in. */
  spearAb: number;
  /** The two prolines at the hinge. */
  pins: number;
  /** A failed attempt to spring, in degrees at the hinge. */
  wiggle: number;
  /** Everything but the spike fades back so the spike stands out. */
  dim: number;
  /** The whole scene fading in after a fresh start. */
  fade: number;
}

const REST: Pose = { drop: 0, open: 0, swing: 0, pull: 0, tipAb: 0, tipAbAlpha: 0, spearAb: 0, pins: 0, wiggle: 0, dim: 0, fade: 1 };

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 380, () => draw(), 1);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => go(step - 1, 1));
  const next = button(ctl, "", () => go(step === STEPS.length - 1 ? 0 : step + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const STEPS = [
    tr("病毒挨着细胞，刺突蛋白的尖端张着，准备抓住细胞表面。",
      "A virus sits beside a cell. The spike's tip is open, ready to grab the cell surface."),
    tr("一个认得这个尖端的抗体抢先扣了上去，把它盖住，病毒就抓不住细胞。",
      "An antibody that recognises the tip gets there first and covers it, so the virus can't grab on."),
    tr("没有这样的抗体，尖端就抓住了细胞。刺突蛋白猛地弹开，伸成一根长矛，扎进细胞膜，把病毒的膜和细胞膜拉到一起。",
      "Without such an antibody, the tip grabs the cell. The spike springs open into a long spear that stabs into the cell membrane and pulls the virus's membrane and the cell's together."),
    tr("要是免疫系统学的是弹开以后的样子，造出的抗体认得的是那根长矛。可长矛露出来的时候，病毒早已抓住了细胞。",
      "If the immune system had learned the sprung shape, its antibodies would fit the spear. But the spear only shows once the virus has already grabbed the cell."),
    tr("研究者在刺突蛋白弹开时要弯折的地方，换上两个特别硬的氨基酸（脯氨酸），像给折叠刀加了一颗销子。它弹不开了，一直停在变形前的样子，疫苗教免疫系统认的就是它。",
      "Researchers put two especially stiff amino acids (prolines) where the spike bends as it springs, like a pin in a folding knife. It can no longer spring, so it stays in its before shape, and that is the shape the vaccine teaches."),
  ];
  const LAST = STEPS.length - 1;
  const proline = disc(mix(C.machine, C.ink, 0.45));

  let step = 0;
  let time = 0;
  let last = "";

  function go(i: number, progress = still ? 1 : 0) {
    if (i < 0) return;
    step = i;
    time = progress * STEP_S[i];
    back.disabled = step === 0;
    next.textContent = step === LAST ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, step === LAST);
    draw();
  }

  /** The scene at this step, `time` seconds into its motion. */
  function pose(): Pose {
    const t = STEP_S[step] ? Math.min(1, time / STEP_S[step]) : 1;
    const part = (a: number, b: number) => easeInOut((t - a) / (b - a));
    const sprung = { drop: APPROACH + PULL, open: 1, swing: 1, pull: 1 };
    switch (step) {
      case 1:
        return { ...REST, tipAb: part(0, 1), tipAbAlpha: part(0, 0.4) };
      case 2: {
        // The spear snaps out quickly rather than easing: it springs.
        const snap = Math.max(0, Math.min(1, (t - 0.47) / 0.13));
        return {
          ...REST,
          tipAb: 1,
          tipAbAlpha: 1 - part(0, 0.1),
          drop: APPROACH * part(0.1, 0.3) + PULL * part(0.7, 0.95),
          open: part(0.32, 0.45),
          swing: 1 - (1 - snap) ** 3,
          pull: part(0.7, 0.95),
        };
      }
      case 3:
        return { ...REST, ...sprung, spearAb: part(0, 1) };
      case 4: {
        const u = Math.max(0, (t - 0.55) / 0.45);
        return {
          ...REST,
          fade: part(0, 0.2),
          dim: part(0.1, 0.35),
          pins: part(0.3, 0.5),
          wiggle: u > 0 && u < 1 ? 9 * Math.sin(u * Math.PI * 6) * (1 - u) : 0,
        };
      }
      default:
        return REST;
    }
  }

  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    const p = pose();
    const top = 56;
    const k = Math.min(2.1, (h - top - 34) / D0, (w / 2 - 12) / 94);
    const cx = w / 2;
    const vy = top + p.drop * k;
    const cellY = top + D0 * k;
    const tentAt = cx - D * k;
    const tent = PULL * p.pull * k;
    const membraneY = (x: number) => cellY - tent * Math.exp(-(((x - tentAt) / (14 * k)) ** 2));
    const scene = 1 - 0.6 * p.dim;

    c.save();
    c.globalAlpha = p.fade;

    // The cell: a pale inside under a two-faced membrane, tented where the spear pulls.
    c.globalAlpha = p.fade * scene;
    const cell = new Path2D();
    cell.moveTo(-4, h + 4);
    for (let x = -4; x <= w + 4; x += 4) cell.lineTo(x, membraneY(x));
    cell.lineTo(w + 4, h + 4);
    cell.closePath();
    c.fillStyle = C.water;
    c.fill(cell);
    grain(c, cell, 0.15);
    const membrane = new Path2D();
    for (let x = -4; x <= w + 4; x += 4) x < 0 ? membrane.moveTo(x, membraneY(x)) : membrane.lineTo(x, membraneY(x));
    line(c, membrane, C.membrane, PEN.membrane);
    line(c, membrane, C.water, 0.9);
    label(c, tr("细胞", "Cell"), 13, h - 15, { size: 14, weight: 600, halo: C.water });

    // The protein on the cell surface that the tip grabs; it leans aside once the head lets go.
    const lean = p.open * 0.5;
    const baseY = membraneY(cx);
    const knobX = cx + Math.sin(lean) * POST * k;
    const knobY = baseY - Math.cos(lean) * POST * k;
    line(c, `M${cx} ${baseY - 2}L${knobX} ${knobY}`, mix(C.machine, C.ink, 0.2), 3);
    const knob = new Path2D();
    knob.arc(knobX, knobY, 4.4 * k, 0, Math.PI * 2);
    c.fillStyle = mix(C.machine, C.paper, 0.35);
    c.fill(knob);
    line(c, knob, mix(C.machine, C.ink, 0.35), PEN.contour);

    // The virus: the lower cap of a sphere, with its envelope membrane and a few spikes.
    c.save();
    c.translate(cx, vy - R * k);
    const body = new Path2D();
    body.arc(0, 0, R * k, 0, Math.PI * 2);
    c.fillStyle = wash(C.machine, 0.12);
    c.fill(body);
    grain(c, body, 0.3);
    line(c, body, C.membrane, PEN.membrane);
    line(c, body, C.water, 0.9);
    for (const deg of NEIGHBOURS) {
      const a = (deg * Math.PI) / 180;
      c.save();
      c.rotate(-a);
      c.translate(0, R * k + 1);
      c.globalAlpha *= 0.8;
      spike(c, k, REST, 1.8);
      c.restore();
    }
    c.restore();
    label(c, tr("病毒", "Virus"), cx - 34 * k, vy - 16 * k, { size: 14, weight: 600, align: "center", halo: false });
    c.globalAlpha = p.fade;

    // The spike we follow.
    c.save();
    c.translate(cx, vy + 1);
    spike(c, k, p, PEN.emphasis);
    if (p.pins > 0) {
      c.globalAlpha = p.fade * p.pins;
      const r = 2.5 * k;
      for (const side of [-1, 1]) c.drawImage(proline, side * (D + 0.6) * k - r, HANDLE * k + 1.4 * k - r, 2 * r, 2 * r);
    }
    c.restore();

    if (p.tipAbAlpha > 0) {
      const ease = 1 - p.tipAb;
      antibody(c, cx + 36 * k * ease, vy + (64 + 12 * Math.cos(0.61) + 14 * ease) * k, 0, k, p.fade * p.tipAbAlpha);
    }
    if (p.spearAb > 0) {
      const ease = 1 - p.spearAb;
      const spearX = cx - D * k;
      antibody(c, spearX + (11 + 34 * ease) * k, vy + (22 + 26 * ease) * k, -Math.PI / 2, k, p.fade * Math.min(1, p.spearAb * 2.5));
    }

    // Arrows while the spear pulls the two membranes towards each other.
    if (step === 2 && p.pull > 0.05) {
      c.globalAlpha = p.fade * Math.min(1, p.pull * 3);
      const ax = cx - 20 * k;
      const vTop = vy - (R * k - Math.sqrt((R * k) ** 2 - (20 * k) ** 2));
      arrow(c, ax, vTop + 5 * k, ax, vTop + 15 * k, C.inkSoft);
      const mTop = membraneY(ax);
      arrow(c, ax, mTop - 5 * k, ax, mTop - 15 * k, C.inkSoft);
    }
    c.globalAlpha = p.fade;

    // Labels for what the current step's narration names.
    const halo = C.paper;
    if (p.swing < 0.05 && step !== 3) {
      label(c, tr("刺突蛋白", "Spike protein"), cx + 5 * k, vy + 9 * k, { weight: 600, halo });
      if (step < 2 || step === LAST) label(c, tr("尖端", "Tip"), cx - 21 * k, vy + 64 * k, { align: "right", weight: 600, halo });
    }
    if (step === 1 && p.tipAb > 0.9) label(c, tr("抗体", "Antibody"), cx + 13 * k, vy + 84 * k, { weight: 600, halo });
    if ((step === 2 || step === 3) && p.swing > 0.95) label(c, tr("长矛", "Spear"), cx - 6 * k, vy + 52 * k, { align: "right", weight: 600, halo });
    if (step === 3 && p.spearAb > 0.9) label(c, tr("抗体", "Antibody"), cx + 13 * k, vy + 8 * k, { weight: 600, halo });
    if (p.pins > 0.6) {
      const hx = cx + (D + 3) * k, hy = vy + (HANDLE + 1.4) * k;
      line(c, `M${hx} ${hy}L${cx + 24 * k} ${hy}`, C.inkSoft, 1);
      label(c, tr("两个脯氨酸", "Two prolines"), cx + 25 * k, hy, { weight: 600, halo });
    }
    c.restore();

    stepDots(c, step + 1, STEPS.length, w - 13 - (STEPS.length - 1) * 6, h - 15);
    const text = `${stepText(step + 1, STEPS.length)} · ${STEPS[step]}`;
    if (text !== last) out.textContent = last = text;
  }

  animateStep(ctl, () => time < STEP_S[step], dt => {
    time = Math.min(STEP_S[step], time + dt);
    draw();
  });
  go(0);
  back.dataset.action = "back";
  next.dataset.action = "advance";
  guide(el, (index, tick) => go(index, tick / 100));
}

// The head as two mirrored halves, in scene units: a neck at y = 18 widening to
// two lobes at y = 64 with the open tip between them.
const HALF = new Path2D("M0 17L-3 18C-14 22-21 34-20 46C-19.5 56-17 63-13 64.5C-9 65-6.5 61-5 57Q-2.5 53 0 53Z");
const HALF_CUTS = (() => {
  const d = new Path2D();
  for (let y = 20; y < 80; y += 1.6) {
    d.moveTo(-24, y);
    d.lineTo(-8, y - 9);
  }
  return d;
})();

/**
 * One spike drawn from its anchor (0, 0) towards +y, in pixels with k per unit.
 * The stalk's first strand runs to the hinge; the second is folded back up
 * beside it and swings out round the hinge into a straight spear.
 */
function spike(c: CanvasRenderingContext2D, k: number, p: Pose, width: number) {
  const ink = mix(C.ok, C.ink, 0.45);
  const edge = mix(C.ok, C.ink, 0.49);
  // Folded points back to the virus (-90 degrees); sprung points at the cell (90).
  const th = ((-90 + 180 * p.swing + p.wiggle) * Math.PI) / 180;
  const dir = [Math.cos(th), Math.sin(th)];
  const perp = [-Math.sin(th), Math.cos(th)];
  // Pulling shortens the spear along its length, which is straight down by then.
  const sy = (SPEAR - 2 * PULL * p.pull) / SPEAR;
  const pt = (x: number, y: number): [number, number] => [x * k, y * k * sy];
  const hinge = [0, HANDLE];
  const base = [hinge[0] + perp[0] * D, hinge[1] + perp[1] * D];
  const end = [base[0] + dir[0] * BLADE, base[1] + dir[1] * BLADE];
  const rod = new Path2D();
  rod.moveTo(...pt(-D, 0));
  rod.lineTo(...pt(-D, HANDLE));
  rod.lineTo(...pt(base[0], base[1]));
  rod.lineTo(...pt(end[0], end[1]));
  line(c, rod, ink, width);

  // The spear's point, hidden while folded inside the head.
  if (p.swing > 0.2) {
    const [ex, ey] = pt(end[0], end[1]);
    const len = 5 * k * p.swing, half = 2 * k * p.swing;
    const tip = new Path2D();
    tip.moveTo(ex + dir[0] * len, ey + dir[1] * len);
    tip.lineTo(ex - dir[1] * half, ey + dir[0] * half);
    tip.lineTo(ex + dir[1] * half, ey - dir[0] * half);
    tip.closePath();
    c.fillStyle = ink;
    c.fill(tip);
  }

  // The head: a light wash with an engraved edge, so the folded strand shows through.
  // As it opens, each half swings out round its side of the neck and fades.
  if (p.open >= 1) return;
  const ajar = p.open + Math.abs(p.wiggle) / 60;
  for (const side of [-1, 1]) {
    c.save();
    c.globalAlpha *= 1 - p.open;
    c.translate(side * 3 * k, 18 * k);
    c.rotate(-side * ajar * 0.7);
    c.translate(side * (ajar * 8 - 3) * k, (ajar * 6 - 18) * k);
    c.scale(-side * k, k);
    c.fillStyle = wash(C.ok, 0.34);
    c.fill(HALF);
    if (side < 0) hatch(c, HALF, HALF_CUTS, wash(edge, 0.55));
    c.lineWidth = 1.5 / k;
    c.strokeStyle = edge;
    c.stroke(HALF);
    c.restore();
  }
}

/** A Y-shaped antibody with its fork at (x, y), arms pointing up before rotation. */
function antibody(c: CanvasRenderingContext2D, x: number, y: number, rot: number, k: number, alpha: number) {
  if (alpha <= 0) return;
  const arm = 12 * k, stem = 14 * k, a = 0.61;
  const d = `M0 0L0 ${stem}M0 0L${-arm * Math.sin(a)} ${-arm * Math.cos(a)}M0 0L${arm * Math.sin(a)} ${-arm * Math.cos(a)}`;
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.rotate(rot);
  line(c, d, C.inkSoft, 2.4 * k + 1.6);
  line(c, d, C.machine, 2.4 * k);
  c.restore();
}
