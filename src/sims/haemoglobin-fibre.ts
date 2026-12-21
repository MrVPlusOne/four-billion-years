import { tr } from "../i18n";
import { C, button, circle, css, easeInOut, guide, label, mix, segmented, stage, stagePoint } from "./lib";
import { bloom, disc, grain, line, plate } from "./illustration";
import { proteinSurface } from "./protein-surface";
import { concentrationSeries, outcome } from "./red-cell-race-model";
import { centre as centred, raceArt, result, right } from "./red-cell-race-art";
import { racePlayer } from "./red-cell-race-kit";

// A magnified segment, not a count of all the molecules in a real fibre.
const COUNT = 10;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 2, 468, () => { fitGrid(); player.paint(); });
  const { ctx, canvas } = s;
  const art = raceArt(ctx);
  const red = css("--cell"), rim = mix(red, C.ink, 0.45), centre = mix(red, C.paper, 0.6);
  const dark = mix(rim, C.ink, 0.25);
  // The two beta chains sit opposite one another. Enlarge just the facing sites.
  const alpha = proteinSurface(58, 60, [[29,30,27,25], [21,17,16,14], [45,28,11,17], [14,36,12,14]]);
  const beta = proteinSurface(60, 60, [[29,29,27,24], [20,17,15,13], [43,34,14,17], [28,45,16,12]]);
  const valine = disc(C.oil, "hatched"), glutamate = disc(C.membrane), oxygenDisc = disc(C.electron);
  const water = plate(380, 340, c => {
    c.fillStyle = C.water; c.fillRect(0, 0, 380, 340);
    bloom(c, 139, 107, 165, 73, C.membrane, 0.08, 41);
    bloom(c, 297, 89, 103, 64, C.machine, 0.09, 25);
    bloom(c, 63, 268, 96, 90, C.membrane, 0.055, 75);
    const area = new Path2D();
    area.rect(0, 0, 380, 340);
    grain(c, area, 0.15);
  });
  // Keep the pigment attached to the changing outline. The pale dimple
  // is a separate pass so it can fade as the red cell bends.
  const redWash = plate(180, 144, c => {
    c.fillStyle = red; c.fillRect(0, 0, 180, 144);
    bloom(c, 60, 53, 74, 29, centre, 0.85, 71);
    bloom(c, 120, 80, 65, 38, rim, 0.63, 58);
    bloom(c, 114, 54, 82, 17, red, 0.68, 33);
    const area = new Path2D();
    area.rect(0, 0, 180, 144);
    grain(c, area, 0.78);
  });
  const dimple = plate(100, 70, c => {
    bloom(c, 51, 35, 39, 20, centre, 0.78, 56);
    bloom(c, 44, 30, 29, 14, C.paper, 0.61, 23);
    line(c, "M18 31Q31 12 71 22M23 30Q39 18 59 21", rim, 1.2);
  });
  const hatch = new Path2D();
  for (let i = 0; i < 26; i++) {
    hatch.moveTo(-1.34, 0.13 + 0.035 * i);
    hatch.quadraticCurveTo(0, -2.38 + i * 0.058, 1.36, 0.27 + i * 0.033);
  }

  const steps = [
    { say: tr("镰变型带着氧时，油性的缬氨酸虽凸在外面，却对不上邻居的小窝。",
      "The oily valine sticks out, but with oxygen bound the two molecules don’t line up."),
      next: tr("试试普通型", "Try ordinary") },
    { say: tr("普通型也卸了氧，可带电的谷氨酸碰上油性小窝，还是贴不牢。",
      "Ordinary haemoglobin releases oxygen, but charged glutamate won’t stick in the oily pocket."),
      next: tr("换镰变型", "Try sickle"), seconds: 2 },
    { say: tr("镰变型卸氧后，缬氨酸嵌进小窝，两块油性表面就能一起避开水。",
      "Once sickle haemoglobin releases oxygen, valine fits into the pocket, shielding both oily surfaces from water.") },
    { say: tr("等上一阵，许多分子接成硬纤维，能把红细胞撑弯。",
      "After a delay, many molecules can join into stiff fibres that bend the red cell."),
      next: tr("重新吸氧", "Restore oxygen"), seconds: 2 },
    { say: tr("氧气一回来，分子就松开了，纤维也跟着散开。",
      "This time, taking up oxygen again loosens the contacts and the fibre comes apart."),
      next: tr("跟一颗走", "Follow a cell"), seconds: 1.8 },
    { say: tr("卸了氧还得等一阵才会长出纤维，这颗红细胞赶在那之前挤过了虚线。",
      "After oxygen leaves, this cell slips past the dashed line before a fibre can form."),
      next: tr("耗时翻倍", "Double the time"), seconds: 2.4 },
    { say: tr("同一颗细胞，等纤维的时间没变，可路上得花两倍的时间，纤维就抢了先。",
      "The wait is the same, but double the crossing time and fibres appear first."),
      next: tr("看 48 颗", "See 48 cells"), seconds: 4.8 },
  ];
  const fast = concentrationSeries(false, false), slow = concentrationSeries(false, true);
  let batch = fast, chosen = 24, longer = false, dilute = false, lab = false;
  let sickle = true, low = true, released = 0, approach = 0, assembled = 0;
  let picking = false;
  const player = racePlayer(host, steps, draw, () => lab ? 2 : longer ? 4.8 : 2.4, reset);
  const time = button(player.extra, tr("耗时翻倍", "Double time"), () => { longer = !longer; compare(); });
  const less = button(player.extra, tr("稀 8%", "Dilute 8%"), () => { dilute = !dilute; compare(); });
  const zoom = button(player.extra, "", () => {
    lab = !lab;
    controls();
    if (lab) player.replay();
    else player.finish();
  });
  const controlsRow = player.extra.parentElement!;
  controlsRow.querySelector<HTMLElement>(".btn-primary")!.dataset.action = "advance";
  time.dataset.action = "time";
  less.dataset.action = "dilute";
  zoom.dataset.action = "zoom";
  const options = document.createElement("div");
  player.extra.appendChild(options);
  const kind = segmented(options, "", [
    { label: tr("普通", "Usual"), value: false }, { label: tr("镰变型", "Sickle"), value: true },
  ], true, v => { sickle = v; if (lab) player.replay(); });
  const oxygen = segmented(options, tr("氧", "O₂"), [
    { label: tr("充足", "High"), value: false }, { label: tr("减少", "Low"), value: true },
  ], true, v => { low = v; if (lab) player.replay(); });
  kind.element.dataset.action = "kind";
  oxygen.element.dataset.action = "oxygen";
  function controls() {
    zoom.textContent = lab ? tr("看整批", "48 cells") : tr("看分子", "Molecules");
    time.style.display = less.style.display = lab ? "none" : "";
    options.style.display = lab ? "contents" : "none";
    for (const [b, on] of [[time, longer], [less, dilute]] as const) {
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    }
  }
  function compare() {
    batch = concentrationSeries(dilute, longer);
    controls();
    player.finish();
  }
  function reset() {
    longer = dilute = lab = false;
    chosen = 24;
    batch = fast;
    kind.set(true);
    oxygen.set(true);
    controls();
  }

  // Each close-up starts from the preceding stop, even after rapid taps.
  function molecules(index: number, t: number) {
    if (index < steps.length) sickle = index !== 1;
    const growing = index === 3, dissolving = index === 4;
    released = index === 0 ? 0 : index === 1 ? Math.min(1, t * 2.5) : index === 4 ? 1 - t : 1;
    approach = index === 0 ? 0 : index === 1 ? Math.max(0, (t - 0.4) / 0.3)
      : index === 2 ? t : index === 4 ? 1 - t : 1;
    assembled = COUNT * (growing ? t : dissolving ? 1 - t : 0);
    if (lab) {
      released = low ? Math.min(1, 3 * t) : 1 - t;
      approach = low ? Math.min(sickle ? 1 : 2, Math.max(0, 3 * t - 1)) : 1 - t;
      assembled = !sickle ? 0 : COUNT * (low ? Math.max(0, 3 * t - 2) : 1 - t);
      const message = !low ? tr("氧气回来，分子又散开了。", "With oxygen back, the molecules separate.")
        : sickle ? steps[3].say : steps[1].say;
      player.explain(message);
    }
    ctx.drawImage(water, 0, 0, s.w, s.h);
    ctx.save();
    const scale = Math.max(0.86, Math.min(1.28, s.w / 324));
    ctx.translate(0, (s.h - 340 * scale) / 2);
    ctx.scale(scale, scale);
    const open = easeInOut((released - 0.4) / 0.6);
    closeUp(s.w / scale, open);
    overview(s.w / scale, open);
    ctx.restore();
  }

  function cell(x: number, y: number, k: number) {
    // The membrane bends as a growing bundle stiffens the cell. Its central
    // depression shallows and stays inside that same contour throughout.
    const a = easeInOut((assembled - 2) / (COUNT - 2));
    ctx.save();
    ctx.translate(x, y + k * 0.28 * a); ctx.rotate(-0.22); ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(-1 - 0.23 * a, 0.29 * a);
    ctx.bezierCurveTo(-1 - 0.08 * a, -0.89 - 0.48 * a, 1, -0.89 - 0.48 * a, 1 + 0.23 * a, 0.23 * a);
    ctx.bezierCurveTo(1 - 0.21 * a, 0.89 - 1.38 * a, -1 + 0.23 * a, 0.89 - 1.38 * a, -1 - 0.23 * a, 0.29 * a);
    ctx.closePath();
    ctx.fillStyle = red; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 3 / k; ctx.stroke(); ctx.clip();
    ctx.drawImage(redWash, -1.25, -1, 2.5, 2);
    ctx.globalAlpha = a * 0.65;
    ctx.lineWidth = 0.8 / k; ctx.strokeStyle = dark; ctx.stroke(hatch);
    ctx.globalAlpha = 1 - a;
    ctx.translate(0, -0.27 * a);
    ctx.drawImage(dimple, -0.7, -0.49, 1.4, 0.98);
    ctx.scale(1, 0.69);
    // An engraved crescent follows the high rim around the biconcavity.
    ctx.strokeStyle = dark; ctx.lineWidth = 0.65 / k;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(0, 0, 0.7 + 0.052 * i, -0.12 - i * 0.06, 1.8 + i * 0.12); ctx.stroke();
    }
    ctx.restore();
  }

  function oxygenPair(x: number, y: number) {
    ctx.fillStyle = C.water;
    circle(ctx, x - 3, y + 2, 6); ctx.fill();
    circle(ctx, x + 3, y - 2, 6); ctx.fill();
    ctx.drawImage(oxygenDisc, x - 8, y - 3, 10, 10);
    ctx.drawImage(oxygenDisc, x - 2, y - 7, 10, 10);
  }

  function paintMolecule(ctx: CanvasRenderingContext2D, open: number, side: number, sickle: boolean) {
    ctx.drawImage(alpha, -35 + open * 4, -54, 58, 60);
    ctx.drawImage(alpha, -23 - open * 4, -6, 58, 60);
    ctx.drawImage(beta, -56, -30, 60, 60);
    ctx.drawImage(beta, -4, -30, 60, 60);
    if (side >= 0) {
      // An inset with a dark floor and a raised lip opens on the receiving chain.
      ctx.beginPath();
      ctx.ellipse(-50, 0, 1 + open * 16, 16, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = C.inkSoft; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = centre; ctx.stroke();
      ctx.lineWidth = 1.5; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    if (side <= 0) {
      circle(ctx, 53, 0, 10.5);
      ctx.lineWidth = 3; ctx.strokeStyle = C.paper; ctx.stroke();
      ctx.drawImage(sickle ? valine : glutamate, 43, -10, 20, 20);
      if (!sickle) {
        ctx.fillStyle = C.card; ctx.fillRect(47, -1.3, 12, 2.6);
      }
    }
  }

  // In the overview the ten rotating copies usually share one of two poses.
  // Stamp those as a unit. Draw intermediate openings at their actual widths.
  const miniatures = [false, true].map(variant => [0, 1].map(open => plate(68, 56, c => {
    c.translate(34, 28); c.scale(0.5, 0.5);
    paintMolecule(c, open, 0, variant);
  })));

  function molecule(x: number, y: number, scale: number, angle: number, open: number, side = 0) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(angle);
    if (!side && (open === 0 || open === 1)) {
      ctx.drawImage(miniatures[Number(sickle)][open], -68, -56, 136, 112);
    } else {
      paintMolecule(ctx, open, side, sickle);
    }
    if (side && released < 0.82) {
      const t = easeInOut(released / 0.82);
      ctx.globalAlpha = 1 - t * t;
      for (let i = 0; i < 4; i++) {
        // Let oxygen drift clear of the two surface features being compared.
        const a = i * Math.PI / 2 + 0.12 + (i % 2 ? -0.18 : 0.48) * t;
        oxygenPair(Math.cos(a) * (29 + 34 * t), Math.sin(a) * (29 + 30 * t));
      }
    }
    ctx.restore();
  }

  function closeUp(w: number, open: number) {
    const gap = (sickle ? 24 : 18) * easeInOut(1 - Math.abs(approach - 1));
    const d = 75 - gap;
    const mid = w / 2;
    molecule(mid + d, 91, 1, 0, open, 1);
    molecule(mid - d, 91, 1, 0, open, -1);
    const knob = mid - d + 53, lip = mid + d - 50 + open * 10;
    // Leaders converge on distinct sides of the contact, even once it has closed.
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(mid - 67, 29); ctx.lineTo(knob - 14, 29); ctx.lineTo(knob - 3, 78);
    ctx.moveTo(mid + 67, 29); ctx.lineTo(lip + 18, 29); ctx.lineTo(lip + 1, 76);
    ctx.stroke();
    const text = { align: "center", weight: 600, size: 13, halo: false } as const;
    label(ctx, sickle ? tr("油性的缬氨酸", "Oily valine") : tr("带电的谷氨酸", "Charged glutamate"), mid - 78, 17, text);
    label(ctx, open > 0.5 ? tr("小窝露出来了", "Pocket open") : tr("对不上小窝", "Pocket out of line"), mid + 78, 17, text);
    const oxy = released < 0.5;
    if (oxy) oxygenPair(mid - 53, 159);
    label(ctx, oxy ? tr("装着氧气", "Oxygen bound") : tr("已卸下氧气", "Oxygen released"), mid + (oxy ? 9 : 0), 159, text);
  }

  function overview(w: number, open: number) {
    const x = w * 0.175, k = Math.min(w * 0.119, 63), left = w * 0.34;
    const pw = w - left - 9, y = 259;
    const spotX = x + k * 0.42, spotY = y - k * 0.34;
    ctx.strokeStyle = C.machine; ctx.lineWidth = 1.25;
    ctx.setLineDash([3, 4]); ctx.beginPath();
    ctx.moveTo(spotX, spotY); ctx.lineTo(left, 195);
    ctx.moveTo(spotX, spotY); ctx.lineTo(left, 318); ctx.stroke(); ctx.setLineDash([]);
    cell(x, y, k);
    circle(ctx, spotX, spotY, k * 0.15); ctx.strokeStyle = C.ink; ctx.stroke();
    label(ctx, tr("红细胞", "Red blood cell"), x, 193, { size: 13, weight: 600, align: "center", halo: false });
    ctx.beginPath(); ctx.roundRect(left, 179, pw, 149, 12);
    ctx.fillStyle = C.paper; ctx.fill();
    label(ctx, assembled === COUNT ? tr("血红蛋白纤维", "Haemoglobin fibre") : tr("血红蛋白", "Haemoglobin"),
      left + pw / 2, 196, { size: 13, weight: 600, align: "center" });
    const scale = Math.min(0.411, (pw - 20) / 598);
    const pitch = 102 * scale;
    for (let i = COUNT - 1; i >= 0; i--) {
      const t = easeInOut((assembled - i * 0.85) / 2.35);
      const col = Math.floor(i / 2) - 2, side = i % 2 ? 1 : -1;
      const bx = left + pw / 2 + (col + side * 0.16) * pitch;
      const by = 266 + pitch * (side * 0.407 + col * 0.09);
      const freeX = left + pw / 2 + col * (pw - 18) / 5 + 3 * Math.sin(i * 1.8);
      const freeY = 266 + side * (29 + 12 * Math.sin(2.3 * i));
      molecule(freeX + (bx - freeX) * t, freeY + (by - freeY) * t,
        scale, (1 - t) * Math.sin(1 + i * 1.13) * 2.7 + t * 0.09, Math.max(open, t));
    }
  }

  // The grid doubles as a picker. At phone width each of the eight columns
  // is 40 px. On smaller screens grow downwards instead of shrinking targets.
  const cols = () => s.w < 320 ? 6 : 8;
  const gridY = 226;
  const gridHeight = () => gridY + 40 * 48 / cols() + 2;
  function fitGrid() {
    const height = picking ? gridHeight() : s.h;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.height !== Math.round(height * dpr)) {
      canvas.style.height = height + "px";
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  function pick(i: number) {
    if (i < 0 || i >= batch.length) return;
    chosen = i;
    player.replay();
  }
  canvas.addEventListener("click", e => {
    if (!picking) return;
    // The six-column grid extends below the height of the molecular view.
    const [x, y] = stagePoint({ ...s, h: gridHeight() }, e);
    const row = Math.floor((y - gridY) / 40);
    if (row >= 0) pick(row * cols() + Math.floor(x * cols() / s.w));
  });
  canvas.addEventListener("keydown", e => {
    if (!picking) return;
    const offset: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols(), ArrowDown: cols(), Enter: 0, " ": 0 };
    if (!(e.key in offset)) return;
    e.preventDefault();
    pick(chosen + offset[e.key]);
  });

  function draw(index: number, t: number) {
    const many = index === steps.length;
    controlsRow.classList.toggle("cell-batch", many);
    const interactive = many && !lab;
    if (interactive !== picking) {
      picking = interactive;
      fitGrid();
      canvas.tabIndex = picking ? 0 : -1;
      canvas.style.cursor = picking ? "pointer" : "";
    }
    if (index < 5 || lab) return molecules(index, t);
    const { w } = s;
    const group = many ? batch : index === 5 ? fast : slow;
    const cell = group[many ? chosen : 24], state = outcome(cell, t);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, gridHeight());
    label(ctx, many ? tr(`第 ${chosen + 1} 颗`, `Cell ${chosen + 1}`) : tr("已卸氧", "Oxygen released"), 12, 16, { weight: 600, size: 14 });
    label(ctx, result(state), w - 12, 16, right);
    art.lane(w, 33, many ? 102 : 136, cell, t);
    art.clocks(w, many ? 152 : 203, cell, t);
    if (!many) {
      label(ctx, cell.transit === 100 ? tr("原来的速度", "Original speed") : tr("通过时间翻倍", "Twice as long to cross"), w / 2, 264, centred);
      assembled = state === 2 ? COUNT : 0;
      released = approach = 1;
      ctx.save();
      ctx.translate(0, 112);
      overview(w, 1);
      ctx.restore();
      return;
    }
    let out = 0, fibres = 0;
    const pitch = w / cols();
    for (let i = 0; i < group.length; i++) {
      const mark = outcome(group[i], t);
      if (mark === 1) out++;
      if (mark === 2) fibres++;
      art.stamp(mark, (i % cols() + 0.5) * pitch, gridY + 20 + Math.floor(i / cols()) * 40, 30, i === chosen);
    }
    art.stamp(1, 22, 209, 24);
    art.stamp(2, w - 22, 209, 24);
    const passed = tr(`先过线 ${out}`, `Exit first  ${out}`), formed = tr(`先长纤维 ${fibres}`, `Fibre first  ${fibres}`);
    label(ctx, passed, 40, 209, { weight: 600, size: 14 });
    label(ctx, formed, w - 40, 209, right);
    const note = tr("同样大的红细胞，镰变型装得越多，浓度越高。下面从稀到浓排好了，点一颗重放。",
      "More sickle haemoglobin in the same space means a higher concentration. Tap a cell, from least to most concentrated.");
    const desc = tr(`第 ${chosen + 1} 颗`, `Cell ${chosen + 1}`) + " · " + result(state) + " · " + passed + " · " + formed;
    player.explain(note, desc + tr("。用方向键换一颗，回车重放。", ". Arrow keys select a cell. Enter replays it."));
  }
  controls();
  player.start();
  guide(el, (part, tick, prior) => {
    if (prior < 0) {
      // Keep the cell highlighted through both comparisons. Only the
      // crossing time and concentration change, never the cell's draw.
      chosen = part === 8 ? 0 : part >= 9 ? 47 : 24;
      longer = part === 10 || part === 11;
      dilute = part >= 11;
      batch = concentrationSeries(dilute, longer);
      lab = false;
      kind.set(part < 15);
      oxygen.set(part !== 14 && part !== 15);
      lab = part >= 13;
      controls();
    }
    player.seek(Math.min(part, steps.length), tick / 100);
  });
}
