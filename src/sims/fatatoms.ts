// Trace one carbon, but weigh all the atoms originating in the fat.
import { tr } from "../i18n";
import { animate, guide, arrow, C, easeInOut, label, legend, mix, playButton, readout, reducedMotion, row, segmented } from "./lib";
import { bloom, disc, fill, grain, hatch, line, plate } from "./illustration";
import { barInk } from "./energy-art";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 302, tr("脂肪里的一个碳原子随二氧化碳呼出。下方比较两种称法。", "One carbon leaves fat in carbon dioxide. Compare the mass with and without inhaled oxygen."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const still = reducedMotion();
  let all = false, time = still ? 1 : 0;
  const controls = row(f.host);
  const play = playButton(controls, true, on => { if (on && time === 1) time = 0; });
  const weigh = segmented(controls, "", [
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
  const droplet = plate(120, 120, pen => {
    const outline = new Path2D("M3 60C3 30 27 3 60 3C93 3 117 28 117 59Q116 86 99 101C85 114 72 117 57 117Q28 116 13 92Q3 77 3 60Z");
    const ochre = mix(C.oil, C.ink, 0.35);
    fill(pen, outline, mix(C.paper, C.oil, 0.28));
    pen.save(); pen.clip(outline);
    bloom(pen, 38, 19, 56, 36, C.oil, 0.42, 27);
    bloom(pen, 79, 95, 72, 35, C.oil, 0.69, 38);
    bloom(pen, 58, 60, 62, 34, C.paper, 0.6, 12);
    grain(pen, outline, 0.58);
    const rim = new Path2D();
    for (let i = 0; i < 6; i++) {
      const r = 54 - i * 2.4, a = 0.19 + i * 0.18;
      rim.moveTo(60 + r * Math.cos(a), 60 + r * Math.sin(a));
      rim.arc(60, 60, r, a, 2.91 - i * 0.18);
    }
    line(pen, rim, ochre, 0.65);
    pen.restore();
    line(pen, outline, ochre, 1.35);
  });
  const fatBar = barInk(f.accent), oxygenBar = barInk(f.blue);
  const chains = [61, 83, 105].map((y, j) => Array.from({ length: 9 }, (_, i) =>
    [30 + 10 * i, y + (i % 2) * 6 + (j - 1) * (i > 4 ? (i - 4) * 2 : 0)]));
  const carbon = disc(C.ink), trace = disc(f.accent), oxygen = disc(C.inkSoft);
  const route = new Path2D("M110 83 Q180 6 260 88");
  // The two lobes on the viewer’s right leave room for the heart.
  const lungs = plate(124, 103, pen => {
    pen.translate(-206, -29);
    const outline = new Path2D("M261 62C259 40 247 36 235 51Q215 75 213 110C211 130 219 130 236 123Q256 120 258 113Q263 94 261 62Z M275 63C277 41 291 38 301 53C316 75 322 100 321 119C320 129 313 129 301 124L285 119Q279 117 282 108Q285 94 276 88Z");
    const edge = mix(f.accent, C.ink, 0.41);
    fill(pen, outline, mix(C.paper, f.accent, 0.22));
    pen.save(); pen.clip(outline);
    bloom(pen, 238, 97, 20, 56, f.accent, 0.53, 17);
    bloom(pen, 290, 80, 28, 49, f.accent, 0.49, 25);
    bloom(pen, 263, 112, 64, 18, C.paper, 0.47, 49);
    grain(pen, outline, 0.76);
    const cuts = new Path2D();
    for (let i = 0; i < 18; i++) {
      const x = 206 + i * 3.3;
      cuts.moveTo(x, 131); cuts.quadraticCurveTo(x + 7, 95, x + 27, 50);
      cuts.moveTo(536 - x, 131); cuts.quadraticCurveTo(529 - x, 95, 509 - x, 50);
    }
    hatch(pen, outline, cuts, f.accent);
    line(pen, "M215 91Q229 94 243 92M225 126Q241 95 259 81M310 126Q298 98 278 82", edge, 0.88);
    pen.restore();
    line(pen, outline, edge, 1.32);
    const airways = new Path2D("M268 36V63Q255 68 244 81L232 109 M268 63Q282 69 293 82L306 108M244 81L243 62M244 81L226 88M293 82L296 63M293 82L311 91");
    line(pen, airways, C.paper, 4.5);
    line(pen, airways, C.inkSoft, 1.9);
    line(pen, "M243 68L250 60M243 75L235 68M241 88L249 108M236 99L224 100M232 108L225 115M232 108L235 119M229 88L230 80M297 69L289 61M295 73L305 67M303 87L306 79M296 88L289 106M300 96L313 99M305 106L301 116M306 108L315 114", C.ink, 0.9);
    line(pen, "M265 36V61M271 36V61", C.inkSoft, 1);
    for (let y = 36; y < 62; y += 3.4) line(pen, `M265 ${y}q3 1 6 0`, C.machine, 0.92);
  });
  const key = [
    { color: f.accent, label: tr("来自脂肪", "From fat"), shape: "square" as const },
    { color: f.blue, label: tr("来自吸入的氧", "From inhaled O₂"), shape: "square" as const },
  ];
  tell();
  f.drawWith(() => {
    f.text(tr("储存的脂肪", "Stored fat"), 72, 17, 14);
    f.text(tr("呼出的气体", "In your breath"), 269, 17, 14);
    ctx.drawImage(droplet, 10, 29, 120, 120);
    ctx.lineCap = ctx.lineJoin = "round";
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
    ctx.drawImage(lungs, 206, 29, 124, 103);
    ctx.restore();
    ctx.strokeStyle = f.accent; ctx.lineWidth = 1.8;
    ctx.setLineDash([3, 5]); ctx.stroke(route); ctx.setLineDash([]);
    arrow(ctx, 180, 45, 197, 47, f.accent);
    // Only carbon is traced. The oxygen atoms can exchange through body water.
    const exhale = easeInOut((time - .86) / .14);
    const x = 110 + 140 * t + 10 * t * t + 8 * exhale;
    const y = 83 - 154 * t + 159 * t * t - 52 * exhale;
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
      ctx.fillStyle = f.pale; ctx.fillRect(13, y, 224, 10);
      if (all) oxygenBar(ctx, 13, y, value * 8);
      fatBar(ctx, 13, y, fromFat * 8);
      label(ctx, `≈ ${value} kg`, 327, y + 4, { align: "right", weight: 600, size: 15 });
    }
  });
  guide(el, (inclusive, tick, previous) => {
    if (previous < 0) { play.set(false); weigh.set(!!inclusive); }
    time = tick / 100;
    f.redraw();
  });
  animate(f.host, dt => {
    if (!play.isPlaying()) return;
    time = Math.min(1, time + dt / 3.8);
    if (time === 1) play.set(false);
    f.redraw();
  });
}
