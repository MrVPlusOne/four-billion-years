import { tr } from "../i18n";
import { animate, arrow, button, C, easeInOut as ease, label, readout, reducedMotion, row, segmented, markRestart } from "./lib";
import { bloom, grain, line, plate, type Pen } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";

// Show only a few invented letters of each address. The guide pairs with
// one DNA strand, while the pen changes a letter on the exposed other strand.
const examples = [
  { centre: 104, guide: "GCAUC", paired: "CGTAG" },
  { centre: 170, guide: "UGACC", paired: "ACTGG" },
  { centre: 236, guide: "CAAGU", paired: "GTTCA" },
];
const blue = C.membrane;
const text = { size: 13, weight: 600, halo: false } as const;
const middle = { ...text, align: "center" } as const;
const height = 370;
/** Where each of the three steps holds, as a fraction of the whole animation. */
const STOPS = [0.1, 0.74, 1];

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, height, tr(
    "换个孩子，向导 RNA 里的地址就换了。它把同一支笔带到另一段 DNA 上，把一个 A 改成 G。只放大了地址里的几个字母。",
    "Choose a child. A few letters of the guide’s address are magnified. Each address takes the same pen to a different stretch of DNA, where one A changes to G.",
  ));
  const { ctx, host } = f;
  ctx.canvas.style.background = C.paper;
  const pen = proteinSurface(164, 78, [
    [29, 39, 26, 27], [62, 28, 32, 22, 1], [97, 34, 36, 31],
    [131, 43, 29, 24, 1], [32, 56, 18, 17], [76, 39, 33, 16],
    [107, 27, 19, 15, 1], [133, 55, 16, 18],
  ]);
  const sheet = recipe(pen);
  const still = reducedMotion();
  // One press per step; changing child keeps the step and its held view.
  let child = 0, stage = 0, time = STOPS[0];
  const ctl = row(host);
  const next = button(ctl, "", () => go(stage === STOPS.length - 1 ? 0 : stage + 1), "btn-primary");
  const choices = segmented(ctl, tr("孩子", "Child"), examples.map((_, i) => ({
    label: String(i + 1), value: i,
  })), 0, select);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const messages = [
    tr("造笔的配方照旧，换的是向导里那一小段蓝色的地址。", "The recipe stays the same. Only the short blue address in the guide changes."),
    tr("放大几个字母看。向导跟 DNA 的一条链配上了，另一条链露了出来。", "Look at a few letters up close. The guide pairs with one DNA strand, leaving the other exposed."),
    tr("地址有二十个字母。这支笔在另一条链上只改了一个，把 A 改成 G。", "The address is twenty letters long. Here the pen changes just one letter on the other strand, from A to G."),
  ];
  let previous = -1;

  function select(i: number) {
    child = i;
    choices.buttons.forEach((b, n) => b.setAttribute("aria-pressed", String(n === child)));
    time = STOPS[stage];
    f.redraw();
  }
  function go(n: number) {
    stage = n;
    time = n === 0 || still ? STOPS[n] : Math.min(time, STOPS[n]);
    next.textContent = n === STOPS.length - 1 ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, n === STOPS.length - 1);
    f.redraw();
  }

  f.drawWith(() => {
    const { centre, guide, paired } = examples[child];
    const arrive = ease((time - 0.13) / 0.36);
    const pair = ease((time - 0.49) / 0.21);
    const change = ease((time - 0.77) / 0.15);
    const step = stage;
    if (step !== previous) {
      out.textContent = messages[step];
      previous = step;
    }
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.drawImage(sheet, 0, 0, 340, height);

    // Unroll the blue address from the guide to its enlarged view.
    const x = 48 + (centre - 48) * arrive;
    const y = 120 + 110 * arrive;
    ctx.save();
    ctx.globalAlpha = arrive * 0.45;
    ctx.strokeStyle = blue; ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(16, 137); ctx.lineTo(x - 64, y - 10);
    ctx.moveTo(79, 137); ctx.lineTo(x + 64, y - 10); ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(x, y);
    ctx.scale(0.4 + 0.6 * arrive, 0.4 + 0.6 * arrive);
    ctx.globalAlpha = arrive;
    ctx.drawImage(pen, -82, -62, 164, 78);
    label(ctx, tr("地址的一段", "Part of the address"), 0, -32, { ...middle, color: C.card, halo: C.inkSoft });
    for (let j = -3; j <= 3; j++) {
      tile(ctx, j * 20, 0, guide[j + 2] ?? "…", blue, C.card);
    }
    ctx.restore();

    // Enlarged DNA. Keep adjoining letters paired outside the opening.
    label(ctx, tr("DNA", "DNA"), 14, 305, text);
    const gap = 35 * arrive;
    ctx.beginPath(); ctx.moveTo(14, 282); ctx.lineTo(centre - 88, 282);
    ctx.bezierCurveTo(centre - 53, 282, centre - 64, 282 + gap, centre, 282 + gap);
    ctx.bezierCurveTo(centre + 64, 282 + gap, centre + 53, 282, centre + 88, 282);
    ctx.lineTo(326, 282); ctx.lineWidth = 2.1; ctx.strokeStyle = C.inkSoft; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 259); ctx.lineTo(326, 259); ctx.stroke();
    ctx.beginPath();
    for (let j = 21; j < 325; j += 7) {
      if (Math.abs(j - centre) < 87) continue;
      ctx.moveTo(j, 259); ctx.lineTo(j, 282);
    }
    ctx.lineWidth = 1.1; ctx.strokeStyle = C.machine; ctx.stroke();
    for (let j = -3; j <= 3; j++) {
      const u = centre + j * 20;
      if (Math.abs(j) <= 2 && pair > (j + 2) / 5) {
        ctx.beginPath(); ctx.moveTo(u, 240); ctx.lineTo(u, 250);
        ctx.lineWidth = 2; ctx.strokeStyle = blue; ctx.stroke();
      }
      tile(ctx, u, 259, paired[j + 2] ?? "…", C.paper, C.ink);
    }
    const before = change < 0.5;
    ctx.save();
    ctx.translate(centre, 282 + gap);
    ctx.scale(1, Math.abs(1 - 2 * change));
    tile(ctx, 0, 0, before ? tr("A", "A") : tr("G", "G"), before ? C.inkSoft : C.ok, C.card);
    ctx.restore();
    label(ctx, step === 2 ? tr("只改一个字母 · A → G", "One letter changed · A → G")
      : tr("要改的字母 · A", "The letter to change · A"), 170, 351, { ...middle, size: 15 });
  });
  select(0);
  go(0);
  animate(host, dt => {
    if (time >= STOPS[stage]) return;
    time = Math.min(STOPS[stage], time + dt / 3.2);
    f.redraw();
  });
}

function tile(c: Pen, x: number, y: number, letter: string, paper: string, ink: string) {
  c.beginPath(); c.roundRect(x - 9, y - 10, 18, 20, 3);
  c.fillStyle = paper; c.fill();
  c.strokeStyle = paper === C.paper ? C.inkSoft : paper; c.lineWidth = 1; c.stroke();
  label(c, letter, x, y, { ...middle, color: ink, size: 14 });
}

// The coiled recipe is schematic. The guide ruler has one mark per letter.
function recipe(pen: HTMLCanvasElement) {
  return plate(340, height, c => {
    c.fillStyle = C.paper; c.fillRect(0, 0, 340, height);
    label(c, tr("造笔的配方 · 近五千个字母", "Pen recipe · nearly 5,000 letters"), 14, 18, text);
    label(c, tr("同一支笔", "Same pen"), 278, 18, middle);
    const coil = new Path2D("M16 47Q39 30 61 39T111 39T159 39C206 47 200 61 162 54Q136 48 111 55T58 54C5 40 11 76 51 69Q81 61 105 69T159 68Q178 64 193 70");
    line(c, coil, C.machine, 6);
    line(c, coil, C.paper, 3.2);
    c.setLineDash([0.7, 3.1]);
    line(c, coil, C.machine, 3.4);
    c.setLineDash([]);
    arrow(c, 205, 55, 228, 55);
    c.drawImage(pen, 235, 32, 88, 42);
    label(c, tr("地址 · 20 个字母", "Address · 20 letters"), 14, 98, { ...text, color: blue });
    label(c, tr("向导 RNA · 共 100 个字母", "Guide RNA · 100 letters"), 326, 98, { ...text, align: "right" });
    line(c, "M18 120H322", C.inkSoft, 1.5);
    for (let j = 0; j < 100; j++) {
      const x = 19 + j * 3.05;
      c.beginPath(); c.moveTo(x, j < 20 ? 112 : 115); c.lineTo(x, j < 20 ? 128 : 125);
      c.strokeStyle = j < 20 ? blue : C.machine; c.lineWidth = j < 20 ? 2.4 : 1.4; c.stroke();
    }
    line(c, "M16 132V137H79V132", blue, 1.3);
    const patch = new Path2D(); patch.rect(0, 145, 340, 188);
    c.save(); c.clip(patch);
    bloom(c, 130, 239, 172, 74, C.membrane, 0.09, 51);
    bloom(c, 238, 261, 120, 62, C.machine, 0.08, 31);
    grain(c, patch, 0.1);
    c.restore();
  });
}
