// ATP synthase. Derive every view from one position, measured in proton
// steps. Eight steps turn the rotor once and drive three catalytic sites.
import { C, animate, arrow, button, circle, easeInOut, label, mix, playButton, readout, reducedMotion, row, slider, stage, stepText } from "./lib";
import { bead, protein, sprite, wash } from "./molecular-art";
import { tr } from "../i18n";

const SITES = 8;
const TAU = 2 * Math.PI;
const DARK = mix(C.machine, C.ink, 0.38);
const LIGHT = mix(C.machine, C.paper, 0.5);
// A repeated pair of phospholipids. A second, recessed row gives the
// bilayer thickness without competing with protons at the surface.
function lipidPair() {
  const head = bead(C.membrane);
  return sprite(96, (ctx) => {
    ctx.scale(3.8, 1);
    ctx.fillStyle = mix(C.paper, C.energy, 0.27);
    ctx.fillRect(-13, -37, 26, 74);
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = mix(C.energy, C.paper, 0.2);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (const dx of [-5, 5]) {
        ctx.moveTo(dx, dir * 33);
        ctx.lineTo(dx + 1, dir * 18);
        ctx.lineTo(dx - 2, dir * 12);
        ctx.lineTo(dx + 1, dir * 3);
      }
      ctx.stroke();
      head(ctx, 0, dir * 39, 21, 21);
    }
  });
}

function rotorSite(tone: number) {
  const tint = (v: number) => mix(C.machine, tone + v > 0 ? C.paper : C.ink, Math.abs(tone + v));
  return sprite(116, (ctx) => {
    const shade = ctx.createLinearGradient(-48, 0, 45, 0);
    shade.addColorStop(0, tint(-0.25));
    shade.addColorStop(0.36, tint(0.42));
    shade.addColorStop(1, tint(-0.35));
    ctx.fillStyle = shade;
    ctx.strokeStyle = C.water;
    ctx.lineWidth = 3;
    const body = new Path2D("M-43-30 Q-46-47-16-45 Q28-51 40-38 Q49-20 40-5 L44 31 Q46 48 19 45 Q-37 51-42 36 L-38 10 Z");
    ctx.fill(body);
    ctx.stroke(body);
    ctx.strokeStyle = wash(C.ink, 0.25);
    ctx.lineWidth = 3;
    ctx.stroke(new Path2D("M-39 5Q4 16 40 5 M-40 14Q4 25 42 14 M-41 23Q2 34 42 23"));
  });
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.76, 510, draw, 1.28);
  const proton = bead(C.proton);
  const energy = bead(C.energy);
  const lipid = lipidPair();
  const darkSite = rotorSite(-0.32);
  const frontSite = rotorSite(0);
  const backSite = rotorSite(0.38);
  const lobe = protein(C.machine);
  const activeLobe = protein(C.energy);
  const neighbour = protein(C.line);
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
    label: tr("质子落差", "H⁺ gradient"), min: 0, max: 1, step: 0.05, value: gradient,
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
      for (let i = 0; i < count; i++) {
        const x = 16 + (w - 32) * ((0.618034 * i + 0.18) % 1) + 2.5 * Math.sin(position * 2.1 + i);
        const py = y + ((i * 7) % 5) * 8 + 2.5 * Math.cos(position * 2.7 + i * 4);
        proton(ctx, x, py, 8);
      }
    };
    dots(8 + Math.round(64 * gradient), 40);
    dots(8, h - 73);
    label(ctx, gradient ? tr("上方质子多", "More protons above") : tr("两侧一样多", "Equal on both sides"), 13, 18, { weight: 600, halo: false });
    label(ctx, gradient ? tr("下方质子少", "Fewer protons below") : tr("没有落差，转子停下", "No difference · rotor stopped"), 13, h - 17, { weight: 600, halo: false });
    label(ctx, tr(`已合成 ${atp} 个 ATP`, `${atp} ATP made`), w - 13, h - 17, { weight: 600, align: "right", halo: false });

    // Lipid tails face each other. The fixed housing bridges the two halves.
    for (let x = 15; x <= w - 14; x += 10) {
      if (x > cx - rx - 15 && x < inlet + 16) continue;
      const wave = 1.6 * Math.sin(0.075 * x);
      ctx.globalAlpha = 0.43;
      lipid(ctx, x + 4, mid + wave - 3, 10, 38);
      ctx.globalAlpha = 1;
      lipid(ctx, x, mid + wave, 10, 38);
    }
    label(ctx, tr("膜", "Membrane"), w - 12, top - 15, { align: "right", halo: C.water });
    ctx.strokeStyle = LIGHT;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(inlet + 4, mid);
    ctx.bezierCurveTo(inlet + 5, headY - 39, inlet + 3, headY - 24, cx + r * 0.6, headY - 22);
    ctx.stroke();
    ctx.strokeStyle = wash(C.card, 0.69);
    ctx.lineWidth = 2;
    ctx.stroke();
    backSite(ctx, inlet + 3, mid, 36, 68);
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
        const site = i === 0 ? darkSite : front ? frontSite : backSite;
        site(ctx, x, y, 2.55 * rw, 49);
        ctx.fillStyle = C.card;
        if (i === 0) ctx.fillRect(x - rw + 3, y + 10, 2 * rw - 6, 2);
        const age = (n + i) % SITES;
        const loaded = age === 0 ? phase >= 0.43 : age <= n;
        circle(ctx, x, y - 7, 5.3);
        ctx.fill();
        if (loaded) proton(ctx, x, y - 7, 9);
      }
    }
    if (gradient && phase < 0.43) {
      const t = easeInOut(phase / 0.43);
      proton(ctx, inlet + 3 - t * 20, mid - 7 - (mid - 72) * (1 - t), 10);
    }
    if (gradient && n >= SITES && phase < 0.72) {
      const t = easeInOut(phase / 0.72);
      proton(ctx, inlet - 14 + t * 36, mid - 7 + t * 66, 10);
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
      const drawDomain = !active ? neighbour : flash === i / 2 ? activeLobe : lobe;
      drawDomain(ctx, bx + Math.cos(a) * r * 0.61, by + Math.sin(a) * r * 0.61, r * 0.74);
      if (active) drawDomain(ctx, cx + Math.cos(a) * r * 0.76, headY, r * 0.82, r * 1.45);
    }
    // The moving pointer in the end view is attached to the central shaft.
    circle(ctx, bx, by, r * 0.28);
    ctx.fillStyle = C.card;
    ctx.fill();
    arrow(ctx, bx, by, bx + Math.sin(angle) * r * 0.56, by - Math.cos(angle) * r * 0.56, C.ink, 2.5);
    label(ctx, tr("从下方看", "From below"), bx, by - r - 19, { align: "center", halo: C.water });
    label(ctx, tr("固定的头部", "Fixed head"), cx, headY + 0.7 * r + 16, { align: "center", halo: C.water });
    if (atp > 0 && made < 0.85 && gradient) {
      const t = easeInOut(made / 0.85);
      const direction = atp % 3 === 1 ? 1 : -1;
      const x = cx + direction * ((atp % 3 === 0 ? 0.2 : 0.7) + t) * r;
      const y = headY + t * r * 0.57;
      energy(ctx, x, y, 17);
      label(ctx, "ATP", x, y - 17, { weight: 700, align: "center", halo: C.water });
    }
    const cycle = Math.ceil(n / SITES);
    const summary = !gradient
      ? tr("两边质子一样多，转子停下来，也就不再合成 ATP。", "With equal numbers of protons on both sides, the rotor stops making ATP.")
      : n === 0
        ? tr("每进来一个质子，转子就转 <b>1/8</b> 圈。", "Each proton turns the rotor <b>⅛</b> of a turn.")
        : tr(`第 <b>${cycle}</b> 圈`, `Turn <b>${cycle}</b>`) + " · " + stepText((n - 1) % SITES + 1, SITES)
          + tr(` · 共合成 <b>${atp}</b> 个 ATP。`, ` · <b>${atp}</b> ATP made`);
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
