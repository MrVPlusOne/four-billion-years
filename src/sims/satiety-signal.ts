// The fullness signal GLP-1 and the drugs built on it, one press per step, in
// two stages: the body's own signal first, then the drug. One stretch of blood
// runs left to right. Above it, gut-wall cells release the signal and a cell in
// the pancreas or brain carries the receptor; below it, the kidney's filter.
// The signal is a short chain of beads (amino acids) whose front two are the
// ones an enzyme in the blood snips off, after which it no longer fits the
// receptor and the small leftovers pass the filter. The drug has the second
// bead changed, so the enzyme can't cut, and an oily tail that clings to
// albumin, which is too big for the filter.
//
// Everything moves on one timeline: step i plays the time from i to i + 1, so
// the end of one step is exactly the start of the next and Back can jump to
// any held pose.

import { animateStep } from "./step-player";
import { C, FONT, PEN, button, css, easeInOut, guide, label, markRestart, type LabelOpts, mix, readout, reducedMotion, row, stage, stepDots, stepText, wash, whenSeen } from "./lib";
import { bloom, disc, grain, line, plate } from "./illustration";
import { proteinSurface } from "./protein-surface";
import { tr } from "../i18n";

/** Seconds each step takes to play. */
const DURATION = [3.4, 3.2, 6, 5, 4.6, 5.2, 6.5];
/** Beads in a signal chain: the first two are the ones the enzyme snips off. */
const BEADS = 5;
/** Where each kidney filter hole sits, as a fraction of the width. */
const HOLES = [0.62, 0.71, 0.8, 0.89];

interface Pose {
  x: number;
  y: number;
  /** Direction from the front bead towards the back of the chain. */
  a: number;
}
type P = (L: Layout) => Pose;
type Key<T> = [g: number, value: T];

interface Layout {
  w: number;
  h: number;
  /** Bead radius and spacing. */
  r: number;
  d: number;
  top: number;
  /** Bottom of the gut's inside (where the meal is). */
  lumen: number;
  /** The blood's upper and lower edges. */
  M: number;
  B: number;
  yv: (v: number) => number;
  /** Enzyme centres and the point between their blades where they cut. */
  E: { x: number; y: number }[];
  J: { x: number; y: number }[];
  bw: number;
  bh: number;
  /** The receptor's centre line and how far it reaches into the blood. */
  Rx: number;
  Rlow: number;
  /** Albumin half-width and half-height, and where each one is now. */
  ax: number;
  ay: number;
  alb: { x: number; y: number }[];
}

interface Chain {
  drug?: boolean;
  /** Pose of the front bead; after the cut, the body is beads 2 to 4 of this pose. */
  body: Key<P>[];
  /** The snipped-off front pair, from the moment of the cut (first key ATTACH). */
  head?: Key<P>[];
  alpha: Key<number>[];
  headAlpha?: Key<number>[];
  grey?: Key<number>[];
  tail?: Key<number>[];
}

const pt = (x: number, v: number, a = Math.PI): P => (L) => ({ x: x * L.w, y: L.yv(v), a });
const off = (p: P, dx: number, dy: number, da = 0): P => (L) => {
  const q = p(L);
  return { x: q.x + dx * L.d, y: q.y + dy * L.d, a: q.a + da };
};
/** The front bead seated at the top of the receptor's notch. */
const dock: P = (L) => ({ x: L.Rx, y: L.M + 0.3 * L.d + L.r, a: Math.PI / 2 });
/** Lying across enzyme i's blades with the cut between beads 2 and 3 at the blades' meeting point. */
const jaw = (i: number): P => (L) => ({ x: L.J[i].x + 1.5 * L.d, y: L.J[i].y, a: Math.PI });
/** Lying on albumin i, the oily tail tucked into it. */
const onAlb = (i: number): P => (L) => ({ x: L.alb[i].x + 2 * L.d, y: L.alb[i].y - L.ay - 0.35 * L.r, a: Math.PI });
/** Released from gut cell i, front first. */
const gut = (i: number): P => (L) => ({ x: L.w * (0.07 + 0.085 * (i + 0.5)) + 4, y: L.M - 2, a: -Math.PI / 2 });
/** A piece upright over kidney hole i (above) or through it (below). Heads are 2 beads, bodies 3. */
const hole = (i: number, below: boolean, head = false): P => (L) => {
  const lowest = head ? 0 : 2;
  const beads = head ? 2 : 3;
  const y = below ? L.B + 1.2 * L.d + (beads - 1) * L.d : L.B - 0.8 * L.d;
  return { x: HOLES[i] * L.w, y: y + lowest * L.d, a: -Math.PI / 2 };
};
const ATTACH: P = () => ({ x: 0, y: 0, a: 0 });

/** A piece goes into hole i at g, through by g + 0.1, then fades out in the kidney. */
function drain(i: number, g: number, head = false): { pos: Key<P>[]; fade: Key<number>[] } {
  return {
    pos: [[g, hole(i, false, head)], [g + 0.1, hole(i, true, head)]],
    fade: [[g + 0.06, 1], [g + 0.13, 0]],
  };
}

function chains(): Chain[] {
  // s2 and s4 are snipped by the first enzyme in step 3; s1 and s3 by the second in step 4.
  const s1d = drain(3, 3.52), s1h = drain(2, 3.66, true);
  const s2d = drain(1, 3.4), s2h = drain(0, 3.56, true);
  const s3d = drain(3, 3.78), s3h = drain(1, 3.72, true);
  const s4d = drain(0, 3.42), s4h = drain(2, 3.5, true);
  const fadeIn = (g: number): Key<number>[] => [[g, 0], [g + 0.1, 1]];
  return [
    {
      body: [[0.38, gut(1)], [0.95, pt(0.31, 1.22)], [1.05, pt(0.31, 1.22)], [1.75, dock], [2.02, dock], [2.2, pt(0.95, 1.22)],
        [3.04, pt(0.95, 1.22)], [3.14, jaw(1)], [3.2, jaw(1)], [3.3, off(jaw(1), -0.4, 0.8)], ...s1d.pos],
      head: [[3.2, ATTACH], [3.3, off(jaw(1), 0.9, -1.2, -0.5)], ...s1h.pos],
      alpha: [...fadeIn(0.38), ...s1d.fade],
      headAlpha: [[3.2, 1], ...s1h.fade],
      grey: [[3.2, 0], [3.26, 1]],
    },
    {
      body: [[0.46, gut(0)], [1.0, pt(0.2, 1.47)], [1.85, pt(0.34, 1.44)], [2.12, pt(0.34, 1.44)], [2.28, jaw(0)], [2.34, jaw(0)],
        [2.48, off(jaw(0), 0.3, 0.3)], [2.7, off(dock, 0, -0.35)], [2.76, off(dock, 0, 0.2)], [2.8, off(dock, 0, -0.25)], [2.9, off(dock, 0, 0.9)],
        ...s2d.pos],
      head: [[2.34, ATTACH], [2.48, off(jaw(0), -1.2, -2.2, -0.5)], ...s2h.pos],
      alpha: [...fadeIn(0.46), ...s2d.fade],
      headAlpha: [[2.34, 1], ...s2h.fade],
      grey: [[2.34, 0], [2.4, 1]],
    },
    {
      body: [[0.54, gut(2)], [1.0, pt(0.5, 1.6)], [1.9, pt(0.8, 1.86)], [3.22, pt(0.8, 1.86)], [3.34, jaw(1)], [3.39, jaw(1)],
        [3.5, off(jaw(1), -0.6, 0.6)], ...s3d.pos],
      head: [[3.39, ATTACH], [3.5, off(jaw(1), 0.8, -1.4, 0.6)], ...s3h.pos],
      alpha: [...fadeIn(0.54), ...s3d.fade],
      headAlpha: [[3.39, 1], ...s3h.fade],
      grey: [[3.39, 0], [3.45, 1]],
    },
    {
      body: [[0.62, gut(3)], [1.0, pt(0.28, 1.8)], [1.9, pt(0.36, 1.82)], [2.5, pt(0.36, 1.82)], [2.62, jaw(0)], [2.66, jaw(0)],
        [2.8, off(jaw(0), -1.2, 1.6, 0.25)], ...s4d.pos],
      head: [[2.66, ATTACH], [2.8, off(jaw(0), 2.2, 2.7, 0.4)], ...s4h.pos],
      alpha: [...fadeIn(0.62), ...s4d.fade],
      headAlpha: [[2.66, 1], ...s4h.fade],
      grey: [[2.66, 0], [2.72, 1]],
    },
    // The drug: d1 meets the enzyme, then visits the receptor in the last step; d2 stays with its albumin until the end.
    {
      drug: true,
      body: [[4.06, pt(0.07, 1.4)], [4.36, pt(0.3, 1.42)], [4.48, jaw(0)], [5.24, jaw(0)], [5.46, onAlb(0)], [6.26, onAlb(0)], [6.42, dock], [6.6, dock], [6.76, onAlb(0)]],
      alpha: [[4.06, 0], [4.14, 1]],
      tail: [[5.04, 0], [5.22, 1]],
    },
    {
      drug: true,
      body: [[4.1, pt(0.05, 1.8)], [4.42, pt(0.3, 1.82)], [5.26, pt(0.3, 1.82)], [5.48, onAlb(1)], [6.62, onAlb(1)], [6.9, dock]],
      alpha: [[4.1, 0], [4.18, 1]],
      tail: [[5.04, 0], [5.22, 1]],
    },
  ];
}

/** Albumin positions; the first rolls down onto the kidney filter and back up again. */
const LOW: P = (L) => ({ x: 0.75 * L.w, y: L.B - L.ay - 3, a: 0 });
const ALBUMIN: Key<P>[][] = [
  [[5, pt(0.7, 1.56)], [5.5, pt(0.7, 1.56)], [5.72, off(LOW, -2, 0)], [5.92, LOW], [6.04, LOW], [6.26, pt(0.7, 1.56)]],
  [[5, pt(0.22, 1.6)]],
];

const TRACKS = {
  foodIn: [[0, 0], [0.34, 1]] as Key<number>[],
  food: [[3, 1], [3.4, 0]] as Key<number>[],
  release: [[0.26, 0], [0.4, 1], [0.86, 1], [1, 0]] as Key<number>[],
  target: [[1, 0], [1.22, 1]] as Key<number>[],
  on: [[1.7, 0], [1.8, 1], [2.02, 1], [2.14, 0], [6.42, 0], [6.47, 1], [6.6, 1], [6.66, 0], [6.88, 0], [6.93, 1]] as Key<number>[],
  enzyme: [[2, 0], [2.12, 1]] as Key<number>[],
  jaw0: [[2.28, 0], [2.33, 1], [2.38, 0], [2.6, 0], [2.65, 1], [2.7, 0], [4.5, 0], [4.56, 0.45], [4.6, 0], [4.65, 0.45], [4.7, 0]] as Key<number>[],
  jaw1: [[3.14, 0], [3.19, 1], [3.24, 0], [3.34, 0], [3.38, 1], [3.43, 0]] as Key<number>[],
  noFit: [[2.84, 0], [2.9, 1], [3, 1], [3.06, 0]] as Key<number>[],
  clock: [[2, 0], [2.1, 1], [4, 1], [4.12, 0]] as Key<number>[],
  kidney: [[3, 0], [3.14, 1]] as Key<number>[],
  drugName: [[4.14, 0], [4.24, 1], [5, 1], [5.08, 0]] as Key<number>[],
  changed: [[4.3, 0], [4.38, 1], [5, 1], [5.08, 0]] as Key<number>[],
  noCut: [[4.6, 0], [4.66, 1], [5, 1], [5.08, 0]] as Key<number>[],
  albumin: [[5, 0], [5.12, 1]] as Key<number>[],
  tooBig: [[5.86, 0], [5.92, 1], [6, 1], [6.08, 0]] as Key<number>[],
  week: [[6, 0], [6.08, 1]] as Key<number>[],
};

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.54, 400, () => { art = paint(); draw(); }, 0.93);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => go(step - 1, 1));
  const next = button(ctl, "", () => go(step === STEPS.length - 1 ? 0 : step + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const STEPS = [
    {
      title: tr("饭到了肠子", "A meal arrives"),
      say: tr("一顿饭进了肠子，肠壁上的一些细胞往血里放出一种信号分子：GLP-1。",
        "A meal reaches the gut, and some cells in the gut wall release a signal molecule, GLP-1, into the blood."),
    },
    {
      title: tr("扣上受体", "It fits a receptor"),
      say: tr("它随血流到胰腺和大脑，扣在那里细胞的受体上，报告“吃的到了”。",
        "The blood carries it to the pancreas and the brain, where it fits receptors on the cells and reports \"food has arrived\"."),
    },
    {
      title: tr("被剪掉一头", "Snipped"),
      say: tr("血里有一种酶，专门把它最前头的两个氨基酸剪掉。剪过的信号扣不上受体了；两分钟左右，血里的这种信号就少掉一半。",
        "An enzyme in the blood snips the first two amino acids off its front end. The snipped signal no longer fits the receptor; within about two minutes, half of the signal in the blood is gone."),
    },
    {
      title: tr("被肾脏滤走", "Filtered out"),
      say: tr("剩下的碎片很小，肾脏一过滤，就把它们从血里清走了。饭吃完了，信号也就很快没了。",
        "What's left is small, and the kidneys filter it out of the blood. Once the meal is over, the signal soon fades."),
    },
    {
      title: tr("药：剪不动", "The drug: can't be cut"),
      say: tr("药（比如司美格鲁肽）在剪口那儿换了一个氨基酸，酶就剪不动了。",
        "The drug (semaglutide, for example) has one amino acid changed at the snip site, so the enzyme can't cut."),
    },
    {
      title: tr("药：贴上白蛋白", "The drug: clings to albumin"),
      say: tr("它还挂着一条油性的尾巴，贴在白蛋白上。白蛋白是血里最多的蛋白质，个头大，肾脏滤不出去。",
        "It also carries an oily tail that clings to albumin, the most plentiful protein in the blood and too large for the kidneys to filter out."),
    },
    {
      title: tr("药：一传一星期", "The drug: a week of signal"),
      say: tr("它时不时从白蛋白上脱开，扣一下受体，再贴回去。一针下去，“吃的到了”能一直传上一个星期。",
        "Now and then it lets go, fits a receptor, then clings on again. One shot keeps reporting \"food has arrived\" for a week."),
    },
  ];

  const CHAINS = chains();
  const cellInk = css("--cell");
  const wallInk = mix(cellInk, C.ink, 0.38);
  const pale = mix(C.membrane, C.paper, 0.5);
  const stamps = {
    front: disc(C.membrane),
    rest: disc(pale),
    grey: disc(C.dead),
    changed: disc(C.ok),
    oil: disc(C.oil, "hatched"),
  };

  let step = 0;
  let g = 0;
  let started = still;
  let last = "";
  let art = paint();

  function go(i: number, progress = still ? 1 : 0) {
    if (i < 0) return;
    step = i;
    g = i + progress;
    started = true;
    back.disabled = step === 0;
    next.textContent = step === STEPS.length - 1 ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, step === STEPS.length - 1);
    draw();
  }

  function layout(): Layout {
    const { w, h } = s;
    const r = Math.max(5, Math.min(8.4, w * 0.0172));
    const d = 2 * r + 2;
    const top = 34;
    const M = top + Math.max(66, Math.min(90, (h - top) * 0.21));
    const B = M + (h - top) * 0.47;
    const lumen = top + Math.min(26, (M - top) * 0.34);
    const yv = (v: number) => v < 1 ? top + v * (M - top) : v < 2 ? M + (v - 1) * (B - M) : B + (v - 2) * (h - 10 - B);
    const bw = 3.4 * d, bh = 2.2 * d;
    const E = [{ x: 0.44 * w, y: yv(1.62) }, { x: 0.86 * w, y: yv(1.56) }];
    const J = E.map((e) => ({ x: e.x, y: e.y - bh / 2 - 1.15 * d }));
    const ax = Math.max(30, Math.min(54, w * 0.085));
    const L: Layout = { w, h, r, d, top, lumen, M, B, yv, E, J, bw, bh, Rx: 0.7 * w, Rlow: M + 2.3 * d, ax, ay: ax * 0.6, alb: [] };
    L.alb = ALBUMIN.map((t) => position(t, g, L));
    return L;
  }

  /** The still parts, painted once per size: gut, blood, target cell, kidney, enzyme and albumin bodies. */
  function paint() {
    const L = layout();
    const { w, h, M, B, top, lumen } = L;
    const scene = plate(w, h, (c) => {
      // Blood: a stretch of vessel, open at both ends.
      c.fillStyle = C.water;
      c.fillRect(10, M, w - 20, B - M);
      // Gut wall: four cells, the meal above them.
      const gx1 = 0.42 * w;
      c.fillStyle = wash(C.dead, 0.12);
      c.fillRect(10, top + 2, gx1 - 10, lumen - top - 2);
      const cells = new Path2D();
      const cw = (gx1 - 10) / 4;
      for (let i = 0; i < 4; i++) cells.roundRect(10 + i * cw + 1, lumen + 1, cw - 2, M - lumen - 3, 6);
      c.save();
      c.clip(cells);
      bloom(c, 10 + (gx1 - 10) * 0.45, (lumen + M) / 2, gx1 * 0.6, (M - lumen) * 0.8, cellInk, 0.7, 11);
      bloom(c, 10 + (gx1 - 10) * 0.8, M - 6, gx1 * 0.3, (M - lumen) * 0.5, wallInk, 0.25, 5);
      grain(c, cells, 0.4);
      c.restore();
      line(c, cells, wallInk, 1.2);
      // Vessel walls where nothing else borders the blood.
      c.strokeStyle = wallInk;
      c.lineWidth = PEN.emphasis;
      c.beginPath();
      c.moveTo(gx1 + 3, M);
      c.lineTo(0.56 * w - 3, M);
      c.moveTo(10, B);
      c.lineTo(0.57 * w, B);
      c.stroke();
    });
    const target = plate(w, h, (c) => {
      const x0 = 0.56 * w, x1 = w - 10;
      const body = new Path2D();
      body.roundRect(x0, top + 2, x1 - x0, L.M - top + 4, [10, 10, 0, 0]);
      c.save();
      c.clip(body);
      bloom(c, (x0 + x1) / 2, (top + L.M) / 2, (x1 - x0) * 0.6, (L.M - top) * 0.75, cellInk, 0.62, 23);
      bloom(c, x1 - 20, top + 14, (x1 - x0) * 0.35, (L.M - top) * 0.4, C.paper, 0.5, 7);
      grain(c, body, 0.35);
      c.restore();
      // The cell's membrane, facing the blood.
      c.strokeStyle = C.membrane;
      c.lineWidth = 1.6;
      for (const dy of [-2, 2]) {
        c.beginPath();
        c.moveTo(x0, L.M + dy);
        c.lineTo(x1, L.M + dy);
        c.stroke();
      }
      // The receptor spans the membrane; its notch fits the signal's front two beads.
      const { Rx, d, r } = L;
      const half = 1.15 * d, nh = r + 1.5;
      const rec = new Path2D();
      const y0 = L.M - 9, y1 = L.Rlow, yn = y1 - 2 * d - 1;
      rec.moveTo(Rx - half + 5, y0);
      rec.lineTo(Rx + half - 5, y0);
      rec.quadraticCurveTo(Rx + half, y0, Rx + half, y0 + 5);
      rec.lineTo(Rx + half, y1 - 4);
      rec.quadraticCurveTo(Rx + half, y1, Rx + half - 4, y1);
      rec.lineTo(Rx + nh, y1);
      rec.lineTo(Rx + nh, yn + nh);
      rec.arc(Rx, yn + nh, nh, 0, Math.PI, true);
      rec.lineTo(Rx - nh, y1);
      rec.lineTo(Rx - half + 4, y1);
      rec.quadraticCurveTo(Rx - half, y1, Rx - half, y1 - 4);
      rec.lineTo(Rx - half, y0 + 5);
      rec.quadraticCurveTo(Rx - half, y0, Rx - half + 5, y0);
      rec.closePath();
      c.fillStyle = mix(C.machine, C.paper, 0.45);
      c.fill(rec);
      c.save();
      c.clip(rec);
      bloom(c, Rx + half * 0.5, y1, half, (y1 - y0) * 0.6, C.machine, 0.5, 31);
      c.restore();
      line(c, rec, mix(C.machine, C.ink, 0.6), PEN.contour);
    });
    const kidney = plate(w, h, (c) => {
      const x0 = 0.57 * w, x1 = w - 10;
      const area = new Path2D();
      area.roundRect(x0, B, x1 - x0, Math.min(h - 10 - B, 70), [0, 0, 10, 10]);
      c.save();
      c.clip(area);
      bloom(c, (x0 + x1) / 2, B + 10, (x1 - x0) * 0.6, 50, cellInk, 0.5, 41);
      grain(c, area, 0.3);
      c.restore();
      // The filter: a wall with holes just wide enough for a small piece upright.
      const gap = L.r + 3.5;
      c.strokeStyle = wallInk;
      c.lineWidth = 4;
      c.beginPath();
      let x = x0;
      for (const f of HOLES) {
        c.moveTo(x, B);
        c.lineTo(f * w - gap, B);
        x = f * w + gap;
      }
      c.moveTo(x, B);
      c.lineTo(x1, B);
      c.stroke();
    });
    const enzyme = proteinSurface(L.bw, L.bh, [
      [L.bw * 0.5, L.bh * 0.55, L.bw * 0.4, L.bh * 0.38], [L.bw * 0.26, L.bh * 0.45, L.bw * 0.22, L.bh * 0.3],
      [L.bw * 0.74, L.bh * 0.48, L.bw * 0.22, L.bh * 0.3],
    ]);
    const albumin = proteinSurface(2 * L.ax, 2 * L.ay, [
      [L.ax, L.ay, L.ax * 0.9, L.ay * 0.82], [L.ax * 0.55, L.ay * 0.75, L.ax * 0.5, L.ay * 0.6],
      [L.ax * 1.45, L.ay * 0.8, L.ax * 0.5, L.ay * 0.65], [L.ax * 1.05, L.ay * 1.35, L.ax * 0.6, L.ay * 0.55],
    ], mix(C.machine, C.paper, 0.25));
    return { scene, target, kidney, enzyme, albumin };
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const L = layout();
    const { d, M, B, top } = L;
    const small = w < 360;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    c.drawImage(art.scene, 0, 0, w, h);

    const at = (t: Key<number>[]) => value(t, g);
    const target = at(TRACKS.target);
    const kidney = at(TRACKS.kidney);
    c.globalAlpha = target;
    c.drawImage(art.target, 0, 0, w, h);
    c.globalAlpha = kidney;
    c.drawImage(art.kidney, 0, 0, w, h);
    c.globalAlpha = 1;

    // The meal slides into the gut and is gone by the time the signal fades.
    const gx1 = 0.42 * w;
    const food = at(TRACKS.food);
    if (food > 0.01) {
      c.save();
      c.beginPath();
      c.rect(10, top + 2, gx1 - 10, L.lumen - top - 2);
      c.clip();
      c.globalAlpha = food;
      const slide = (1 - at(TRACKS.foodIn)) * gx1;
      const ly = (top + L.lumen) / 2 + 1;
      for (const [fx, fr] of [[0.6, 1], [0.75, 0.8], [0.88, 1.1]]) {
        c.beginPath();
        c.ellipse(fx * gx1 - slide, ly, fr * 0.9 * d, fr * 0.42 * (L.lumen - top), 0, 0, Math.PI * 2);
        c.fillStyle = mix(C.dead, C.paper, 0.25);
        c.fill();
        c.strokeStyle = mix(C.dead, C.ink, 0.45);
        c.lineWidth = 1.2;
        c.stroke();
      }
      c.restore();
      if (g > 0.3) tag(c, tr("一顿饭", "A meal"), 16, ly, { weight: 600, alpha: food });
    }
    const release = at(TRACKS.release);
    if (release > 0.01) {
      // Granules inside the releasing cells, waiting to go out.
      c.globalAlpha = release;
      const cw = (gx1 - 10) / 4;
      for (let i = 0; i < 4; i++) for (const [fx, fy] of [[0.35, 0.55], [0.6, 0.7], [0.5, 0.35]]) {
        c.beginPath();
        c.arc(10 + (i + fx) * cw, L.lumen + fy * (M - L.lumen), 2, 0, Math.PI * 2);
        c.fillStyle = C.membrane;
        c.fill();
      }
      c.globalAlpha = 1;
    }
    if (g > 0.3) tag(c, tr("肠壁", "Gut wall"), 16, L.lumen + 12, { size: 11, weight: 600, color: C.inkSoft });
    if (g > 0.3 && (!small || g < 4.1)) tag(c, tr("血 →", "Blood →"), 16, B - 11, { size: 12, weight: 600, color: C.inkSoft, halo: C.water });

    if (target > 0.01) {
      tag(c, tr("胰腺或大脑的细胞", "Pancreas or brain cell"), 0.56 * w + 9, top + 15, { size: 11, weight: 600, color: C.inkSoft, halo: false, alpha: target });
      const offset = 1.15 * d + 5, rightSide = small && g > 4.1;
      tag(c, tr("受体", "Receptor"), L.Rx + (rightSide ? offset : -offset), M + 1.3 * d,
        { align: rightSide ? "left" : "right", size: small ? 11 : 12, alpha: target, halo: C.water });
    }
    const on = at(TRACKS.on);
    if (on > 0.01) {
      c.globalAlpha = on;
      c.strokeStyle = C.membrane;
      c.lineWidth = 1.5;
      for (const k of [0, 1]) {
        c.beginPath();
        c.arc(L.Rx, M - 9, 6 + 5 * k, -Math.PI * 0.8, -Math.PI * 0.2);
        c.stroke();
      }
      c.globalAlpha = 1;
      tag(c, tr("“吃的到了”", "“Food has arrived”"), Math.min(L.Rx, w - 14 - textWidth(c, tr("“吃的到了”", "“Food has arrived”"), 12) / 2), M - 27, { align: "center", weight: 600, alpha: on, halo: false });
    }
    if (kidney > 0.01) {
      tag(c, tr("肾脏的滤网", "Kidney filter"), w - 18, B + 1.8 * d + 6, { align: "right", size: 12, weight: 600, color: C.inkSoft, halo: false, alpha: kidney });
    }

    // Albumin, the big protein of the blood.
    const alb = at(TRACKS.albumin);
    if (alb > 0.01) {
      c.globalAlpha = alb;
      for (const a of L.alb) c.drawImage(art.albumin, a.x - L.ax, a.y - L.ay, 2 * L.ax, 2 * L.ay);
      c.globalAlpha = 1;
      tag(c, tr("白蛋白", "Albumin"), L.alb[1].x, L.alb[1].y + L.ay + 9, { align: "center", weight: 600, alpha: alb, halo: C.water });
    }

    // The snipping enzymes: a body with two blades that close like scissors.
    const enz = at(TRACKS.enzyme);
    if (enz > 0.01) {
      c.globalAlpha = enz;
      L.E.forEach((e, i) => {
        c.drawImage(art.enzyme, e.x - L.bw / 2, e.y - L.bh / 2, L.bw, L.bh);
        blades(c, e.x, e.y - L.bh / 2 + 3, 1.45 * d, value(i ? TRACKS.jaw1 : TRACKS.jaw0, g));
      });
      c.globalAlpha = 1;
      tag(c, tr("酶", "Enzyme"), L.E[0].x, L.E[0].y + L.bh / 2 + 9, { align: "center", weight: 600, alpha: enz, halo: C.water });
    }

    // The signal chains and the drug.
    const poses = CHAINS.map((ch) => drawChain(c, ch, L));

    // Labels that follow a molecule.
    const s2 = poses[1].body;
    if (g > 0.85 && g < 2.2) {
      const k = Math.min(1, (g - 0.85) / 0.1, (2.2 - g) / 0.1);
      tag(c, "GLP-1", s2.x - 2 * d, s2.y - 1.5 * d, { align: "center", weight: 600, alpha: k, halo: C.water });
    }
    const noFit = at(TRACKS.noFit);
    if (noFit > 0.01) tag(c, tr("扣不上", "Won't fit"), L.Rx - 0.9 * d, poses[1].body.y + 2 * d, { align: "right", weight: 600, alpha: noFit, halo: C.water });
    const drugName = at(TRACKS.drugName);
    if (drugName > 0.01) tag(c, tr("司美格鲁肽", "Semaglutide"), poses[5].body.x - 2 * d, poses[5].body.y - 1.5 * d, { align: "center", weight: 600, alpha: drugName, halo: C.water });
    const changed = at(TRACKS.changed);
    if (changed > 0.01) {
      const p = poses[4].body;
      tag(c, tr("换了一个", "One changed"), p.x - d + 0.6 * L.r, p.y - 1.5 * d, { align: "right", weight: 600, alpha: changed, halo: C.water });
    }
    const noCut = at(TRACKS.noCut);
    if (noCut > 0.01) tag(c, tr("剪不动", "Can't cut"), L.E[0].x + L.bw / 2 + 6, L.E[0].y, { weight: 600, alpha: noCut, halo: C.water });
    const tail = value(CHAINS[5].tail!, g);
    if (tail > 0.5 && g < 6.08) {
      const p = poses[5].body;
      tag(c, tr("油性尾巴", "Oily tail"), p.x - 3 * d + 0.9 * d, p.y + 1.6 * d + (g > 5.3 ? -0.2 * d : 0), { size: 11, weight: 600, alpha: Math.min(1, (tail - 0.5) * 4, (6.08 - g) / 0.08), halo: C.water });
    }
    const tooBig = at(TRACKS.tooBig);
    if (tooBig > 0.01) tag(c, tr("太大，滤不过去", "Too big to filter"), small ? 14 : L.alb[0].x - L.ax - 4, small ? B + 21 : B - L.ay * 0.6,
      { align: small ? "left" : "right", weight: 600, alpha: tooBig, halo: C.water });

    // Below the blood: a clock for the body's signal, a week for the drug.
    const clock = at(TRACKS.clock);
    if (clock > 0.01) drawClock(c, 26, B + 30, small, clock, Math.max(0, Math.min(1, (g - 2.1) / 0.8)));
    const week = at(TRACKS.week);
    if (week > 0.01) drawWeek(c, 16, B + 24, week, Math.max(0, Math.min(1, (g - 6.08) / 0.88)));

    c.globalAlpha = 1;
    const heading = STEPS[step].title;
    const size = Math.min(15, 15 * (w - 110) / textWidth(c, heading, 15));
    tag(c, heading, 13, 18, { weight: 600, size, halo: false });
    stepDots(c, step + 1, STEPS.length, w - 13 - 3 * 12, 18);

    const text = `${stepText(step + 1, STEPS.length)} · ${STEPS[step].say}`;
    if (text !== last) out.textContent = last = text;
  }

  /** Draws one chain at the current time and returns where its body and head are. */
  function drawChain(c: CanvasRenderingContext2D, ch: Chain, L: Layout) {
    const body = position(ch.body, g, L);
    const alpha = value(ch.alpha, g);
    const cut = ch.head !== undefined && g >= ch.head[0][0];
    const head = cut ? position(ch.head!, g, L, body) : body;
    const headAlpha = cut && ch.headAlpha ? value(ch.headAlpha, g) : alpha;
    const grey = ch.grey ? value(ch.grey, g) : 0;
    const { d, r } = L;
    const bead = (p: Pose, i: number) => ({ x: p.x + i * d * Math.cos(p.a), y: p.y + i * d * Math.sin(p.a) });
    const at = Array.from({ length: BEADS }, (_, i) => (i < 2 ? bead(head, i) : bead(body, i)));
    const tail = ch.tail ? value(ch.tail, g) : 0;
    if (tail > 0.01 && alpha > 0.01) drawTail(c, at[3], body.a - Math.PI / 2, tail * 1.7 * d, alpha, L);
    // Bonds, then beads; the snipped pair has no bond to the rest.
    c.strokeStyle = C.inkSoft;
    c.lineWidth = 1.4;
    for (let i = 0; i < BEADS - 1; i++) {
      if (cut && i === 1) continue;
      const a = i < 2 && cut ? headAlpha : alpha;
      if (a < 0.01) continue;
      c.globalAlpha = a;
      c.beginPath();
      c.moveTo(at[i].x, at[i].y);
      c.lineTo(at[i + 1].x, at[i + 1].y);
      c.stroke();
    }
    for (let i = 0; i < BEADS; i++) {
      const a = i < 2 ? headAlpha : alpha;
      if (a < 0.01) continue;
      const live = ch.drug && i === 1 ? stamps.changed : i < 2 ? stamps.front : stamps.rest;
      const size = 2 * r + 1;
      c.globalAlpha = a * (1 - grey);
      c.drawImage(live, at[i].x - size / 2, at[i].y - size / 2, size, size);
      if (grey > 0.01) {
        c.globalAlpha = a * grey;
        c.drawImage(stamps.grey, at[i].x - size / 2, at[i].y - size / 2, size, size);
      }
    }
    c.globalAlpha = 1;
    return { body, head };
  }

  function drawTail(c: CanvasRenderingContext2D, from: { x: number; y: number }, a: number, len: number, alpha: number, L: Layout) {
    const ux = Math.cos(a), uy = Math.sin(a);
    c.globalAlpha = alpha;
    c.strokeStyle = mix(C.oil, C.ink, 0.25);
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(from.x, from.y);
    const n = 5;
    for (let k = 1; k <= n; k++) {
      const t = (k / n) * len, side = k === n ? 0 : (k % 2 ? 1 : -1) * 0.22 * L.d;
      c.lineTo(from.x + ux * t - uy * side, from.y + uy * t + ux * side);
    }
    c.stroke();
    const size = 1.6 * L.r + 2;
    c.drawImage(stamps.oil, from.x + ux * len - size / 2, from.y + uy * len - size / 2, size, size);
    c.globalAlpha = 1;
  }

  animateStep(ctl, () => started && g < step + 1, dt => {
    g = Math.min(step + 1, g + dt / DURATION[step]);
    draw();
  });
  go(0);
  back.dataset.action = "back";
  next.dataset.action = "advance";
  guide(el, (index, tick) => go(index, tick / 100));
  started = still;
  if (!still) whenSeen(host, () => (started = true));
}

/** The value of a track at time g, eased between keys. */
function value(track: Key<number>[], g: number): number {
  const [a, b, k] = segment(track, g);
  return a + (b - a) * k;
}

/** A pose track at time g; ATTACH in the first key stands for `attached`. */
function position(track: Key<P>[], g: number, L: Layout, attached?: Pose): Pose {
  const resolve = (p: P) => (p === ATTACH ? attached! : p(L));
  const [pa, pb, k] = segment(track, g);
  const a = resolve(pa), b = pa === pb ? a : resolve(pb);
  let da = b.a - a.a;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: a.a + da * k };
}

function segment<T>(track: Key<T>[], g: number): [T, T, number] {
  if (g <= track[0][0]) return [track[0][1], track[0][1], 0];
  for (let i = 1; i < track.length; i++) {
    if (g < track[i][0]) {
      const [t0, a] = track[i - 1];
      const [t1, b] = track[i];
      return [a, b, easeInOut((g - t0) / (t1 - t0))];
    }
  }
  const v = track[track.length - 1][1];
  return [v, v, 0];
}

/** A course label that can fade: `alpha` multiplies the current opacity. */
function tag(c: CanvasRenderingContext2D, text: string, x: number, y: number, o: LabelOpts & { alpha?: number } = {}) {
  const alpha = o.alpha ?? 1;
  if (alpha < 0.01) return;
  const before = c.globalAlpha;
  c.globalAlpha = before * Math.min(1, alpha);
  label(c, text, x, y, o);
  c.globalAlpha = before;
}

function textWidth(c: CanvasRenderingContext2D, text: string, size: number) {
  c.save();
  c.font = `600 ${size}px ${FONT}`;
  const w = c.measureText(text).width;
  c.restore();
  return w;
}

/** Two blades hinged at (x, y), pointing up; `closed` 0 is wide open, 1 meets in the middle. */
function blades(c: CanvasRenderingContext2D, x: number, y: number, len: number, closed: number) {
  const spread = 0.04 + 0.58 * (1 - closed);
  for (const side of [-1, 1]) {
    const a = -Math.PI / 2 + side * spread;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const blade = new Path2D();
    blade.moveTo(0, 0);
    blade.quadraticCurveTo(len * 0.45, -side * len * 0.2, len, 0);
    blade.quadraticCurveTo(len * 0.5, side * len * 0.06, 0, 0);
    c.fillStyle = mix(C.machine, C.paper, 0.3);
    c.fill(blade);
    c.strokeStyle = mix(C.machine, C.ink, 0.6);
    c.lineWidth = 1.2;
    c.stroke(blade);
    c.restore();
  }
}

/** A small clock whose hand sweeps once as `run` goes from 0 to 1, with the half-life beside it. */
function drawClock(c: CanvasRenderingContext2D, x: number, y: number, small: boolean, alpha: number, run: number) {
  const before = c.globalAlpha;
  c.globalAlpha = alpha;
  const R = 13;
  c.beginPath();
  c.arc(x, y, R, 0, Math.PI * 2);
  c.fillStyle = C.card;
  c.fill();
  if (run > 0) {
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, R - 2, -Math.PI / 2, -Math.PI / 2 + run * Math.PI * 2);
    c.closePath();
    c.fillStyle = wash(C.membrane, 0.22);
    c.fill();
  }
  c.beginPath();
  c.arc(x, y, R, 0, Math.PI * 2);
  c.strokeStyle = C.inkSoft;
  c.lineWidth = PEN.contour;
  c.stroke();
  const a = -Math.PI / 2 + run * Math.PI * 2;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + Math.cos(a) * (R - 4), y + Math.sin(a) * (R - 4));
  c.lineWidth = 2;
  c.stroke();
  c.globalAlpha = before;
  tag(c, tr("约 2 分钟少一半", small ? "2 min · half left" : "About 2 min: half gone"), x + R + 8, y, { size: 14, weight: 600, alpha, halo: false });
}

/** Seven days, filling one by one as `run` goes from 0 to 1. */
function drawWeek(c: CanvasRenderingContext2D, x: number, y: number, alpha: number, run: number) {
  tag(c, tr("一针，约一个星期", "One shot: about a week"), x, y, { size: 14, weight: 600, alpha, halo: false });
  const before = c.globalAlpha;
  c.globalAlpha = alpha;
  const size = 14, gap = 4;
  for (let i = 0; i < 7; i++) {
    const bx = x + i * (size + gap), by = y + 13;
    const fillK = Math.max(0, Math.min(1, run * 7 - i));
    c.fillStyle = C.card;
    c.fillRect(bx, by, size, size);
    if (fillK > 0) {
      c.fillStyle = wash(C.membrane, 0.65 * fillK);
      c.fillRect(bx, by, size, size);
    }
    c.strokeStyle = C.inkSoft;
    c.lineWidth = 1;
    c.strokeRect(bx + 0.5, by + 0.5, size - 1, size - 1);
  }
  c.globalAlpha = before;
}
