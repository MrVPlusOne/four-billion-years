import { tr } from "../i18n";
import { animate, arrow, C, circle, easeInOut, label, playButton, readout, reducedMotion, row, segmented, stage } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.42, 300, draw, 0.74);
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
    const y = h * 0.61, gate = w * 0.365, end = w - 26;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    const names = { align: "center", size: 13, weight: 600, halo: C.water } as const;
    label(ctx, tr("细菌 DNA", "Bacterial DNA"), w * 0.18, h - 22, names);
    label(ctx, tr("分解乳糖所需的基因", "Lactose-use genes"), w * 0.71, h - 22, names);
    // Three adjacent genes share a single entrance. Keep the ladder visible through them.
    ctx.fillStyle = C.card;
    ctx.fillRect(14, y - 6, w - 28, 12);
    const span = (end - w * 0.48) / 3;
    for (let i = 0; i < 3; i++) {
      const x = w * 0.48 + span * i;
      ctx.fillStyle = C.dead;
      ctx.beginPath();
      ctx.moveTo(x, y - 8); ctx.lineTo(x + span - 8, y - 8); ctx.lineTo(x + span - 2, y);
      ctx.lineTo(x + span - 8, y + 8); ctx.lineTo(x, y + 8); ctx.fill();
    }
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const dy of [-6, 6]) {
      ctx.moveTo(14, y + dy); ctx.lineTo(w - 14, y + dy);
    }
    for (let x = 16; x < w - 14; x += 8) {
      ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gate, y + 14); ctx.lineTo(gate, y + 24); ctx.stroke();
    arrow(ctx, gate, y + 24, gate + 20, y + 24);
    label(ctx, tr("入口", "Start"), gate - 6, y + 24, { align: "right", halo: false });
    function protein(x: number, lifted: number, blocker: boolean) {
      const dy = easeInOut(lifted);
      const py = y - 21 - (y - 80) * dy;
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
        ctx.beginPath();
        ctx.roundRect(-10, -13, 20, 26, blocker ? 6 : 10);
        ctx.roundRect(-6, 6, 12, 15, 4);
        ctx.fill();
        ctx.restore();
      }
      if (blocker && dy > 0) {
        circle(ctx, x, py - 5, 6 * dy);
        ctx.fillStyle = C.energy; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = C.paper; ctx.stroke();
      }
      label(ctx, blocker ? tr("路障", "Blocker") : tr("帮手", "Helper"), x, py - 26, names);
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
    ctx.beginPath();
    ctx.ellipse(x, py, 20, 16, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = C.machine; ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x - 15, py - 3, 30, 7, 4);
    ctx.fillStyle = C.water; ctx.fill();
    if (copying) {
      ctx.beginPath();
      ctx.moveTo(x - 7, py - 5);
      const len = progress * Math.min(90, w * 0.26);
      for (let d = 0; d < len; d++) ctx.lineTo(x - 7 - d * 0.8, py - 5 - d * 0.68 + 3 * Math.sin(d * 0.3));
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke();
      if (progress > 0.45) label(ctx, "RNA", x - len * 0.8 - 13, py - 20 - len * 0.68, names);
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
