import { tr } from "../i18n";
import { animate, arrow, button, C, easeInOut, label, legend, mix, playButton, readout, reducedMotion, row, stepDots, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 272, tr("两条旧 DNA 链分开，每条都带出一条互补的新链。", "The old DNA strands separate. A new complementary strand grows along each."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const controls = row(f.host);
  let progress = 0, target = 0, previous = -1;
  const play = playButton(controls, false, on => {
    if (on && progress === 7) progress = 0;
    target = on ? 7 : progress;
  });
  button(controls, tr("下一步", "Next"), () => {
    play.set(true);
    target = Math.floor(progress) + 1;
    if (reducedMotion()) advance(target);
  });
  button(controls, tr("↺ 重来", "↺ Restart"), () => { progress = 0; play.set(false); f.redraw(); });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  const old = "AGCTTG";
  const pair: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
  const key = [
    { label: tr("旧链", "Old strand"), color: f.ink, shape: "square" as const },
    { label: tr("新链", "New strand"), color: f.blue },
  ];
  // A six-rung window on a longer helix opens into the straightened view.
  const helix = document.createElement("canvas");
  helix.width = 960; helix.height = 183;
  const pen = helix.getContext("2d")!;
  pen.scale(3, 3);
  for (let i = 0; i < 26; i++) {
    const x = 10 + i * 12, dy = 22 * Math.sin(2 * Math.PI * i / 10.5);
    pen.strokeStyle = C.machine; pen.lineWidth = 1.6;
    pen.beginPath(); pen.moveTo(x, 30 - dy); pen.lineTo(x, 30 + dy); pen.stroke();
  }
  for (const front of [false, true]) {
    for (let i = 0; i <= 150; i++) {
      const a = 2 * Math.PI * i / 63;
      const sign = (Math.cos(a) >= 0) === front ? 1 : -1;
      const depth = Math.cos(a) * sign;
      pen.beginPath(); pen.arc(10 + 2 * i, 30 + sign * Math.sin(a) * 22, 3.6 + depth, 0, Math.PI * 2);
      pen.fillStyle = mix(C.inkSoft, C.water, 0.36 - 0.35 * depth);
      pen.fill(); pen.strokeStyle = C.paper; pen.lineWidth = 0.52; pen.stroke();
    }
  }
  function base(x: number, y: number, letter: string, copy = false) {
    f.box(x - 14, y - 12, 28, 26, copy ? C.membrane : C.ink, copy ? 13 : 5);
    f.box(x - 13, y - 12, 26, 23, copy ? f.blue : f.ink, copy ? 12 : 4);
    label(ctx, letter, x, y, { size: 15, align: "center", weight: 600, color: C.card, halo: false });
  }
  const openings = new Float32Array(6);
  const titles = [tr("一份双链 DNA", "One DNA molecule"), tr("旧链分开", "Strands separate"),
    tr("新链分别延伸", "New strands grow"), tr("两份双链 DNA", "Two DNA copies")];
  f.drawWith(() => {
    const gap = easeInOut(progress);
    const copied = Math.max(0, progress - 1);
    const phase = progress === 7 ? 3 : progress > 1 ? 2 : progress > 0 ? 1 : 0;
    label(ctx, titles[phase], 14, 17, { weight: 600, size: 14 });
    stepDots(ctx, Math.floor(progress), 7, 284, 17, f.blue);
    if (progress < 1) {
      ctx.globalAlpha = 1 - easeInOut(progress * 2);
      ctx.drawImage(helix, 10, 30, 320, 61);
      ctx.strokeStyle = C.machine; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(134, 31, 72, 58, 7); ctx.stroke();
      ctx.setLineDash([2, 4]); f.line([[134, 89], [42, 122]], C.machine, 1); f.line([[206, 89], [298, 122]], C.machine, 1);
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < old.length; i++) openings[i] = easeInOut((progress - i * 0.06) / 0.7);
    const top = (i: number) => 140 - 83 * openings[i];
    const bottom = (i: number) => 184 + 28 * openings[i];
    const links = (x: number, y: number, end: number, letter: string) => {
      const count = "CG".includes(letter) ? 3 : 2;
      for (let j = 0; j < count; j++) {
        const u = x + (j - (count - 1) / 2) * 4;
        f.line([[u, y], [u, end]], C.machine, 1.4);
      }
    };
    if (gap === 1) {
      f.box(12, 35, 316, 85, f.water, 12);
      f.box(12, 149, 316, 85, f.water, 12);
    }
    for (let i = 0; i < old.length; i++) {
      ctx.globalAlpha = 1 - easeInOut(openings[i] * 3);
      if (ctx.globalAlpha) links(55 + 46 * i, top(i), bottom(i), old[i]);
    }
    ctx.globalAlpha = 1;
    for (let side = 0; side < 2; side++) {
      const dir = side ? -1 : 1, start = side ? 285 : 55;
      const rowY = side ? bottom : top;
      const copyY = side ? 172 : 97;
      const end = start + dir * 46 * Math.max(0, copied - 1);
      if (copied >= 1) f.line([[start, copyY], [end, copyY]], f.blue, 3);
      if (phase === 2) arrow(ctx, side ? 286 : 54, side ? 140 : 129, side ? 54 : 286, side ? 140 : 129, f.blue);
      ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = 3.5; ctx.strokeStyle = f.ink;
      ctx.beginPath();
      for (let i = 0; i < old.length; i++) ctx.lineTo(55 + 46 * i, rowY(i));
      ctx.stroke();
      for (let i = 0; i < old.length; i++) {
        const x = start + dir * 46 * i;
        const col = side ? 5 - i : i, y = rowY(col);
        const letter = side ? pair[old[col]] : old[col];
        const t = easeInOut((copied - i) / 0.82);
        if (t) {
          ctx.globalAlpha = t;
          links(x, y, copyY, letter);
          base(x, copyY + dir * 12 * (1 - t), pair[letter], true);
          ctx.globalAlpha = 1;
        }
        base(x, y, letter);
      }
      f.text("3′", start - dir * 29, rowY(side ? 5 : 0), 13);
      f.text("5′", start + dir * 259, rowY(side ? 0 : 5), 13);
      if (copied >= 1) f.text("5′", start - dir * 29, copyY, 13, "center", f.blue);
      if (copied === 6) f.text("3′", start + dir * 259, copyY, 13, "center", f.blue);
    }
    legend(ctx, key, 72, 252, 255, 13);
    const done = Math.floor(progress);
    if (previous === done) return;
    previous = done;
    if (!done) {
      out.textContent = tr("盖住一行，能从另一行猜出它吗？", "Cover one row. Can you predict it from the other?");
      return;
    }
    const action = done === 7 ? tr("每份各有一条旧链、一条新链。", "Each copy has one old strand and one new strand.")
      : done === 1 ? tr("两条旧链各作一份模板。", "Each strand can now serve as a template.")
      : tr(`每条新链都配好了 ${done - 1} 个字母。`, `Each new strand has ${done - 1} of its six letters.`);
    out.textContent = `${stepText(done, 7)} · ${action}`;
  });
  function advance(next: number) {
    progress = Math.min(next, target);
    if (progress === target) play.set(false);
    f.redraw();
  }
  animate(f.host, dt => {
    if (progress < target) advance(progress + dt / (progress < 1 ? 1.25 : 0.95));
  });
}
