// Episode 6's two valleys, seen from the same end. The depth of a valley
// and the cell's position along its path can change independently.
import { tr } from "../i18n";
import { bloom, disc, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { animate, C, easeInOut, label, mix, readout, reducedMotion, row, segmented, stage, wash } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.66, 460, resize, 1.1);
  const controls = row(host);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const states = [
    [tr("年轻时", "Young"), tr("沟很深", "Deep valley"),
      tr("小球稳稳待在沟底。让它变老，再试试往回拨。", "The ball sits deep in its valley. Let it age, then try winding back the clock.")],
    [tr("老了以后", "Old"), tr("沟变浅了", "Shallow valley"),
      tr("有一种看法是，细胞老去就像沟底渐渐淤了泥。能让沟重新变深，又把小球留在这条沟里吗？", "One idea is that ageing is like silt building up in the valley. Can you deepen the valley and keep the cell in it?")],
    [tr("一点", "A little"), tr("沟还是浅", "Still shallow"),
      tr("拨得太少，只冲掉了一点淤泥，沟还是浅的，细胞的状态没什么变化。", "Too little. A bit of silt washes away, but the valley stays shallow and the cell barely changes.")],
    [tr("再多些", "More"), tr("沟又深了", "Deep again"),
      tr("这正是我们盼着的结果。细胞变年轻了，还是个神经细胞。", "That’s the hope. The cell regains its youthful state and stays a nerve cell.")],
    [tr("拨到底", "All the way"), tr("回到了岔口", "Back at the fork"),
      tr("拨过头了。它忘了自己是神经细胞，也干不了原来的活了。小鼠体内其他组织里，一些还在分裂的细胞被拨回这么远后，长成了肿瘤。", "Too far. The cell forgets it was a nerve cell and can no longer do its job. In mice, some dividing cells in other tissues formed tumours when wound back this far.")],
  ];
  const options = states.map(([label], value) => ({ label, value }));
  const age = segmented(controls, tr("同一个细胞", "Same cell"), options.slice(0, 2), 0, choose);
  const rewind = segmented(controls, tr("往回拨", "Rewind"), options.slice(2), -1, choose);
  const buttons = [...age.buttons, ...rewind.buttons];
  const gold = disc(C.energy);
  const earth = mix(C.inkSoft, C.paper, 0.2);
  const slate = mix(C.machine, C.ink, 0.46);
  const silt = mix(C.dead, C.energy, 0.27);
  const centre = { align: "center", weight: 600 } as const;
  let terrain: HTMLCanvasElement, sediment: HTMLCanvasElement;
  // Start young, so "Old" visibly fills the valley with silt.
  let state = 0, progress = 1;
  let level = 0, distance = 1, startLevel = 0, startDistance = 1;

  function choose(next: number) {
    startLevel = level;
    startDistance = distance;
    progress = reducedMotion() || (state === next && state !== 2) ? 1 : 0;
    state = next;
    buttons.forEach((button, i) => {
      button.classList.toggle("on", state === i);
      button.setAttribute("aria-pressed", String(state === i));
    });
    out.textContent = states[state][2];
    draw();
  }

  const fork = 78;
  const floor = (d: number) => fork + d * (s.h - 103 - fork);
  const spread = (d: number) => 0.265 * (1 - Math.cos(Math.PI * d)) / 2;
  const xAt = (d: number, side: number) => s.w * (0.5 + side * spread(d));
  // Silt collects most deeply near the mouth of the right-hand valley.
  const lift = (d: number, amount: number) => 51 * amount * d * d;
  function section(d: number, amount = 0) {
    const path = new Path2D();
    for (let i = -80; i <= 80; i++) {
      const x = i * (0.29 + 0.17 * d) / 80;
      const offset = (Math.abs(x) - spread(d)) / (0.088 + 0.03 * d);
      const rise = (13 + 51 * d) * (1 - Math.exp(-offset * offset));
      const depth = x > 0 ? Math.max(rise, lift(d, amount)) : rise;
      path.lineTo(s.w * (0.5 + x), floor(d) - depth);
    }
    return path;
  }
  function track(side: number, amount: number) {
    const path = new Path2D();
    for (let i = 0; i <= 64; i++) {
      const d = i / 64;
      path.lineTo(xAt(d, side), floor(d) - lift(d, amount));
    }
    return path;
  }
  function pathInInk(c: Pen, path: Path2D, colour: string) {
    line(c, path, C.paper, 6);
    line(c, path, colour, 2.5);
  }

  function resize() {
    const { w, h } = s;
    terrain = plate(w, h, c => {
      c.fillStyle = C.paper;
      c.fillRect(0, 0, w, h);
      const land = section(0);
      land.lineTo(w * 0.96, floor(1) - 60);
      land.lineTo(w * 0.96, h - 83);
      land.lineTo(w * 0.04, h - 83);
      land.lineTo(w * 0.04, floor(1) - 60);
      land.closePath();
      fill(c, land, mix(C.paper, earth, 0.1));
      c.save();
      c.clip(land);
      const run = floor(1) - fork;
      bloom(c, 0.34 * w, fork + 0.4 * run, 0.3 * w, run * 0.55, earth, 0.39, 45);
      bloom(c, 0.73 * w, fork + 0.54 * run, 0.24 * w, run * 0.54, earth, 0.41, 23);
      bloom(c, 0.52 * w, fork + 0.49 * run, 0.1 * w, run * 0.44, C.paper, 0.86, 74);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const pool = new Path2D();
          for (let j = 0; j <= 101; j++) {
            const d = Math.min(j, 101 - j) / 50;
            const width = (0.028 + 0.074 * d) * (1 - i / 9) * (1 + 0.07 * Math.sin(17 * d + i));
            pool.lineTo(xAt(d, side) + w * width * (j <= 50 ? -1.27 : 0.73), floor(d) - (13 + d * 51) * width * 4);
          }
          fill(c, pool, wash(earth, 0.15));
        }
      }
      for (let i = 1; i < 13; i++) line(c, section(i / 13), wash(slate, 0.3), 0.75);
      const face = section(1);
      face.lineTo(w * 0.96, h - 83);
      face.lineTo(w * 0.04, h - 83);
      fill(c, face, mix(earth, C.paper, 0.31));
      c.save();
      c.clip(face);
      bloom(c, w * 0.43, h - 130, w * 0.2, 50, slate, 0.65, 54);
      bloom(c, w * 0.66, h - 98, w * 0.48, 21, C.paper, 0.53, 18);
      c.restore();
      const cuts = new Path2D();
      for (let x = 0; x < w + 24; x += 3.8) {
        cuts.moveTo(x, h - 177);
        cuts.lineTo(x - 23, h - 82);
      }
      hatch(c, face, cuts, wash(C.ink, 0.35));
      c.restore();
      grain(c, land, 0.55);
      line(c, land, wash(slate, 0.6), 0.95);
      line(c, section(1), slate);
      pathInInk(c, track(-1, 0), C.membrane);
      label(c, tr("岔口", "Fork"), w / 2, 47, centre);
      for (const side of [-1, 1]) {
        const x = xAt(1, side);
        specimen(c, x, h - 50, side);
        label(c, side < 0 ? tr("结缔组织细胞", "Connective tissue cell") : tr("神经细胞", "Nerve cell"), x, h - 15, centre);
      }
    });
    sediment = plate(w * 0.5, 68, c => {
      const cut = new Path2D();
      cut.rect(0, 0, w * 0.5, 68);
      fill(c, cut, mix(C.paper, silt, 0.72));
      bloom(c, w * 0.32, 42, w * 0.17, 26, silt, 0.95, 9);
      grain(c, cut, 0.6);
      for (let i = 0; i < 16; i++) {
        c.beginPath();
        c.moveTo(0, i * 4);
        c.quadraticCurveTo(w * 0.28, i * 4 + 8, w * 0.5, i * 4 - 2);
        c.strokeStyle = wash(C.inkSoft, 0.31);
        c.lineWidth = 0.7;
        c.stroke();
      }
    });
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    // "A little" clears some of the silt, not enough to deepen the valley.
    const silted = state === 1 ? 1 : state === 2 ? 0.7 : 0;
    const back = state === 4;
    const moving = progress < 1;
    level = startLevel + (silted - startLevel) * easeInOut(progress);
    distance = startDistance + (Number(!back) - startDistance) * easeInOut(progress);
    c.drawImage(terrain, 0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    c.drawImage(gold, 13, 11, 17, 17);
    label(c, back && !moving ? tr("还没定型", "No fixed identity") : tr("神经细胞", "Nerve cell"), 36, 20, { weight: 600, size: 14 });
    label(c, states[state][1], w - 14, 20, { weight: 600, size: 14, align: "right" });
    if (level > 0) {
      const top = section(1, level);
      const deposit = section(1);
      deposit.addPath(top);
      c.save();
      c.clip(deposit, "evenodd");
      c.drawImage(sediment, w / 2, floor(1) - 65, w / 2, 68);
      c.restore();
      line(c, top, slate);
      if (level > 0.72) label(c, tr("淤泥", "Silt"), xAt(1, 1), floor(1) - 23, centre);
    }
    pathInInk(c, track(1, level), C.selfish);
    const x = xAt(distance, 1), y = floor(distance) - lift(distance, level);
    const sway = state === 2 ? Math.sin(2 * Math.PI * progress) * 10 : 0;
    dot(c, x + sway, y - 7, 14, C.paper);
    c.drawImage(gold, x + sway - 13, y - 20, 26, 26);
  }
  resize();
  choose(0);
  animate(host, dt => {
    if (progress === 1) return;
    progress = Math.min(1, progress + dt / (state === 4 ? 1.05 : 0.8));
    draw();
  });
}

function specimen(c: Pen, x: number, y: number, side: number) {
  c.save();
  c.translate(x, y);
  const ink = side < 0 ? C.membrane : C.selfish;
  const cell = new Path2D(side < 0
    ? "M-46 12C-17 5 -20 -13 12 -9Q30 -8 46 -14C14 0 17 13 -9 8Q-25 6 -46 12Z"
    : "M-14 -3Q-8 -3 -7 -10Q-2 -6 4 -11Q5 -5 14 -4Q10 0 14 5Q6 4 4 11Q-3 7 -9 9Q-7 4 -14 -3Z");
  if (side > 0) {
    line(c, "M-8 -2Q-19 -1 -27 -9L-40 -11M-21 -5L-25 -16L-32 -20M-25 -16L-21 -21M-30 -9L-36 -5M-6 -5L-11 -15L-9 -22M-10 -13L-16 -16M2 -5Q9 -17 19 -18L24 -22M11 -15L23 -12L29 -15M8 -2Q20 -2 27 -8L39 -10M28 -8L33 -15M20 -3L27 1L39 0M11 3Q18 5 23 13L37 17M23 13L24 20M16 6L28 6L34 10M2 6L-2 16L5 22M-2 16L-8 20M-8 5Q-16 6 -24 13L-38 17M-18 9L-29 7L-36 3M-25 13L-27 20M-12 3L-26 1L-38 -2", ink, 1.3);
  }
  fill(c, cell, mix(C.paper, ink, 0.27));
  grain(c, cell, 0.5);
  line(c, cell, ink);
  c.beginPath();
  c.ellipse(0, 0, side < 0 ? 10 : 5, 4.5, -0.18, 0, Math.PI * 2);
  c.fillStyle = ink;
  c.fill();
  c.restore();
}
