import { bloom, grain, line, plate } from "./illustration";
import { proteinSurface } from "./protein-surface";
import { tr } from "../i18n";
import { animate, arrow, C, easeInOut, label, playButton, readout, reducedMotion, row, segmented, stage, wash } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.46, 330, draw, 0.81);
  // Mirror a single painted half about each protein's hinge. The feet
  // keep their marks as they turn away from the DNA.
  const half = (blocker: boolean) => proteinSurface(34, 44, [
    [18, 21, 12, 14], [20, 14, blocker ? 10 : 8, 9, 1],
    [12, 12, 8, blocker ? 10 : 8, 1], [14, 29, 8, 7], [14, 36, 7, 5],
  ], blocker ? C.selfish : C.membrane);
  const helper = half(false), repressor = half(true);
  const upper = proteinSurface(60, 26, [[42, 12, 15, 10], [27, 11, 18, 9, 1], [14, 15, 11, 8, 1]]);
  const lower = proteinSurface(60, 18, [[30, 9, 17, 7, 1], [46, 8, 10, 6], [18, 8, 11, 5]]);
  const ground = plate(340, 140, c => {
    bloom(c, 126, 76, 142, 47, C.membrane, 0.07, 29);
    bloom(c, 230, 63, 107, 46, C.machine, 0.08, 56);
    const strip = new Path2D();
    strip.rect(0, 0, 340, 140);
    c.globalCompositeOperation = "source-atop";
    grain(c, strip, 0.95);
  });
  const geneTint = wash(C.machine, 0.3);
  const helix = new Path2D(), back = new Path2D(), pairs = new Path2D();
  // One repeating turn, with the strand in front swapping every half turn.
  for (let i = 0; i < 2; i++) {
    const x = i * 28, bend = i ? 11 : -11;
    helix.moveTo(x, 0); helix.bezierCurveTo(x + 8, bend, x + 20, bend, x + 28, 0);
    back.moveTo(x, 0); back.bezierCurveTo(x + 8, -bend, x + 20, -bend, x + 28, 0);
    for (let j = 1; j < 6; j++) {
      const d = 8 * Math.sin(j * Math.PI / 6);
      pairs.moveTo(x + 28 * j / 6, -d); pairs.lineTo(x + 28 * j / 6, d);
    }
  }
  const ctl = row(host);
  const play = playButton(ctl, true);
  let lactose = false, glucose = false, unbound = 0, away = 0, progress = -1, wait = 0;
  let completed = 0;
  const opts = [{ label: tr("无", "Off"), value: false }, { label: tr("有", "On"), value: true }];
  segmented(ctl, tr("乳糖", "Lactose"), opts, lactose, v => { lactose = v; update(); });
  segmented(ctl, tr("葡萄糖", "Glucose"), opts, glucose, v => { glucose = v; update(); });
  const out = readout(host);
  function update() {
    completed = wait = 0;
    if (!play.isPlaying() || reducedMotion()) {
      unbound = Number(lactose);
      away = Number(glucose);
    }
    describe();
    draw();
  }
  function describe() {
    const state = !lactose ? tr("路障挡住入口，几乎不抄", "Blocked · very little copying")
      : glucose ? tr("入口空着，偶尔启动", "Open without help · rare starts") : tr("帮手就位，频繁启动", "Open with help · frequent starts");
    out.textContent = tr(`${state} · 已抄完 ${completed} 条 RNA`, `${state} · RNA copies finished: ${completed}`);
  }
  function draw() {
    const { ctx, w, h } = s;
    const y = h * 0.61, gate = w * 0.365, end = w - 39;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.drawImage(ground, 0, y - 98, w, 140);
    const names = { align: "center", size: 13, weight: 600, halo: C.paper } as const;
    label(ctx, tr("细菌 DNA", "Bacterial DNA"), w * 0.18, h - 22, names);
    label(ctx, tr("分解乳糖所需的基因", "Lactose-use genes"), w * 0.71, h - 22, names);
    // Separate the three gene arrows from the helical strand above them.
    const span = (w * 0.52 - 14) / 3;
    for (let i = 0; i < 3; i++) {
      const x = w * 0.48 + span * i;
      ctx.fillStyle = geneTint; ctx.beginPath();
      ctx.moveTo(x, y + 20); ctx.lineTo(x + span - 9, y + 20); ctx.lineTo(x + span - 3, y + 24);
      ctx.lineTo(x + span - 9, y + 28); ctx.lineTo(x, y + 28); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.machine; ctx.lineWidth = 1.1; ctx.stroke();
    }
    const turns = Math.round((w - 28) / 56);
    ctx.save(); ctx.translate(14, y); ctx.scale((w - 28) / (turns * 56), 1);
    for (let i = 0; i < turns; i++) {
      line(ctx, pairs, C.machine, 1.05);
      line(ctx, back, C.machine, 2.1);
      line(ctx, helix, C.paper, 4.5);
      line(ctx, helix, C.ink, 2.5);
      ctx.translate(56, 0);
    }
    ctx.restore();
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gate, y + 14); ctx.lineTo(gate, y + 24); ctx.stroke();
    arrow(ctx, gate, y + 24, gate + 20, y + 24);
    label(ctx, tr("入口", "Start"), gate - 6, y + 24, { align: "right", halo: false });
    function protein(x: number, lifted: number, blocker: boolean) {
      const dy = easeInOut(lifted);
      const py = y - 22 - (y - 86) * dy;
      ctx.fillStyle = blocker ? C.selfish : C.membrane;
      ctx.beginPath();
      ctx.roundRect(x - 21, y - 9, 42, 18, 4);
      ctx.globalAlpha = 0.24;
      ctx.fill();
      ctx.globalAlpha = 1;
      // Paired lobes and two feet. The blocker's feet splay when a sugar binds.
      for (const sign of [-1, 1]) {
        ctx.save();
        ctx.translate(x + sign * 10, py);
        ctx.rotate(-sign * (blocker ? dy * 0.55 : 0.24));
        ctx.scale(sign, 1);
        ctx.drawImage(blocker ? repressor : helper, -16, -19, 34, 44);
        ctx.restore();
      }
      if (blocker && dy > 0) {
        ctx.beginPath();
        const r = 7 * Math.min(1, dy * 3);
        for (let i = 0; i < 6; i++) ctx.lineTo(x + r * Math.sin(i * Math.PI / 3), py - 5 + r * Math.cos(i * Math.PI / 3));
        ctx.closePath(); ctx.fillStyle = C.energy; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = C.paper; ctx.stroke();
      }
      label(ctx, blocker ? tr("路障", "Blocker") : tr("帮手", "Helper"), x, py - 30, names);
    }
    protein(w * 0.15, away, false);
    protein(gate, unbound, true);

    const copying = progress >= 0;
    // Approach the entrance during the last quarter second of the wait.
    const delay = glucose ? 4.5 : 0.25;
    const dock = easeInOut((wait - delay + 0.25) / 0.25);
    const x = copying ? gate + (end - gate) * progress : w * 0.75 + (gate - w * 0.75) * dock;
    const py = copying ? y : 68 + (y - 68) * dock;
    label(ctx, tr("抄写酶", "RNA polymerase"), w * 0.75, 21, names);
    ctx.strokeStyle = C.machine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.75, 33); ctx.lineTo(x, py - 21); ctx.stroke();
    // The upper and lower jaws leave a channel for the DNA.
    ctx.drawImage(upper, x - 30, py - 25, 60, 26);
    ctx.drawImage(lower, x - 30, py + 1, 60, 18);
    if (copying) {
      ctx.beginPath();
      ctx.moveTo(x - 12, py - 14);
      const len = progress * Math.min(90, w * 0.26);
      for (let d = 0; d < len; d++) ctx.lineTo(x - 12 - d * 0.8, py - 14 - d * 0.65 + 3 * Math.sin((d - len) * 0.3));
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke();
      if (progress > 0.45) label(ctx, "RNA", x - len * 0.8 - 13, py - 27 - len * 0.65, names);
    }
  }
  update();
  animate(host, dt => {
    if (!play.isPlaying()) return;
    const slide = (a: number, v: boolean) => v ? Math.min(1, a + dt * 2) : Math.max(0, a - dt * 2);
    const moving = unbound !== Number(lactose) || away !== Number(glucose);
    unbound = slide(unbound, lactose);
    away = slide(away, glucose);
    if (progress >= 0) {
      progress += dt * 0.52;
      if (progress >= 1) {
        completed++;
        progress = -1;
        wait = 0;
        describe();
      }
    } else {
      if (lactose && unbound === 1) wait += dt;
      if (wait >= (glucose ? 4.5 : 0.25) && lactose) progress = 0;
      else if (!moving && (!wait || wait < (glucose ? 4.25 : 0))) return;
    }
    draw();
  });
}
