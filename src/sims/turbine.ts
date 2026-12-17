// ATP synthase. Derive every view from one position, measured in proton
// steps. Eight steps turn the rotor once and drive three catalytic sites.
import { C, animate, arrow, button, circle, easeInOut, label, mix, playButton, readout, reducedMotion, row, slider, stage } from "./lib";
import { tr } from "../i18n";

const SITES = 8;
const TAU = 2 * Math.PI;
const DARK = mix(C.machine, C.ink, 0.38);
const LIGHT = mix(C.machine, C.card, 0.5);
const TAIL = mix(C.energy, C.card, 0.27);

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.76, 510, draw, 1.28);
  const ctl = row(host);
  let gradient = 0.7;
  let position = 0;
  let target = 0;
  let last = "";
  const play = playButton(ctl, true, () => { target = 0; });
  const one = button(ctl, tr("放入一个质子", "One proton"), () => {
    play.set(false);
    target = Math.floor(position) + 1;
    if (reducedMotion()) {
      position = target;
      draw();
    }
  });
  button(ctl, "↺", () => {
    position = target = 0;
    draw();
  }).setAttribute("aria-label", tr("重来", "Restart"));
  slider(ctl, {
    label: tr("质子落差", "Proton gap"), min: 0, max: 1, step: 0.05, value: gradient,
    fmt: (v) => v === 0 ? tr("没有", "none") : v < 0.4 ? tr("小", "small") : v < 0.75 ? tr("中", "medium") : tr("大", "large"),
    onInput: (v) => {
      gradient = v;
      one.disabled = !v;
      if (!v) target = 0;
      draw();
    },
  });
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    const n = Math.floor(position);
    const phase = position - n;
    const turn = n + easeInOut((phase - 0.43) / 0.57);
    const angle = (turn * TAU) / SITES;
    const atp = Math.floor((turn * 3) / SITES + 1e-9);
    const made = (turn * 3) / SITES - atp;
    const cx = w * 0.37;
    const mid = h * 0.355;
    const rx = Math.min(77, w * 0.15);
    const top = mid - 18;
    const bottom = mid + 18;
    const headY = h * 0.655;
    const inlet = cx + rx + 17;
    const r = Math.min(52, w * 0.119);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);

    // Equal-sized bands make the zero-gradient state directly comparable.
    const dots = (count: number, y: number) => {
      ctx.fillStyle = C.proton;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const x = 16 + (w - 32) * ((0.618034 * i + 0.18) % 1) + 2.5 * Math.sin(position * 2.1 + i);
        const py = y + ((i * 7) % 5) * 8 + 2.5 * Math.cos(position * 2.7 + i * 4);
        ctx.moveTo(x + 3.4, py);
        ctx.arc(x, py, 3.4, 0, TAU);
      }
      ctx.fill();
    };
    dots(8 + Math.round(64 * gradient), 40);
    dots(8, h - 73);
    label(ctx, gradient ? tr("上方质子多", "More protons above") : tr("两侧一样多", "Equal on both sides"), 13, 18, { weight: 600, halo: false });
    label(ctx, gradient ? tr("下方质子少", "Fewer protons below") : tr("没有落差，转子停下", "No difference · rotor stopped"), 13, h - 17, { weight: 600, halo: false });
    label(ctx, tr(`已合成 ${atp} 个 ATP`, `${atp} ATP made`), w - 13, h - 17, { weight: 600, align: "right", halo: false });

    // Lipid tails face each other. The fixed housing bridges the two halves.
    for (let x = 15; x <= w - 14; x += 10) {
      if (x > cx - rx - 15 && x < inlet + 16) continue;
      ctx.strokeStyle = TAIL;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (const side of [-1, 1]) {
        for (const dx of [-1.6, 1.6]) {
          ctx.moveTo(x + dx, mid + side * 14);
          ctx.lineTo(x + dx + 1, mid + side * 2);
        }
      }
      ctx.stroke();
      ctx.fillStyle = C.membrane;
      circle(ctx, x, top + 3, 3.8);
      ctx.fill();
      circle(ctx, x, bottom - 3, 3.8);
      ctx.fill();
    }
    label(ctx, tr("膜", "Membrane"), w - 12, top - 15, { align: "right", halo: C.water });
    ctx.strokeStyle = LIGHT;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(inlet + 4, mid);
    ctx.bezierCurveTo(inlet + 5, headY - 39, inlet + 3, headY - 24, cx + r * 0.6, headY - 22);
    ctx.stroke();
    ctx.fillStyle = LIGHT;
    ctx.beginPath();
    ctx.roundRect(inlet - 12, top - 11, 29, 58, 10);
    ctx.fill();
    if (gradient) {
      arrow(ctx, inlet + 3, top - 26, inlet + 3, top - 2, C.proton);
      arrow(ctx, inlet + 3, bottom + 1, inlet + 3, bottom + 25, C.proton);
    }
    // Draw the eight binding sites around the shaft, back first. Site zero
    // carries a white index stripe to make one full turn easy to follow.
    for (const front of [false, true]) {
      if (front) {
        ctx.fillStyle = DARK;
        ctx.fillRect(cx - 6, mid, 12, headY - mid);
        ctx.fillStyle = LIGHT;
        ctx.fillRect(cx + 3.5 * Math.sin(angle) - 1.5, mid, 3, headY - mid);
      }
      for (let i = 0; i < SITES; i++) {
        const a = angle + (i * TAU) / SITES;
        const depth = Math.sin(a);
        if ((depth >= 0) !== front) continue;
        const x = cx + Math.cos(a) * rx;
        const y = mid + depth * 15;
        const rw = rx * 0.21;
        ctx.fillStyle = i === 0 ? DARK : front ? C.machine : LIGHT;
        ctx.strokeStyle = C.water;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x - rw, y - 22, rw * 2, 44, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = C.card;
        if (i === 0) ctx.fillRect(x - rw + 3, y + 10, 2 * rw - 6, 2);
        const age = (n + i) % SITES;
        const loaded = age === 0 ? phase >= 0.43 : age <= n;
        circle(ctx, x, y - 7, 5.3);
        ctx.fill();
        if (loaded) {
          ctx.fillStyle = C.proton;
          circle(ctx, x, y - 7, 4);
          ctx.fill();
        }
      }
    }
    if (gradient && phase < 0.43) {
      const t = easeInOut(phase / 0.43);
      ctx.fillStyle = C.proton;
      circle(ctx, inlet + 3 - t * 20, mid - 7 - (mid - 72) * (1 - t), 4.3);
      ctx.fill();
    }
    if (gradient && n >= SITES && phase < 0.72) {
      const t = easeInOut(phase / 0.72);
      ctx.fillStyle = C.proton;
      circle(ctx, inlet - 14 + t * 36, mid - 7 + t * 66, 4.3);
      ctx.fill();
    }
    label(ctx, tr("转子", "Rotor"), cx - rx, top - 34, { align: "center", weight: 600, halo: C.water });
    label(ctx, tr("转轴", "Shaft"), cx - 14, (bottom + headY) / 2 + 2, { align: "right", halo: C.water });

    // Three fixed sites in side view and in the matching end-on view.
    const flash = atp > 0 && made < 0.31 ? atp % 3 : -1;
    const bx = w * 0.795;
    const by = headY;
    circle(ctx, bx, by, r + 6);
    ctx.fillStyle = C.card;
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - Math.PI / 2;
      const active = i % 2 === 0;
      ctx.fillStyle = active ? (flash === i / 2 ? C.energy : C.machine) : C.line;
      circle(ctx, bx + Math.cos(a) * r * 0.61, by + Math.sin(a) * r * 0.61, 0.33 * r);
      ctx.fill();
      if (!active) continue;
      ctx.strokeStyle = C.water;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r * 0.72, headY, r * 0.4, r * 0.68, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    arrow(ctx, bx, by, bx + Math.sin(angle) * r * 0.56, by - Math.cos(angle) * r * 0.56, DARK, 2.5);
    label(ctx, tr("从下方看", "From below"), bx, by - r - 19, { align: "center", halo: C.water });
    label(ctx, tr("固定的头部", "Fixed head"), cx, headY + 0.7 * r + 16, { align: "center", halo: C.water });
    if (atp > 0 && made < 0.85 && gradient) {
      const t = easeInOut(made / 0.85);
      const x = cx - (0.7 + t) * r;
      const y = headY + t * r * 0.84;
      ctx.fillStyle = C.energy;
      circle(ctx, x, y, 7);
      ctx.fill();
      label(ctx, "ATP", x, y - 17, { weight: 700, align: "center", halo: C.water });
    }
    const summary = gradient
      ? tr(`转子走过 <b>${n % SITES}/8</b> 圈 · 已转满 <b>${Math.floor(n / SITES)}</b> 圈 · 共合成 <b>${atp}</b> 个 ATP。`,
        `<b>${n}</b> proton steps · <b>${Math.floor(n / SITES)}</b> full turns + <b>${n % SITES}/8</b> · <b>${atp}</b> ATP made`)
      : tr("两边质子一样多，转子停下来，也就不再合成 ATP。", "With equal numbers of protons on both sides, the rotor stops making ATP.");
    if (summary !== last) out.innerHTML = last = summary;
  }

  animate(host, (dt) => {
    if (!gradient) return;
    if (play.isPlaying()) position += dt * gradient * 2.8;
    else if (position < target) position = Math.min(target, position + dt / 0.68);
    else return;
    draw();
  });
  draw();
}
