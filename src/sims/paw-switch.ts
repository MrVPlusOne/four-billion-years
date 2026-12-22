// Distance along a strand and distance across a cell are different. Keep
// the bend independent of the letter change, which affects *where* Shh is on.
import { tr } from "../i18n";
import { C, PEN, animate, arrow, button, easeInOut, guide, label, mix, readout, reducedMotion, row, segmented, wash } from "./lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 406, el.querySelector("figcaption")!.textContent!);
  const { host, ctx } = f;
  ctx.canvas.style.background = C.paper;
  const bud = growingPaw();
  const paw = [frontPaw(false), frontPaw(true)];
  const protein = proteinSurface(40, 26, [[11, 14, 9, 9], [20, 12, 11, 10, 1], [31, 15, 8, 8]]);
  const machine = proteinSurface(46, 32, [[11, 19, 10, 10], [22, 14, 12, 12, 1], [34, 17, 10, 11], [25, 24, 11, 6]]);
  const ctrls = row(host);
  const still = reducedMotion();
  let loop = 1, bent = true, altered = false, change = 0;
  // During the question show the observed paw beside an unsolved drawing.
  // Start the straightening demonstration from that same shallow arc.
  const openArc = .45;
  let observing = false;
  const bend = button(ctrls, "", () => {
    observing = false;
    bent = !bent;
    update();
  });
  bend.dataset.action = "experiment";
  const choices = segmented(row(host, "controls experiment-controls"), "", [
    { value: false, label: tr("原来的开关", "Usual switch") },
    { value: true, label: tr("改一个字母", "Change one letter") },
  ], altered, value => {
    observing = false;
    altered = value;
    update();
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  let description = "";

  function update() {
    bend.textContent = bent ? tr("拉直看看", "Try straightening") : tr("弯起 DNA", "Bend DNA");
    choices.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(Boolean(i) === altered)));
    if (still) { loop = Number(bent); change = Number(altered); }
    f.redraw();
  }

  const centre = { align: "center", size: 13, weight: 600, halo: false } as const;
  f.drawWith(() => {
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 340, 406);
    ctx.lineJoin = ctx.lineCap = "round";
    label(ctx, tr("开关", "Switch"), 41, 19, centre);
    label(ctx, tr("约一百万个字母", "≈ 1 million letters"), 165, 19, centre);
    label(ctx, tr("基因入口", "Gene entrance"), 280, 19, centre);
    line(ctx, "M58 33V28H282V33", C.machine, 1);
    // Reference copy above. The same interval below carries the two proteins.
    strand(ctx, 44, 0, altered);
    const k = easeInOut(loop);
    const y = 109 + 36 * (1 - k) ** 3;
    const half = strand(ctx, y, k, altered);
    const left = 170 - half, right = 170 + half;
    ctx.drawImage(protein, left - 19, y - 29, 40, 26);
    ctx.drawImage(machine, right - 24, y - 35, 46, 32);
    const namesY = 67;
    label(ctx, tr("蛋白质", "Protein"), 42, namesY, centre);
    label(ctx, tr("抄写机器", "Copying machine"), 270, namesY, centre);
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(42, namesY + 10); ctx.lineTo(left - 11, y - 20);
    ctx.moveTo(270, namesY + 10); ctx.lineTo(right + 12, y - 24); ctx.stroke();
    if (observing) label(ctx, "?", 170, y - 6, { ...centre, size: 24 });
    line(ctx, "M14 202H326", C.line, 1);

    // The lower picture begins with the observed pattern. Once the
    // experiment starts, only show its outcome when the proteins meet.
    const showPaw = observing || (bent && loop === 1);
    const message = observing
      ? tr("小指侧打开了 Shh。隔着这么长的 DNA，开关怎么起作用？", "Shh is on at the little finger side. How does the switch act across so much DNA?")
      : !showPaw
        ? tr("拉直只是为了看距离。开关够不着入口，Shh 就打不开。弯回来再看趾头。", "Straightening shows the distance. The switch can’t reach the entrance, so Shh stays off. Bend it back to see the toes.")
        : altered
          ? tr("拇指侧也打开了 Shh，这只前爪多长了一趾。", "Shh turns on at the thumb side too. This paw grows an extra toe.")
          : tr("Shh 只在小指侧打开。", "Shh is on only at the little finger side.");
    if (message !== description) out.textContent = description = message;
    ctx.save();
    ctx.translate(84 * (1 - easeInOut(loop / openArc)), 0);
    label(ctx, observing ? tr("观察到的小桨", "Observed paddle") : tr("发育中的前爪", "Growing paw"), 86, 222, centre);
    ctx.drawImage(bud, 19, 239, 134, 130);
    label(ctx, tr("拇指侧", "Thumb side"), 44, 385, { ...centre, size: 11.5 });
    label(ctx, tr("小指侧", "Little finger side"), 133, 385, { ...centre, size: 11.5 });
    if (!showPaw) {
      label(ctx, tr("Shh 关闭", "Shh off"), 86, 296, { ...centre, halo: C.paper });
      ctx.restore();
      return;
    }
    ctx.restore();
    // Let the new signal appear before labelling its eventual effect.
    if (change === 0 || change === 1) {
      label(ctx, change ? tr("六个趾头", "Six toes") : tr("五个趾头", "Five toes"), 251, 222, centre);
    }
    patch(ctx, 128, 283, 1);
    const active = easeInOut(change * 2);
    ctx.globalAlpha = active;
    patch(ctx, 44, 283, -1);
    ctx.globalAlpha = 1;
    label(ctx, tr("Shh 打开", "Shh on"), 86, 296, { ...centre, size: 12, halo: C.paper });
    arrow(ctx, 107, 293, 123, 285, C.inkSoft, 1);
    if (active > 0) {
      ctx.globalAlpha = active; arrow(ctx, 65, 293, 49, 285, C.inkSoft, 1); ctx.globalAlpha = 1;
    }
    arrow(ctx, 155, 303, 179, 303);
    ctx.drawImage(paw[0], 182, 233, 148, 164);
    const extra = easeInOut(change * 2 - 1);
    ctx.globalAlpha = extra;
    ctx.drawImage(paw[1], 182, 233, 148, 164);
    ctx.globalAlpha = 1;
  });
  update();
  guide(el, (part, tick, previous) => {
    if (previous < 0) {
      bent = part !== 1;
      choices.set(part === 3);
    }
    const t = tick / 100;
    observing = part === 0;
    loop = part === 1 ? openArc * (1 - t) : part === 2 ? t : 1;
    if (observing) loop = openArc;
    change = part === 3 ? t : part === 4 ? 1 - t : 0;
    f.redraw();
  });
  animate(host, dt => {
    if (observing || (loop === Number(bent) && change === Number(altered))) return;
    const advance = (v: number, on: boolean) => Math.max(0, Math.min(1, v + (on ? 1 : -1) * dt / 0.8));
    loop = advance(loop, bent);
    change = advance(change, altered);
    f.redraw();
  });
}

// Turn a chain of equal-length links from its midpoint outwards. The ends
// approach each other without deleting or stretching the DNA in between.
function strand(c: Pen, y: number, bend: number, changed: boolean) {
  const ribbon = new Path2D(), rungs = new Path2D();
  let x = 0, dy = 0;
  for (let i = 0; i < 58; i++) {
    const u = (i + 0.5) / 58;
    // Turn back towards the centre, then run level beneath the proteins.
    const a = bend * 2.82 * Math.min(u / 0.79, (1 - u) / 0.21);
    const dx = Math.cos(a), dz = Math.sin(a);
    x += dx * 2; dy += dz * 2;
    for (const sign of [-1, 1]) {
      const px = sign * x;
      ribbon.moveTo(px - sign * dx * 2, dy - dz * 2); ribbon.lineTo(px, dy);
      if (i % 3 === 1) {
        rungs.moveTo(px - sign * dz * 3, dy + dx * 3);
        rungs.lineTo(px + sign * dz * 3, dy - dx * 3);
      }
    }
  }
  const half = x + 9;
  c.save(); c.translate(170, y); c.scale(1, -1); c.translate(0, -dy);
  for (const sign of [-1, 1]) {
    ribbon.moveTo(sign * x, dy); ribbon.lineTo(sign * (half + 26), dy);
  }
  line(c, ribbon, C.inkSoft, 8);
  line(c, ribbon, C.card, 5.4);
  line(c, rungs, C.machine, 1);
  c.restore();
  c.save(); c.translate(170 - half, y);
  const tab = new Path2D(); tab.roundRect(-12, -7, 24, 14, 3);
  fill(c, tab, C.membrane); line(c, tab, C.inkSoft, 1.3);
  line(c, "M-7 -4V4M-3 -4V4M5 -4V4", C.water, 1);
  line(c, changed ? "M-1 4L3 -4" : "M1 4V-4", C.card, changed ? 3 : 1);
  c.translate(half * 2, 0);
  const gate = new Path2D("M-10 -7H4L13 0L4 7H-10Z");
  fill(c, gate, C.inkSoft); line(c, "M-5 -3V3M-1 -3V3M3 -3V3", C.card, 1);
  c.restore();
  return half;
}

function growingPaw() {
  return plate(134, 130, c => {
    const shape = new Path2D("M38 123C41 96 11 87 11 53C11 28 40 12 70 11C105 10 125 34 123 60C122 87 97 101 98 123Q69 128 38 123Z");
    fill(c, shape, C.paper);
    c.save(); c.clip(shape);
    bloom(c, 80, 114, 73, 60, C.machine, 0.16, 19);
    bloom(c, 104, 30, 58, 60, C.water, 0.6, 32);
    grain(c, shape, 0.27);
    const rng = brushRandom(413);
    for (let i = 0; i < 245; i++) dot(c, 122 * rng() + 8, 123 * rng() + 5, rng() + 0.5, wash(C.machine, 0.23));
    c.restore();
    line(c, shape, C.inkSoft);
  });
}

function patch(c: Pen, x: number, y: number, side: number) {
  c.save(); c.translate(x, y); c.scale(side, 1);
  const shape = new Path2D("M-7 -11Q-4 -20 4 -11C12 0 11 18 3 18Q-4 18 -5 8Z");
  fill(c, shape, C.membrane); line(c, shape, C.ink, PEN.contour);
  for (const [u, v] of [[-1, -8], [3, -2], [0, 4], [4, 10]]) dot(c, u, v, 1.6, C.water);
  c.restore();
}

// Underside of a forepaw. Four toes face forward. The fifth sits further
// up the inner edge, the same side as the extra toe in this example.
export function frontPaw(extra: boolean) {
  return plate(148, 164, c => {
    const fur = mix(C.paper, C.energy, 0.32);
    const sepia = mix(C.ink, C.energy, 0.34);
    const pad = mix(C.paper, C.proton, 0.43);
    const shape = new Path2D("M58 157C59 139 43 132 39 113C30 97 24 78 31 56Q37 31 69 30Q112 27 130 54C144 78 127 111 119 125Q110 141 111 157Q89 163 58 157Z");
    fill(c, shape, fur);
    c.save(); c.clip(shape);
    bloom(c, 33, 94, 63, 69, C.energy, 0.34, 11);
    bloom(c, 102, 36, 73, 54, C.paper, 0.73, 22);
    bloom(c, 141, 128, 59, 43, sepia, 0.34, 6);
    grain(c, shape, 0.6);
    const cuts = new Path2D();
    for (let i = 0; i < 13; i++) {
      cuts.moveTo(53 + i * 5, 127 - 7 * Math.cos(i)); cuts.quadraticCurveTo(64 + i * 4, 139, 59 + i * 5, 166);
    }
    hatch(c, shape, cuts, wash(sepia, 0.33));
    c.restore(); line(c, shape, sepia);
    const sole = new Path2D("M48 101C44 91 59 89 66 78C74 64 83 72 88 74C98 66 106 77 109 87C115 96 124 102 115 112Q109 120 97 115Q87 124 75 115C63 120 52 114 48 101Z");
    fill(c, sole, pad); grain(c, sole, 0.53); line(c, sole, sepia, 1.25);
    line(c, "M55 99Q58 110 68 109M75 110Q85 117 94 110M100 109Q112 113 113 104", wash(sepia, 0.7), PEN.hairline);
    function toe(x: number, y: number, angle: number, size: number) {
      c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
      const toe = new Path2D("M-12 16C-23 6 -16 -19 -5 -22C8 -26 19 -14 17 3Q16 12 8 17");
      fill(c, toe, fur); grain(c, toe, 0.58); line(c, toe, sepia);
      line(c, "M-13 11Q-10 16 -7 17M-15 8L-14 14M11 12L9 18M12 9L12 14M-10 -14Q-5 -20 1 -20", sepia, PEN.hairline);
      const bean = new Path2D("M-9 1C-11 -12 6 -15 10 -3C14 13 -5 17 -9 1Z");
      fill(c, bean, pad); grain(c, bean, 0.5); line(c, bean, sepia, 1.25);
      c.restore();
    }
    toe(33, 105, -0.77, 0.72);
    toe(42, 49, -0.5, 0.96); toe(71, 31, -0.18, 1);
    toe(101, 33, 0.22, 1); toe(126, 55, 0.54, 0.91);
    if (extra) {
      toe(23, 77, -0.82, 0.91);
      c.setLineDash([3, 3]); c.strokeStyle = C.inkSoft; c.lineWidth = 1.2;
      c.beginPath(); c.arc(23, 77, 21, 0, Math.PI * 2); c.stroke();
    }
  });
}
