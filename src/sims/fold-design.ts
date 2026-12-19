// A paper puzzle with four illustrated poses. Water favours extra contacts
// between oily beads. Only the comparison with the drawing knows the target.
import { tr } from "../i18n";
import { bloom, disc, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { animate, button, C, easeInOut, label, legend, mix, readout, reducedMotion, row, segmented, stage } from "./lib";

const poses = ["RRRRDLLLLDRR", "RDLDLDRRRUUR", "DDRDRURDRUUU", "RDLDRDDLLLUR"];
const neighbours = [
  [[1, 10], [2, 9], [3, 8], [4, 7], [8, 13], [9, 12]],
  [[1, 4], [3, 12], [5, 8]],
  [[4, 7], [6, 9], [8, 11]],
  [[1, 4], [3, 6], [10, 13]],
];
const angle: Record<string, number> = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 };
const count = poses[0].length + 1;

function contacts(pose: number, oil: number[]) {
  return neighbours[pose].filter(([a, b]) => oil.includes(a) && oil.includes(b));
}

function inWater(oil: number[]) {
  const scores = poses.map((_, i) => contacts(i, oil).length);
  return scores.indexOf(Math.max(...scores));
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.64, 455, resize, 1.22);
  const pick = row(host);
  const actions = row(host);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const still = reducedMotion();
  const oil = disc(C.oil, "hatched"), water = disc(C.membrane, "open");
  const key = [
    { color: C.oil, stamp: oil, label: tr("怕水", "Water-shy") },
    { color: C.membrane, stamp: water, label: tr("亲水", "Water-loving") },
  ];
  const centre = { align: "center", size: 14, weight: 600, halo: false } as const;
  const ink = mix(C.oil, C.ink, 0.5);
  const point = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
  let target = 2, attempt = 0, turn = 0, elapsed = 1;
  let beads: number[] = [], proposed: number[] = [];
  let edit = 0, keep = false;
  // Compare the directions of corresponding links in the two drawings.
  const fit = (pose: number) => [...poses[pose]].filter((d, i) => d === poses[target][i]).length;
  let mode: "bare" | "paint" | "fold" | "evolve" = "bare";
  let base: HTMLCanvasElement;
  let message = "";
  const shape = segmented(pick, tr("想要的形状", "Target"), [
    { label: tr("口袋", "Pocket"), value: 2 },
    { label: tr("钩子", "Hook"), value: 3 },
  ], target, value => { target = value; attempt = 0; reset(); });
  button(pick, tr("↺ 重来", "↺ Reset"), () => { attempt = 0; reset(); });
  const design = button(actions, tr("设计", "Design"), () => {
    mode = "paint";
    edit = 0;
    turn = 0;
    // Illustrate two good guesses and one that also favours a competing fold.
    beads = neighbours[target].flat();
    if (attempt % 3 === 1) beads.push(...(target === 2 ? [3, 13] : [8]));
    if (attempt % 3 === 2) beads.push(target === 2 ? 2 : 5);
    attempt++;
    run(tr("先在图上找能挤在一起的珠子，把它们涂成怕水的金色。再让链子折。", "The gold beads could cluster in the target shape. Let the chain fold in water."));
  });
  const fold = button(actions, tr("让它折", "Fold"), () => {
    mode = "fold";
    run(inWater(beads) === target
      ? tr("折出来了！虚线连着挤到一起的金珠。再设计一串，看看还行不行。", "It fits! Dashes join the gold beads that met. Try another design.")
      : tr("折偏了。另一种折法也能凑出同样多的金珠对。换个设计试试。", "A different fold ties for the most gold pairs. This time the chain missed. Try another design."));
  });
  const evolve = button(actions, tr("进化一步", "Evolve one step"), () => {
    if (mode !== "evolve") beads = [1, 3, 5, 8];
    else if (keep) beads = proposed;
    mode = "evolve";
    turn++;
    // At the local peak every single change is neutral or worse. Show one
    // challenger at a time, then keep the better of the two drawings.
    edit = [12, 13, 2, 7, 9, 10, 6, 4, 11, 1, 3, 5, 8][(turn - 1) % count];
    proposed = beads.includes(edit) ? beads.filter(i => i !== edit) : [...beads, edit];
    keep = fit(inWater(proposed)) > fit(inWater(beads));
    run(keep
      ? tr("从另一串珠子出发。换一颗，折得更像了，留下。再进化一步试试。", "Start with another chain. One change gets it closer, so we keep it. Try another step.")
      : tr("这次没更像，退回来。到了这座小山顶，单换哪一颗都爬不高了。", "No closer. Undo that change. On this little peak, no single swap gets us higher."));
  });
  function reset() {
    mode = "bare";
    edit = 0;
    beads = [];
    turn = 0;
    shape.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(target === i + 2)));
    run(tr("照左边的图设计一串珠子，或者试试每次只换一颗。", "Design a chain for the shape on the left, or try changing one bead at a time."));
  }
  function run(text: string) {
    message = text;
    elapsed = still || mode === "bare" ? 1 : 0;
    draw();
  }

  const X = (v: number) => 15 + v * (s.w - 30);
  const Y = (v: number) => s.h - 16 - (s.h * 0.235) * (0.53 * Math.exp(-((v - 0.26) ** 2) / 0.011) + Math.exp(-((v - 0.76) ** 2) / 0.016));
  function resize() {
    const { w, h } = s;
    base = plate(w, h, c => {
      c.fillStyle = C.paper;
      c.fillRect(0, 0, w, h);
      const bath = new Path2D();
      bath.roundRect(w / 2 + 2, 35, w / 2 - 12, h * 0.43 - 36, 9);
      fill(c, bath, C.water);
      c.save();
      c.clip(bath);
      bloom(c, w * 0.8, h * 0.33, w * 0.2, h * 0.11, C.membrane, 0.09, 29);
      grain(c, bath, 0.16);
      c.restore();
      label(c, tr("想要的形状", "Target shape"), w / 4, 20, centre);
      label(c, tr("放进水里", "In water"), w * 0.75, 20, centre);
      legend(c, key, 15, h * 0.475, w - 26, 12);
      c.fillStyle = C.line;
      c.fillRect(14, h * 0.61, w - 28, 1);
      label(c, tr("↑ 越高，折得越像", "↑ Higher means a closer fit"), 14, h * 0.657, { weight: 600 });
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
      label(c, tr("小山顶", "Nearby peak"), X(0.26), Y(0.26) - 24, { align: "center" });
      label(c, tr("目标", "Target"), X(0.76), Y(0.76) - 24, { align: "center" });
    });
    draw();
  }

  // Open the hinges together, keeping the distance between beads fixed in
  // chain coordinates. Fit the view around the changing outline.
  function chain(c: Pen, cx: number, pose: number, folded: number, colours: number[], painted: number, highlight = 0) {
    let left = 0, right = 0, top = 0, bottom = 0;
    for (let i = 1; i < count; i++) {
      const a = angle[poses[pose][i - 1]] * folded + (1 - folded) * (i % 2 ? 0.93 : -0.93);
      const p = point[i], prev = point[i - 1];
      p.x = prev.x + Math.cos(a);
      p.y = prev.y + Math.sin(a);
      left = Math.min(left, p.x); right = Math.max(right, p.x);
      top = Math.min(top, p.y); bottom = Math.max(bottom, p.y);
    }
    const scale = Math.min(37, (s.w / 2 - 46) / Math.max(4, right - left), (s.h * 0.43 - 71) / Math.max(4, bottom - top));
    c.save();
    c.translate(cx - scale * (left + right) / 2, (s.h * 0.43 + 35) / 2 - scale * (top + bottom) / 2);
    if (folded === 1 && painted >= count) {
      c.setLineDash([1.7, 2.3]);
      c.lineCap = "butt";
      c.lineWidth = 2;
      c.strokeStyle = ink;
      c.beginPath();
      for (const [i, j] of contacts(pose, colours)) {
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
    point.forEach((p, i) => bead(c, p.x * scale, p.y * scale, scale * 0.335, i + 1, colours, painted, highlight));
    c.restore();
  }

  function bead(c: Pen, x: number, y: number, r: number, i: number, colours: number[], painted: number, highlight: number) {
    if (i === highlight) {
      dot(c, x, y, r + 3, C.paper);
      c.strokeStyle = C.ink;
      c.lineWidth = 1.5;
      c.stroke();
    }
    if (i > painted) {
      dot(c, x, y, r - 0.5, C.paper);
      c.strokeStyle = C.machine;
      c.lineWidth = 1.4;
      c.stroke();
    } else c.drawImage(colours.includes(i) ? oil : water, x - r, y - r, 2 * r, 2 * r);
  }

  function draw() {
    const { ctx: c, w, h } = s;
    c.drawImage(base, 0, 0, w, h);
    c.lineJoin = c.lineCap = "round";
    const testing = mode === "evolve";
    const test = easeInOut((elapsed - 0.12) / 0.38) - (keep ? 0 : easeInOut((elapsed - 0.7) / 0.27));
    const colours = testing && test >= 0.5 ? proposed : beads;
    const painted = mode === "paint" ? Math.floor(elapsed * count) : mode === "bare" ? 0 : count;
    const pose = inWater(colours);
    const folded = testing ? Math.abs(2 * test - 1) : mode === "fold" ? easeInOut(elapsed) : 0;
    chain(c, w * 0.25, target, 1, beads, testing ? 0 : painted);
    chain(c, w * 0.75, pose, folded, colours, painted, edit);
    const pitch = Math.min(30, (w - 34) / count);
    const radius = pitch * 0.4;
    const left = w / 2 - pitch * (count - 1) / 2;
    c.fillStyle = C.inkSoft;
    c.fillRect(left, h * 0.554 - 1, pitch * (count - 1), 2);
    for (let i = 1; i <= count; i++) bead(c, left + (i - 1) * pitch, h * 0.554, radius, i, colours, painted, edit);
    if (testing || (mode === "fold" && elapsed === 1)) {
      const position = (p: number) => p === target ? 0.76 : p === 1 ? 0.26 : 0.16;
      const start = position(inWater(beads));
      const x = testing ? start + (position(inWater(proposed)) - start) * test : start;
      dot(c, X(x), Y(x) - 6, 5.8, C.paper);
      dot(c, X(x), Y(x) - 6, 4.2, C.selfish);
    }
    const next = elapsed === 1 ? message : testing ? tr("圈出一颗珠子，换个颜色，看看折得像不像。", "Swap the circled bead and see how the chain folds.")
      : mode === "fold" ? tr("金珠在水里往一起挤。", "The gold beads draw together in water.")
      : tr("从形状倒推，给链子上色。", "Working backwards from the shape to colour the chain.");
    if (out.textContent === next) return;
    out.textContent = next;
    fold.disabled = !beads.length || testing || elapsed < 1;
    design.disabled = evolve.disabled = elapsed < 1;
  }

  resize();
  reset();
  animate(host, dt => {
    if (elapsed === 1) return;
    elapsed = Math.min(1, elapsed + dt / (mode === "evolve" ? 2.3 : 1.25));
    draw();
  });
}
