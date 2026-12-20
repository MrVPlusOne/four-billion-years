// A paper puzzle with four illustrated poses. Water favours extra contacts
// between oily beads, so a chain folds into whichever pose packs the most
// gold pairs together. Only the comparison with the drawing knows the target.
// Step through: design a chain straight from the pocket and fold it; then let
// "evolution" start from another chain, keep one change that helps, undo one
// that doesn't, and try every single-bead change at once to show it is stuck
// on a small peak; last, compare the two.
import { tr } from "../i18n";
import { bloom, disc, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { animate, button, C, easeInOut, label, legend, mix, readout, reducedMotion, row, stage, stepDots, stepText, markRestart } from "./lib";

const poses = ["RRRRDLLLLDRR", "RDLDLDRRRUUR", "DDRDRURDRUUU", "RDLDRDDLLLUR"];
const neighbours = [
  [[1, 10], [2, 9], [3, 8], [4, 7], [8, 13], [9, 12]],
  [[1, 4], [3, 12], [5, 8]],
  [[4, 7], [6, 9], [8, 11]],
  [[1, 4], [3, 6], [10, 13]],
];
const angle: Record<string, number> = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 };
const count = poses[0].length + 1;
const TARGET = 2;
/** Where each pose sits on the drawn hill: the target's peak, the nearby small peak, or the slope. */
const place = (pose: number) => pose === TARGET ? 0.76 : pose === 1 ? 0.26 : 0.16;

function contacts(pose: number, oil: number[]) {
  return neighbours[pose].filter(([a, b]) => oil.includes(a) && oil.includes(b));
}

/** The pose with the most gold pairs touching; a tie goes to the earlier pose. */
function inWater(oil: number[]) {
  const scores = poses.map((_, i) => contacts(i, oil).length);
  return scores.indexOf(Math.max(...scores));
}

/** How alike two poses are: the number of links pointing the same way. */
const likeness = (pose: number) => [...poses[pose]].filter((d, i) => d === poses[TARGET][i]).length;
const flip = (oil: number[], bead: number) => oil.includes(bead) ? oil.filter(i => i !== bead) : [...oil, bead];

// Every gold bead in the design touches another gold bead in the pocket.
const designed = [...new Set(neighbours[TARGET].flat())];
const start = [1, 3, 5, 8];
const helps = 12;
const climbed = flip(start, helps);
const fails = 13;
/** What swapping each bead of the climbed chain does: +1 closer, 0 the same, -1 further. */
const results = Array.from({ length: count }, (_, i) => Math.sign(likeness(inWater(flip(climbed, i + 1))) - likeness(inWater(climbed))));

interface Chain {
  colours: number[];
  pose: number;
  /** 0 is the loose zigzag, 1 the full fold. */
  folded: number;
  /** Beads coloured so far; the rest are drawn as empty rings. */
  painted: number;
  /** A bead circled for a swap, counted from 1; 0 for none. */
  ring?: number;
  /** Show each bead's swap result on it. */
  badges?: number;
}

interface Marker { at: number; text?: string }

interface Frame {
  target: Chain;
  water: Chain;
  markers: Marker[];
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 420, resize, 1.03);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => show(step - 1, true));
  const next = button(ctl, "", () => show(step === STEPS.length - 1 ? 0 : step + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const oil = disc(C.oil, "hatched"), water = disc(C.membrane, "open");
  const key = [
    { color: C.oil, stamp: oil, label: tr("怕水", "Water-shy") },
    { color: C.membrane, stamp: water, label: tr("亲水", "Water-loving") },
  ];
  const ink = mix(C.oil, C.ink, 0.5);
  const point = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
  const E = (t: number, a: number, d: number) => easeInOut((t - a) / d);
  const blank: Chain = { colours: [], pose: TARGET, folded: 0, painted: 0 };
  const plain = (pose: number): Chain => ({ colours: [], pose, folded: 1, painted: 0 });
  const full = (colours: number[], pose = inWater(colours)): Chain => ({ colours, pose, folded: 1, painted: count });

  /** Unfold to the zigzag, swap one bead's colour, fold into the new best pose. */
  function swap(from: number[], bead: number, t: number): { chain: Chain; at: number } {
    const to = flip(from, bead);
    const open = E(t, 0.15, 0.3), close = E(t, 0.5, 0.35);
    const colours = t < 0.5 ? from : to;
    const pose = inWater(colours);
    const at = place(inWater(from)) + (place(inWater(to)) - place(inWater(from))) * close;
    return { chain: { colours, pose, folded: t < 0.5 ? 1 - open : close, painted: count, ring: bead }, at };
  }

  const STEPS: { title: string; text: string; seconds: number; frame: (t: number) => Frame }[] = [
    {
      title: tr("想要的口袋", "The pocket we want"),
      text: tr("左边画着想要的形状：一个口袋。右边是还没上色的链子，13 颗珠子，松松地泡在水里。",
        "On the left is the shape we want: a pocket. On the right, the chain of 13 beads, not yet coloured, floats loose in water."),
      seconds: 0,
      frame: () => ({ target: plain(TARGET), water: blank, markers: [] }),
    },
    {
      title: tr("照着形状上色", "Colour from the shape"),
      text: tr("从形状倒推：在口袋里挨在一起的珠子，涂成怕水的金色；其余的涂成亲水的蓝色。",
        "Work back from the shape. Beads that touch inside the pocket become water-shy gold. The rest become water-loving blue."),
      seconds: 1.6,
      frame: t => {
        const painted = Math.floor(Math.min(1, t / 0.9) * count);
        return { target: { ...full(designed, TARGET), painted }, water: { ...blank, colours: designed, painted }, markers: [] };
      },
    },
    {
      title: tr("放进水里", "Into the water"),
      text: tr("金珠在水里往一起挤，链子折成了口袋，虚线连着碰到一起的金珠。下面这座山，越高表示折得越像，最高峰就是口袋。这一稿直接站在峰顶。",
        "In water the gold beads crowd together and the chain folds into the pocket. Dashes join the gold beads that meet. On the hill below, higher means a closer fit, and the top is the pocket itself. This design lands right on the summit."),
      seconds: 1.4,
      frame: t => ({
        target: full(designed, TARGET),
        water: { ...full(designed), folded: E(t, 0, 0.75) },
        markers: t > 0.8 ? [{ at: place(TARGET) }] : [],
      }),
    },
    {
      title: tr("换个办法：进化", "Another way: evolution"),
      text: tr("换个办法。进化不看图，只能从手头的链子出发。换一条新链子，只有四颗金珠。放进水里，它折成了别的样子，在山坡低处。",
        "Now another way. Evolution can't look at the drawing; it starts from whatever chain it has. Here is a new chain with only four gold beads. In water it folds into something else, low on the slope."),
      seconds: 2.4,
      frame: t => ({
        target: plain(TARGET),
        water: { ...full(start), folded: E(t, 0.35, 0.45) },
        markers: t > 0.85 ? [{ at: place(inWater(start)) }] : [],
      }),
    },
    {
      title: tr("这一颗换对了", "A change that helps"),
      text: tr("进化一次只换一颗。把圈出的这颗涂成金色，链子重新折，比刚才像口袋了一点，往山上走了一步。留下它。",
        "Evolution changes one bead at a time. The circled bead turns gold and the chain folds again, a little more like the pocket, a step up the hill. Keep it."),
      seconds: 2.2,
      frame: t => {
        const { chain, at } = swap(start, helps, t);
        return { target: plain(TARGET), water: chain, markers: [{ at }] };
      },
    },
    {
      title: tr("这一颗换坏了", "A change that doesn't"),
      text: tr("再换一颗。这回折得更不像了，往下滑。只肯往上走的进化不要它，退回原样。",
        "Change another bead. This time the fold is further off, downhill. Evolution that only climbs won't take it, so the chain goes back."),
      seconds: 3.6,
      frame: t => {
        const there = swap(climbed, fails, Math.min(1, t / 0.5));
        const back = swap(flip(climbed, fails), fails, Math.max(0, t - 0.55) / 0.45);
        const { chain, at } = t < 0.55 ? there : back;
        return { target: plain(TARGET), water: chain, markers: [{ at }] };
      },
    },
    {
      title: tr("每一颗都试一遍", "Try every bead"),
      text: tr(`13 颗挨个换一遍，珠子上标着结果：“=”折得一样，“↓”更不像。${results.filter(r => r === 0).length} 种一样，${results.filter(r => r < 0).length} 种更差，没有一种更像。这就是小山顶。`,
        `Swap each of the 13 beads in turn. Each bead shows the result: "=" folds the same, "↓" fits worse. ${results.filter(r => r === 0).length} stay the same, ${results.filter(r => r < 0).length} get worse, none get closer. This is a small peak.`),
      seconds: 2,
      frame: t => ({
        target: plain(TARGET),
        water: { ...full(climbed), badges: Math.floor(Math.min(1, t / 0.9) * count) },
        markers: [{ at: place(inWater(climbed)) }],
      }),
    },
    {
      title: tr("对着形状设计", "Designed from the shape"),
      text: tr("要到口袋那座高峰，得先连换好几颗，中途还要往下走。只看眼前的进化过不去。照着形状设计的那一稿（左边），一下就到了。",
        "To reach the pocket's peak, several beads must change together, going downhill on the way. Evolution that sees only the next step can't cross. The design drawn from the shape (left) got there at once."),
      seconds: 1,
      frame: t => ({
        target: { ...full(designed, TARGET), painted: Math.floor(Math.min(1, t / 0.6) * count) },
        water: full(climbed),
        markers: [
          { at: place(inWater(climbed)), text: tr("进化", "Evolution") },
          ...(t > 0.6 ? [{ at: place(TARGET), text: tr("设计", "Design") }] : []),
        ],
      }),
    },
  ];

  let step = 0;
  let progress = 1;
  let last = "";
  let base: HTMLCanvasElement;
  // Layout bands, set on resize: the two panels, the legend, then the hill.
  let panelTop = 0, panelBottom = 0, hillTop = 0;

  function show(i: number, jump = false) {
    step = i;
    progress = still || jump || !STEPS[i].seconds ? 1 : 0;
    back.disabled = i === 0;
    next.textContent = i === STEPS.length - 1 ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, i === STEPS.length - 1);
    draw();
  }

  const X = (v: number) => 15 + v * (s.w - 30);
  const Y = (v: number) => s.h - 16 - (s.h - 16 - hillTop - 34) * (0.53 * Math.exp(-((v - 0.26) ** 2) / 0.011) + Math.exp(-((v - 0.76) ** 2) / 0.016));
  function resize() {
    const { w, h } = s;
    panelTop = 32;
    hillTop = Math.round(h * 0.64);
    panelBottom = hillTop - 30;
    base = plate(w, h, c => {
      c.fillStyle = C.paper;
      c.fillRect(0, 0, w, h);
      const bath = new Path2D();
      bath.roundRect(w / 2 + 2, panelTop, w / 2 - 12, panelBottom - panelTop, 9);
      fill(c, bath, C.water);
      c.save();
      c.clip(bath);
      bloom(c, w * 0.8, panelBottom - 40, w * 0.2, 40, C.membrane, 0.09, 29);
      grain(c, bath, 0.16);
      c.restore();
      const centre = { align: "center", size: 12, weight: 600, halo: false } as const;
      label(c, tr("想要的形状", "Target shape"), w / 4, panelTop + 12, centre);
      label(c, tr("放进水里", "In water"), w * 0.75, panelTop + 12, centre);
      legend(c, key, 15, panelBottom + 14, w - 26, 12);
      c.fillStyle = C.line;
      c.fillRect(14, hillTop, w - 28, 1);
      label(c, tr("↑ 越高，折得越像", "↑ Higher means a closer fit"), 14, hillTop + 14, { weight: 600 });
      const ridge = new Path2D();
      for (let i = 0; i <= 144; i++) ridge.lineTo(X(i / 144), Y(i / 144));
      const hill = new Path2D(ridge);
      hill.lineTo(X(1), h - 11);
      hill.lineTo(X(0), h - 11);
      const dark = mix(C.ok, C.ink, 0.53);
      fill(c, hill, mix(C.paper, C.ok, 0.23));
      c.save();
      c.clip(hill);
      for (const peak of [0.26, 0.76]) {
        const x = X(peak), y = Y(peak), height = h - y;
        bloom(c, x, y + height * 0.5, w * 0.13, height * 0.65, C.ok, 0.79, 21);
        bloom(c, x + w * 0.055, y + height * 0.34, w * 0.064, height * 0.64, dark, 0.83, 33);
        bloom(c, x - w * 0.06, y + height * 0.24, w * 0.042, height * 0.46, C.paper, 0.68, 11);
      }
      bloom(c, w / 2, h - 7, w * 0.57, 19, C.paper, 0.55, 47);
      grain(c, hill, 0.84);
      c.restore();
      line(c, ridge, dark, 1.6);
    });
    draw();
  }

  // Open the hinges together, keeping the distance between beads fixed in
  // chain coordinates. Fit the view around the changing outline.
  function chain(c: Pen, cx: number, k: Chain) {
    let left = 0, right = 0, top = 0, bottom = 0;
    for (let i = 1; i < count; i++) {
      const a = angle[poses[k.pose][i - 1]] * k.folded + (1 - k.folded) * (i % 2 ? 0.93 : -0.93);
      const p = point[i], prev = point[i - 1];
      p.x = prev.x + Math.cos(a);
      p.y = prev.y + Math.sin(a);
      left = Math.min(left, p.x); right = Math.max(right, p.x);
      top = Math.min(top, p.y); bottom = Math.max(bottom, p.y);
    }
    const room = panelBottom - panelTop - 34;
    const scale = Math.min(34, (s.w / 2 - 46) / Math.max(4, right - left), room / Math.max(4, bottom - top));
    c.save();
    c.translate(cx - scale * (left + right) / 2, panelTop + 24 + room / 2 - scale * (top + bottom) / 2);
    if (k.folded === 1 && k.painted >= count) {
      c.setLineDash([1.7, 2.3]);
      c.lineCap = "butt";
      c.lineWidth = 2;
      c.strokeStyle = ink;
      c.beginPath();
      for (const [i, j] of contacts(k.pose, k.colours)) {
        c.moveTo(point[i - 1].x * scale, point[i - 1].y * scale);
        c.lineTo(point[j - 1].x * scale, point[j - 1].y * scale);
      }
      c.stroke();
      c.setLineDash([]);
      c.lineCap = "round";
    }
    c.beginPath();
    for (const p of point) c.lineTo(p.x * scale, p.y * scale);
    c.strokeStyle = C.ink;
    c.lineWidth = 3.5;
    c.stroke();
    c.strokeStyle = C.paper;
    c.lineWidth = 1;
    c.stroke();
    point.forEach((p, i) => bead(c, p.x * scale, p.y * scale, scale * 0.335, i + 1, k));
    // A tried bead becomes a paper disc rimmed in its own colour, with the result on it.
    const r = scale * 0.335;
    if (k.badges) point.forEach((p, i) => {
      if (i >= k.badges!) return;
      const x = p.x * scale, y = p.y * scale;
      dot(c, x, y, r, C.paper);
      c.strokeStyle = k.colours.includes(i + 1) ? mix(C.oil, C.ink, 0.3) : C.membrane;
      c.lineWidth = 2.2;
      c.stroke();
      label(c, results[i] > 0 ? "↑" : results[i] < 0 ? "↓" : "=", x, y + 0.5, { size: Math.max(11, Math.min(15, r * 1.3)), weight: 700, align: "center", halo: false });
    });
    c.restore();
  }

  function bead(c: Pen, x: number, y: number, r: number, i: number, k: Chain) {
    if (i === k.ring) {
      dot(c, x, y, r + 3.5, C.paper);
      c.strokeStyle = C.ink;
      c.lineWidth = 2;
      c.stroke();
    }
    if (i > k.painted) {
      dot(c, x, y, r - 0.5, C.paper);
      c.strokeStyle = C.machine;
      c.lineWidth = 1.4;
      c.stroke();
    } else c.drawImage(k.colours.includes(i) ? oil : water, x - r, y - r, 2 * r, 2 * r);
  }

  function draw() {
    const { ctx: c, w } = s;
    c.drawImage(base, 0, 0, w, s.h);
    c.lineJoin = c.lineCap = "round";
    const now = STEPS[step];
    label(c, now.title, 13, 16, { weight: 600, size: 14, halo: false });
    stepDots(c, step + 1, STEPS.length, w - 56, 16);
    const f = now.frame(still ? 1 : progress);
    chain(c, w * 0.25, f.target);
    chain(c, w * 0.75, f.water);
    // Name each peak once the narration has.
    if (step >= 2) label(c, tr("口袋", "Pocket"), X(0.76), Y(0.76) - 22, { align: "center" });
    if (step >= 6) label(c, tr("小山顶", "Small peak"), X(0.26), Y(0.26) - 22, { align: "center" });
    for (const m of f.markers) {
      const x = X(m.at), y = Y(m.at) - 6;
      dot(c, x, y, 5.8, C.paper);
      dot(c, x, y, 4.2, C.ink);
      if (m.text) label(c, m.text, x - 10, y, { size: 12, weight: 600, align: "right" });
    }
    const text = `${stepText(step + 1, STEPS.length)} · ${now.text}`;
    if (text !== last) out.textContent = last = text;
  }

  resize();
  show(0);
  animate(host, dt => {
    if (progress >= 1) return;
    progress = Math.min(1, progress + dt / STEPS[step].seconds);
    draw();
  });
}
