import { tr } from "../i18n";
import { animate, arrow, button, C, easeInOut, label, legend, playButton, readout, reducedMotion, row, stepDots, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 244, tr("两条旧 DNA 链分开，每条都带出一条互补的新链。", "The old DNA strands separate. A new complementary strand grows along each."));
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
  function base(x: number, y: number, letter: string, copy = false) {
    f.box(x - 13, y - 12, 26, 24, copy ? f.blue : f.ink, copy ? 12 : 4);
    label(ctx, letter, x, y, { size: 15, align: "center", weight: 600, color: C.card, halo: false });
  }
  const titles = [tr("一份双链 DNA", "One DNA molecule"), tr("旧链分开", "Strands separate"),
    tr("新链分别延伸", "New strands grow"), tr("两份双链 DNA", "Two DNA copies")];
  f.drawWith(() => {
    const gap = easeInOut(progress);
    const top = 99 - 47 * gap, bottom = 135 + 47 * gap;
    const copied = Math.max(0, progress - 1);
    const phase = progress === 7 ? 3 : progress > 1 ? 2 : progress > 0 ? 1 : 0;
    label(ctx, titles[phase], 14, 17, { weight: 600, size: 14 });
    stepDots(ctx, Math.floor(progress), 7, 284, 17, f.blue);
    if (gap === 1) {
      f.box(13, 33, 314, 70, f.water, 11);
      f.box(13, 131, 314, 70, f.water, 11);
    }
    for (let side = 0; side < 2; side++) {
      const y = side ? bottom : top, dir = side ? -1 : 1;
      const start = side ? 285 : 55;
      f.line([[29, y], [311, y]], f.ink, 3);
      const end = start + dir * 46 * Math.max(0, copied - 1);
      if (copied >= 1) f.line([[start, y + dir * 34], [end, y + dir * 34]], f.blue, 3);
      if (phase === 2) arrow(ctx, side ? 286 : 54, side ? 122 : 111, side ? 54 : 286, side ? 122 : 111, f.blue);
      for (let i = 0; i < old.length; i++) {
        const x = start + dir * 46 * i;
        const letter = side ? pair[old[5 - i]] : old[i];
        if (gap < 1 && !side) {
          ctx.globalAlpha = 1 - gap;
          f.line([[x, top], [x, bottom - 12]], C.machine);
          ctx.globalAlpha = 1;
        }
        base(x, y, letter);
        const t = easeInOut((copied - i) / 0.82);
        if (t === 0) continue;
        ctx.globalAlpha = t;
        f.line([[x, y + dir * 12], [x, y + dir * 25]], C.machine, 1.5);
        base(x, y + dir * (34 + 9 * (1 - t)), pair[letter], true);
        ctx.globalAlpha = 1;
      }
    }
    legend(ctx, key, 72, 224, 255, 13);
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
