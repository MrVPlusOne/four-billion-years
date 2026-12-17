// Trace one carbon, but weigh all the atoms originating in the fat.
import { tr } from "../i18n";
import { animate, arrow, C, easeInOut, label, legend, mix, playButton, readout, reducedMotion, row, segmented } from "./lib";
import { sphere } from "./protein-surface";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 302, tr("脂肪里的一个碳原子随二氧化碳呼出。下方比较两种称法。", "One carbon leaves fat in carbon dioxide. Compare the mass with and without inhaled oxygen."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const still = reducedMotion();
  let all = false, time = still ? 1 : 0;
  const controls = row(f.host);
  const play = playButton(controls, true, on => { if (on && time === 1) time = 0; });
  segmented(controls, "", [
    { label: tr("只称脂肪", "Fat alone"), value: false },
    { label: tr("加上吸入的氧", "Include oxygen"), value: true },
  ], false, value => { all = value; tell(); f.redraw(); });
  const out = readout(f.host);

  function tell() {
    out.textContent = all
      ? tr("10 公斤脂肪加上约 29 公斤氧气，变成约 28 公斤二氧化碳和 11 公斤水。", "10 kg of fat plus about 29 kg of oxygen yields roughly 28 kg of CO₂ and 11 kg of water.")
      : tr("原来的 10 公斤里，约 8.4 公斤进了二氧化碳，1.6 公斤进了水。", "Of the original 10 kg, about 8.4 kg ends up in carbon dioxide and 1.6 kg in water.");
  }
  // A cutaway of a fat droplet and a branching bronchial tree give the
  // atom a recognisable origin and destination. Neither is drawn to scale.
  const droplet = ctx.createRadialGradient(46, 58, 4, 70, 89, 59);
  droplet.addColorStop(0, C.paper); droplet.addColorStop(0.62, mix(C.energy, C.paper, 0.75));
  droplet.addColorStop(0.91, mix(C.energy, C.paper, 0.38)); droplet.addColorStop(1, C.energy);
  const chains = [61, 83, 105].map((y, j) => Array.from({ length: 9 }, (_, i) =>
    [30 + 10 * i, y + (i % 2) * 6 + (j - 1) * (i > 4 ? (i - 4) * 2 : 0)]));
  const carbon = sphere(C.ink), trace = sphere(f.accent), oxygen = sphere(C.inkSoft);
  const route = new Path2D("M110 83 Q180 6 260 88");
  const lungs = new Path2D("M261 63C255 39 244 40 235 52C221 69 211 100 214 120C217 132 237 121 251 119Q260 118 260 101Z M275 63C280 44 290 39 300 53C316 74 323 106 321 122C319 133 299 121 288 120C274 118 282 106 276 100Z");
  const tissue = ctx.createLinearGradient(226, 43, 291, 131);
  tissue.addColorStop(0, mix(f.accent, C.paper, 0.85));
  tissue.addColorStop(1, mix(f.accent, C.paper, 0.54));
  const hatching = new Path2D();
  for (let i = 0; i < 50; i++) {
    const x = 187 + i * 3;
    hatching.moveTo(x, 133); hatching.quadraticCurveTo(x + 31, 99, x + 37, 39);
  }
  const airways = new Path2D("M268 36V63M268 62L244 81L232 109M268 62L293 82L306 108 M244 81L243 62M244 81L226 88M293 82L296 63M293 82L311 91");
  const twigs = new Path2D("M243 68L250 60M243 75L235 68M241 88L249 108M236 99L224 100M232 108L225 115M232 108L235 119M229 88L230 80M297 69L289 61M295 73L305 67M303 87L306 79M296 88L289 106M300 96L313 99M305 106L301 116M306 108L315 114");
  const key = [
    { color: f.accent, label: tr("来自脂肪", "From fat"), shape: "square" as const },
    { color: f.blue, label: tr("来自吸入的氧", "From inhaled O₂"), shape: "square" as const },
  ];
  tell();
  f.drawWith(() => {
    f.text(tr("储存的脂肪", "Stored fat"), 72, 17, 14);
    f.text(tr("呼出的气体", "In your breath"), 269, 17, 14);
    ctx.beginPath(); ctx.arc(70, 89, 57, 0, Math.PI * 2); ctx.fillStyle = droplet; ctx.fill();
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath(); ctx.arc(70, 89, 51, 3.65, 4.78); ctx.strokeStyle = C.card; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = C.energy; ctx.lineWidth = 0.65;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(70, 89, 43 + 2.4 * i, 0.45 - i * 0.1, 2.0 + i * 0.14); ctx.stroke();
    }
    f.line([[30, 61], [30, 105]], f.ink, 4);
    for (const chain of chains) {
      f.line(chain, C.machine, 2.5);
      for (const [x, y] of chain) {
        if (x === 110 && y === 83) continue;
        ctx.drawImage(carbon, x - 4.5, y - 4.5, 9, 9);
      }
    }
    const t = easeInOut((time - 0.1) / 0.82);
    const breath = Math.sin(t * Math.PI);
    ctx.save(); ctx.translate(268, 53); ctx.scale(1 + breath * 0.07, 1 + breath * 0.08); ctx.translate(-268, -53);
    ctx.fillStyle = tissue; ctx.fill(lungs); ctx.strokeStyle = mix(f.accent, C.paper, 0.28); ctx.lineWidth = 1.3; ctx.stroke(lungs);
    ctx.save(); ctx.clip(lungs); ctx.strokeStyle = f.accent; ctx.globalAlpha = 0.5;
    ctx.lineWidth = 0.5; ctx.stroke(hatching); ctx.restore();
    ctx.strokeStyle = C.card; ctx.lineWidth = 5; ctx.stroke(airways);
    ctx.strokeStyle = C.machine; ctx.lineWidth = 2; ctx.stroke(airways);
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 0.95; ctx.stroke(twigs); ctx.restore();
    ctx.strokeStyle = f.accent; ctx.lineWidth = 1.8;
    ctx.setLineDash([3, 5]); ctx.stroke(route); ctx.setLineDash([]);
    arrow(ctx, 180, 45, 197, 47, f.accent);
    // Only carbon is traced. The oxygen atoms can exchange through body water.
    const x = 110 + 140 * t + 10 * t * t, y = 83 - 154 * t + 159 * t * t;
    // CO₂ is released by metabolism in the tissues, before exhalation.
    // The bar colours below account for mass, not the history of the O atoms.
    const join = easeInOut((t - 0.16) / 0.26);
    ctx.globalAlpha = join;
    f.line([[x - 22, y], [x + 22, y]], C.card, 6);
    for (const d of [-1, 1]) {
      const ox = x + d * (22 + (1 - join) * 8);
      ctx.drawImage(oxygen, ox - 10.5, y - 10.5, 21, 21);
      label(ctx, "O", ox, y, { size: 13, align: "center", weight: 600, color: C.card, halo: false });
    }
    ctx.globalAlpha = 1;
    f.dot(x, y, 13, C.card); ctx.drawImage(trace, x - 11.5, y - 11.5, 23, 23);
    label(ctx, "C", x, y, { size: 14, align: "center", color: C.card, weight: 600, halo: false });
    f.text(tr("追踪一个碳原子", "One carbon atom"), 75, 161, 13);
    f.text("CO₂", 267, 161, 15);
    f.line([[12, 179], [328, 179]], f.pale, 1.5);
    legend(ctx, key, 13, 199, 314, 13);
    for (let i = 0; i < 2; i++) {
      const y = 240 + i * 39;
      const fromFat = i ? 1.6 : 8.4;
      const value = all ? (i ? 11 : 28) : fromFat;
      f.text(i ? tr("水", "Water") : tr("二氧化碳", "Carbon dioxide"), 13, y - 14, 13, "left");
      f.box(13, y, 224, 10, f.pale, 2);
      if (all) f.box(13, y, value * 8, 10, f.blue, 2);
      f.box(13, y, fromFat * 8, 10, f.accent, 2);
      label(ctx, `≈ ${value} kg`, 327, y + 4, { align: "right", weight: 600, size: 15 });
    }
  });
  animate(f.host, dt => {
    if (!play.isPlaying()) return;
    time = Math.min(1, time + dt / 3.8);
    if (time === 1) play.set(false);
    f.redraw();
  });
}
