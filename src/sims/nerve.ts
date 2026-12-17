// The recurrent laryngeal nerve, from fish to giraffe. In a fish the nerve
// runs from the brain, under a blood vessel near the gills, to the throat: a
// short trip. Stretch the neck and the heart and its big vessel move down
// into the chest, dragging the hooked nerve with them.

import { FONT, animate, css, readout, row, slider, stage, button } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.78, 560, () => draw(), 1.25);
  const ctl = row(host);
  let t = 0;
  let playing = false;
  const stageName = (v: number) => (v < 0.15 ? tr("鱼一样的祖先", "fish-like ancestor") : v < 0.55 ? tr("有了脖子（像人）", "a neck (like ours)") : tr("长颈鹿", "giraffe"));
  const sl = slider(ctl, {
    label: tr("从鱼到长颈鹿", "From fish to giraffe"),
    min: 0,
    max: 1,
    step: 0.01,
    value: 0,
    fmt: stageName,
    onInput: (v) => {
      t = v;
      draw();
    },
  });
  button(ctl, tr("▶ 让脖子慢慢长出来", "▶ Grow the neck slowly"), () => {
    if (t >= 1) sl.set(0);
    playing = true;
  }, "btn-primary");
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const hx = w * 0.5;
    const headR = Math.min(46, w * 0.11);
    const headY = 24 + headR;
    const neckW = headR * 0.9;
    // The neck grows from nothing to most of the height; the body sits below it.
    const neckTop = headY + headR * 0.6;
    const neckLen = 6 + t * (h - neckTop - 130);
    const bodyY = neckTop + neckLen + 50;
    const larynx = { x: hx + neckW * 0.45, y: neckTop + 12 };
    const brain = { x: hx - headR * 0.15, y: headY - headR * 0.2 };
    // The vessel the nerve hooks under: by the gills in a fish, by the heart in the chest later.
    const vessel = { x: hx - neckW * 0.05, y: neckTop + neckLen + 26, r: 9 };
    // Body and neck.
    ctx.fillStyle = css("--hill");
    ctx.strokeStyle = css("--green");
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(hx + 40 * t, bodyY + 30, Math.min(w * 0.42, 150), 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(hx - neckW, neckTop - 4, neckW * 2, neckLen + 40);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - neckW, neckTop);
    ctx.lineTo(hx - neckW, neckTop + neckLen + 30);
    ctx.moveTo(hx + neckW, neckTop);
    ctx.lineTo(hx + neckW, neckTop + neckLen + 30);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Gill slits fade out as the neck appears.
    if (t < 0.3) {
      ctx.globalAlpha = 1 - t / 0.3;
      ctx.strokeStyle = css("--green");
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(hx + headR * 0.55 + k * 9, neckTop + 22, 10, -1.1, 1.1);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // Brain and voice box.
    ctx.fillStyle = "#e9c8d6";
    ctx.beginPath();
    ctx.ellipse(brain.x, brain.y, headR * 0.45, headR * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c9a4c0";
    ctx.beginPath();
    ctx.ellipse(larynx.x, larynx.y, 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Heart and vessel.
    ctx.fillStyle = "#d9534f";
    ctx.beginPath();
    ctx.arc(vessel.x, vessel.y, vessel.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9534f";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(vessel.x, vessel.y);
    ctx.lineTo(vessel.x + 4, vessel.y + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(vessel.x + 6, vessel.y + 36, 11, 0, Math.PI * 2);
    ctx.fillStyle = "#c9302c";
    ctx.fill();
    // The nerve: down the back of the neck, under the vessel, back up the front to the voice box.
    const backX = hx - neckW * 0.55;
    const frontX = hx + neckW * 0.3;
    const under = vessel.y + vessel.r + 7;
    const path: [number, number][] = [
      [brain.x - 6, brain.y + 6],
      [backX, neckTop + 4],
      [backX, vessel.y],
    ];
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI - (k / 12) * Math.PI;
      path.push([vessel.x + Math.cos(a) * (vessel.x - backX), vessel.y + Math.sin(a) * (under - vessel.y)]);
    }
    path.push([frontX, vessel.y], [frontX, larynx.y + 14], [larynx.x - 4, larynx.y + 4]);
    ctx.strokeStyle = css("--blue");
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    // The route a designer would take.
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = css("--accent");
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(brain.x + 8, brain.y + 8);
    ctx.lineTo(larynx.x, larynx.y - 8);
    ctx.stroke();
    ctx.setLineDash([]);
    // Labels.
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillStyle = css("--ink-soft");
    const lx = hx + neckW + 10;
    ctx.fillText(tr("脑", "brain"), hx + headR + 8, brain.y);
    ctx.fillText(tr("喉咙（发声的地方）", "voice box"), lx, larynx.y + 4);
    ctx.fillStyle = "#b03a36";
    ctx.fillText(t < 0.15 ? tr("通往鳃的血管", "vessel to the gills") : tr("心脏旁的大血管", "vessel by the heart"), lx, vessel.y + 4);
    ctx.fillStyle = css("--blue");
    ctx.textAlign = "right";
    ctx.fillText(tr("神经", "nerve"), backX - 8, Math.min(vessel.y - 20, neckTop + 40 + neckLen * 0.4));
    ctx.fillStyle = css("--accent");
    ctx.textAlign = "right";
    ctx.fillText(tr("直接连过去的路（虚线）", "direct route (dashed)"), hx - headR - 8, headY + headR * 0.4);
    let len = 0;
    for (let k = 1; k < path.length; k++) len += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
    const direct = Math.hypot(larynx.x - brain.x, larynx.y - brain.y);
    const ratio = (len / direct).toFixed(0);
    out.innerHTML =
      tr(`<b>${stageName(t)}</b> · 神经绕的路是直线距离的 <b>${ratio}</b> 倍`, `<b>${stageName(t)}</b> · the nerve's route is <b>${ratio}</b> times the direct distance`) +
      (t > 0.95 ? tr(" · 在最高的长颈鹿身上，这一趟接近 5 米", " · in the tallest giraffes the trip is nearly 5 metres") : "");
  }

  animate(host, (dt) => {
    if (!playing) return;
    sl.set(Math.min(1, t + dt / 7));
    if (t >= 1) playing = false;
  });
  draw();
}
