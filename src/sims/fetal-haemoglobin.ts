// Why cutting a switch treats sickle cell disease, one row per press. Before
// birth the switch is intact but fetal red cells hold back making the blocker
// (the message is there; its translation is blocked), so the fetal gene is on.
// After birth blocker builds up and shuts the fetal gene off, and the adult
// gene with its wrong letter takes over.
// Treatment cuts the switch: little blocker, the fetal gene comes back on,
// and the adult gene still carries its wrong letter.

import { tr } from "../i18n";
import { C, FONT, animate, arrow, button, easeInOut, label, readout, reducedMotion, row, stage, stepText, wash, markRestart } from "./lib";
import { barInk } from "./comparison-kit";
import { helix } from "./cell-illustration";
import { proteinSurface } from "./protein-surface";

type Switch = "early" | "active" | "cut";

interface Panel {
  when: string;
  kind: string;
  switch: Switch;
  switchText: string;
  adultText: string;
  adultOn: boolean;
  say: string;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 382, draw, 1.15);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => go(shown - 1, true));
  const next = button(ctl, "", () => go(shown === 2 ? 0 : shown + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const blocker = proteinSurface(42, 34, [
    [12, 17, 11, 12], [28, 16, 13, 11], [19, 9, 9, 8], [9, 26, 7, 7], [31, 24, 7, 9],
  ]);
  const on = barInk(s.ctx, C.ok), intact = barInk(s.ctx, C.membrane);
  const rule = wash(C.ink, 0.72);
  s.canvas.setAttribute("aria-label", tr(
    "出生前，路障蛋白还造得很少，胎儿型血红蛋白基因开着。出生后路障造多了，把胎儿型基因关掉，带着错字的成人型基因接班。治疗剪坏这个开关，路障减少，胎儿型基因重新打开，成人型基因里的错字还在。",
    "Before birth little blocker is made yet and the fetal haemoglobin gene is on. After birth more blocker shuts the fetal gene off, and the adult gene with its wrong letter takes over. Treatment cuts the switch, so less blocker is made and the fetal gene comes back on, while the adult gene keeps its wrong letter.",
  ));
  const panels: Panel[] = [
    {
      when: tr("出生前", "Before birth"), kind: tr("主要是胎儿型", "Mostly fetal"),
      switch: "early", switchText: tr("开关", "Switch"),
      adultText: tr("成人型基因（有错字）：用得少", "Adult gene (wrong letter): little used"), adultOn: false,
      say: tr(
        "出生前：路障蛋白还造得很少，胎儿型基因开着。成人型基因已经带着那个错字，只是还用得少。",
        "Before birth: very little blocker is made yet, so the fetal gene is on. The adult gene already carries the wrong letter, but it is little used.",
      ),
    },
    {
      when: tr("出生后", "After birth"), kind: tr("主要是镰变型", "Mostly sickle"),
      switch: "active", switchText: tr("开关", "Switch"),
      adultText: tr("成人型基因（有错字）：开", "Adult gene (wrong letter): on"), adultOn: true,
      say: tr(
        "出生后：路障蛋白造多了，把胎儿型基因关掉。成人型基因接班，造出的是镰变型。",
        "After birth: lots of blocker is made, and it shuts the fetal gene off. The adult gene takes over and makes sickle haemoglobin.",
      ),
    },
    {
      when: tr("治疗后", "After treatment"), kind: tr("胎儿型又回来了", "Fetal type returns"),
      switch: "cut", switchText: tr("开关被剪坏", "Switch cut"),
      adultText: tr("成人型基因（错字还在）：开", "Adult gene (wrong letter still there): on"), adultOn: true,
      say: tr(
        "治疗后：开关被剪坏，路障又少了，胎儿型基因重新打开。成人型基因一个字没改，错字还在。",
        "After treatment: the switch is cut, so there is little blocker again and the fetal gene comes back on. The adult gene is untouched: the wrong letter is still there.",
      ),
    },
  ];

  /** Rows revealed so far, counted from 0, and how far the newest has faded in. */
  let shown = 0;
  let fade = 1;
  let previous = "";
  let nextLabel = "";

  function go(i: number, jump = false) {
    shown = Math.max(0, i);
    fade = jump || still || shown === 0 ? 1 : 0;
    back.disabled = shown === 0;
    const nl = shown === 2 ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    if (nl !== nextLabel) next.textContent = nextLabel = nl;
    markRestart(next, shown === 2);
    const text = `${stepText(shown + 1, 3)} · ${panels[shown].say}`;
    if (text !== previous) out.textContent = previous = text;
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const rowH = h / 3, left = w * 0.165, mid = w * 0.49, right = w * 0.815;
    const size = Math.min(1.18, w / 318, rowH / 108);
    const text = { align: "center", size: 12, halo: false } as const;
    c.fillStyle = C.paper; c.fillRect(0, 0, w, h);
    for (const [i, p] of panels.entries()) {
      const top = i * rowH;
      if (i) {
        c.fillStyle = C.line;
        c.fillRect(13, top, w - 26, 1);
      }
      if (i > shown) {
        // Rows still to come show only when they happen.
        label(c, p.when, 13, top + 19, { weight: 600, size: 14, color: C.muted, halo: false });
        continue;
      }
      c.globalAlpha = i === shown ? easeInOut(fade) : 1;
      const y = top + rowH * 0.45, y2 = top + rowH * 0.86;
      const cut = p.switch === "cut", blocked = p.switch === "active";
      label(c, p.when, 13, top + 19, { weight: 600, size: 14, halo: false });
      label(c, p.kind, w - 13, top + 19, { align: "right", color: C.inkSoft, size: 13, halo: false });

      // The edited switch and the gene it indirectly affects are separate DNA sites.
      const half = Math.min(w * 0.12, 55);
      helix(c, left - half, y, 2 * half, 5.6, C.inkSoft);
      // The switch is intact until it is cut, before birth too.
      c.fillStyle = cut ? C.dead : intact;
      c.beginPath(); c.roundRect(left - 17, y - 8, 34, 16, 4); c.fill();
      c.lineWidth = cut ? 1 : 2; c.strokeStyle = cut ? rule : C.ink; c.stroke();
      c.strokeStyle = cut ? C.paper : C.water;
      c.lineWidth = 1.5;
      c.beginPath();
      for (let j = -2; j <= 2; j++) {
        c.moveTo(left + j * 5, y - 4); c.lineTo(left + j * 5, y + 4);
      }
      c.stroke();
      if (cut) {
        c.beginPath(); c.moveTo(left + 6, y - 14); c.lineTo(left - 6, y + 14);
        c.strokeStyle = C.paper; c.lineWidth = 7; c.stroke();
        c.strokeStyle = C.ink; c.lineWidth = 3; c.stroke();
      }
      // Plenty of blocker after birth; little before birth (fetal cells hold
      // back making it) or once the switch is cut.
      if (blocked) arrow(c, left + half + 4, y, mid - size * 29, y);
      else {
        c.save();
        c.setLineDash([3, 4]);
        arrow(c, left + half + 4, y, mid - size * 29, y, C.muted);
        c.restore();
      }
      if (blocked) {
        for (const [dx, dy] of [[-19, -9], [18, -12], [-6, 4], [13, 5]]) {
          c.drawImage(blocker, mid + (dx - 13) * size, y + (dy - 11) * size, 26 * size, 22 * size);
        }
      } else c.drawImage(blocker, mid - 13 * size, y - 11 * size, 26 * size, 22 * size);

      gene(c, right, y, !blocked);
      if (blocked) c.drawImage(blocker, right - 31 * size, y - 25 * size, 42 * size, 34 * size);
      const baseline = y + 27;
      label(c, p.switchText, left, baseline, text);
      label(c, blocked ? tr("路障多", "More blocker") : tr("路障少", "Little blocker"), mid, baseline, text);
      label(c, blocked ? tr("胎儿型基因关", "Fetal gene off") : tr("胎儿型基因开", "Fetal gene on"), right, baseline, { ...text, weight: 600 });

      // The adult gene keeps its wrong letter in every row.
      gene(c, right, y2, p.adultOn);
      c.fillStyle = C.card;
      c.fillRect(right - 9, y2 - 5, 9, 10);
      c.strokeStyle = C.ink;
      c.lineWidth = 1.5;
      c.strokeRect(right - 9, y2 - 5, 9, 10);
      fitted(c, p.adultText, right - half - 6, y2, right - half - 19);
      c.globalAlpha = 1;
    }
  }

  /** A gene as an arrow, filled when it is on and grey when it is off or little used. */
  function gene(c: CanvasRenderingContext2D, x: number, y: number, lit: boolean) {
    helix(c, x - Math.min(s.w * 0.12, 55), y, 2 * Math.min(s.w * 0.12, 55), 5.6, C.inkSoft);
    c.fillStyle = lit ? on : C.dead;
    c.beginPath();
    c.moveTo(x - 25, y - 7); c.lineTo(x + 14, y - 7);
    c.lineTo(x + 14, y - 11); c.lineTo(x + 27, y);
    c.lineTo(x + 14, y + 11); c.lineTo(x + 14, y + 7);
    c.lineTo(x - 25, y + 7); c.closePath(); c.fill();
    c.lineJoin = "round"; c.lineWidth = 1; c.strokeStyle = rule; c.stroke();
  }

  animate(host, (dt) => {
    if (fade >= 1) return;
    fade = Math.min(1, fade + dt / 0.6);
    draw();
  });
  go(0);
}

/** Right-aligned text, shrunk (not below 11 px) until it fits the width. */
function fitted(c: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number): void {
  let size = 12;
  c.font = `${size}px ${FONT}`;
  while (size > 11 && c.measureText(text).width > maxW) c.font = `${--size}px ${FONT}`;
  label(c, text, x, y, { align: "right", size, halo: C.paper });
}
