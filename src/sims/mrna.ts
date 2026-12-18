// One cell over ten illustrative days. Positions are a function of time, so
// dragging backwards retraces the same messages and their protein products.
import { C, NARROW, animate, button, circle, easeInOut, label, mix, playButton, readout, row, slider, stage, stepDots, stepText } from "./lib";
import { fill, grain, hatch, line, plate } from "./illustration";
import { helix, membrane, vesicle, volume } from "./cell-illustration";
import { tr } from "../i18n";

const DAYS = 10;
const ENTRY = -0.75;
const MESSAGES = [
  { angle: -1.76, gone: 3.5 },
  { angle: -0.26, gone: 4.4 },
  { angle: 1.18, gone: 3.9 },
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.61, 445, () => draw(), 1.03);
  const cytoplasm = volume(s.ctx, C.card, mix(C.membrane, C.water, 0.69));
  const nucleus = volume(s.ctx, C.water, mix(C.machine, C.water, 0.36));
  const particle = volume(s.ctx, C.card, mix(C.membrane, C.water, 0.55));
  const ctl = row(host);
  let day = 0;
  const play = playButton(ctl, false, (running) => {
    if (running && day === DAYS) day = 0;
  });
  button(ctl, tr("↺ 从头看", "↺ Start over"), () => {
    play.set(false);
    scrub.set(0);
  });
  const scrub = slider(ctl, {
    label: tr("天数", "Day"), min: 0, max: DAYS, value: day, step: 0.1,
    fmt: (v) => v.toFixed(1),
    onInput: (v) => { day = v; draw(); },
  });
  scrub.input.addEventListener("input", () => play.set(false));
  const out = readout(host);
  const captions = [
    tr("脂肪小泡带着 mRNA 靠近细胞。", "A lipid bubble carries mRNA to the cell."),
    tr("细胞把小泡吞进一个膜做的小袋里。", "The cell takes the bubble into a pouch of membrane."),
    tr("少数 mRNA 逃出小袋，剩下的在里面被拆掉。", "A few messages escape. The rest break down inside the pouch."),
    tr("核糖体照着 mRNA 造刺突蛋白，mRNA 也在被拆掉。", "Ribosomes read the messages and make spike proteins as the mRNA breaks down."),
    tr("mRNA 已经拆完，从没进过细胞核。免疫系统能认出表面的刺突蛋白。", "The messages are gone. They never entered the nucleus. Immune cells can recognise the spikes on the surface."),
  ];
  let previous = -1;
  function draw() {
    const { ctx: c, w, h } = s;
    const narrow = w < NARROW;
    const r = Math.min(w * 0.33, (h - 83) * 0.45);
    const cx = w * 0.43;
    const cy = h * 0.5;
    const phase = day < 0.5 ? 0 : day < 1 ? 1 : day < 1.5 ? 2 : day < 4.4 ? 3 : 4;
    if (phase !== previous) {
      previous = phase;
      out.textContent = `${stepText(phase + 1, captions.length)} · ${captions[phase]}`;
    }
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = "round";
    // Name the same shapes the reader is following inside the cell.
    const left = narrow ? 15 : w * 0.19;
    wave(c, left, 22, 20);
    label(c, "mRNA", left + 27, 22);
    ribosome(c, w * 0.36, 22);
    label(c, tr("核糖体", "Ribosome"), w * 0.36 + 15, 22);
    spike(c, w * 0.69, 29, -Math.PI / 2, 1);
    label(c, tr("刺突蛋白", "Spike"), w * 0.69 + 14, 22);

    // The membrane cups the incoming bubble, then pinches off behind it.
    const pocket = easeInOut((day - 0.42) / 0.4) * (1 - easeInOut((day - 0.84) / 0.25));
    c.save();
    c.translate(cx, cy);
    c.scale(r, r);
    const radiusAt = (a: number) => 1 + 0.019 * Math.sin(5 * a + day) + 0.009 * Math.sin(11 * a - day)
      - 0.27 * pocket * Math.exp(-((a - ENTRY) ** 2) * 15);
    c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = Math.PI * (i / 60 - 1);
      const radius = radiusAt(a);
      c.lineTo(radius * Math.cos(a), radius * Math.sin(a) * 0.88);
    }
    c.closePath();
    c.fillStyle = cytoplasm;
    c.fill();
    membrane(c, r);
    c.clip();
    // Quiet texture at the periphery leaves a clear lane for each message.
    c.fillStyle = C.membrane;
    c.globalAlpha = 0.13;
    c.beginPath();
    for (let i = 0; i < 115; i++) {
      const a = i * 2.4;
      const d = 0.4 + i * 0.005;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d * 0.88;
      const size = 0.004 + i % 4 * 0.003;
      c.moveTo(x + size, y);
      c.arc(x, y, size, 0, Math.PI * 2);
    }
    c.fill();
    c.lineWidth = 0.01;
    c.strokeStyle = C.membrane;
    c.globalAlpha = 0.35;
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      c.ellipse(-0.21, 0, 0.43 + 0.035 * k, 0.41 + 0.032 * k, 0, 2.72 + 0.11 * k, 4.72 - 0.25 * k);
      c.stroke();
    }
    c.restore();
    const nx = cx - 0.21 * r;
    const nr = r * 0.37;
    vesicle(c, nx, cy, nr, nucleus);
    c.strokeStyle = C.machine;
    c.lineWidth = 1.5;
    c.setLineDash([3, 5]);
    circle(c, nx, cy, nr - 3);
    c.stroke();
    c.setLineDash([]);
    helix(c, nx - nr * 0.73, cy - 7, nr * 1.46, Math.max(4, nr * 0.15), C.inkSoft);
    label(c, "DNA", nx, cy + 13, { weight: 600, align: "center", halo: false });
    label(c, tr("细胞核", "Nucleus"), nx, cy + nr + 14, { align: "center", halo: false });

    const swallowed = easeInOut((day - 0.5) / 0.55);
    if (day < 1.6) {
      const d = 1.17 - swallowed * 0.5;
      const x = cx + r * (Math.cos(ENTRY) * d + 0.46 * (1 - easeInOut(day / 0.5)));
      const y = cy + r * Math.sin(ENTRY) * 0.88 * d;
      c.globalAlpha = 1 - easeInOut((day - 1) / 0.6);
      if (day > 0.75) {
        c.lineWidth = 3;
        c.strokeStyle = C.membrane;
        circle(c, x, y, 0.23 * r);
        c.stroke();
      }
      vesicle(c, x, y, 0.175 * r, particle);
      for (let j = -1; j <= 1; j++) wave(c, x - r * 0.102, y + j * r * 0.067, r * 0.204);
      c.globalAlpha = 1;
    }
    if (day >= 1) {
      const escape = easeInOut((day - 1) / 0.55);
      for (const m of MESSAGES) {
        const a = ENTRY + (m.angle - ENTRY) * escape;
        const x = cx + r * Math.cos(a) * 0.68;
        const y = cy + r * Math.sin(a) * 0.62;
        const length = r * 0.4 * (1 - easeInOut((day - m.gone + 1.2) / 1.2));
        if (length > 0.1) {
          wave(c, x - length / 2, y, length);
          if (day > 1.5) {
            c.globalAlpha = Math.min(1, length / 10);
            ribosome(c, x - length / 2 + ((day - 1.5) * 2 % 1) * length, y);
            c.globalAlpha = 1;
          }
        }
        for (let j = 0; j < 5; j++) {
          const made = 1.78 + 0.47 * j;
          if (made > m.gone || made > day) break;
          const t = easeInOut((day - made) / 0.69);
          const angle = m.angle + (j - 2) * 0.245;
          const rim = r * radiusAt(angle);
          const tx = cx + rim * Math.cos(angle);
          const ty = cy + rim * 0.88 * Math.sin(angle);
          spike(c, x + (tx - x) * t, y + (ty - y) * t, angle, 0.5 + t * 0.5);
        }
      }
    }
    if (day >= 4) {
      const t = easeInOut((day - 4) / 2);
      const x = cx + (1.45 - t * 0.2) * r;
      const y = cy + (0.72 - t * 0.41) * r;
      const size = r * 0.206;
      c.globalAlpha = t;
      vesicle(c, x, y, size, cytoplasm);
      // A lobed nucleus distinguishes the second cell from a cargo bubble.
      c.fillStyle = C.machine;
      for (let k = -1; k < 2; k++) {
        circle(c, x + size * (0.23 - k * k * 0.33), y + size * 0.35 * k, size * 0.32);
        c.fill();
      }
      label(c, tr("免疫细胞", "Immune cell"), Math.min(x, w - 50), y + size + 19, { align: "center", weight: 600 });
      c.globalAlpha = 1;
    }
    stepDots(c, phase + 1, captions.length, w / 2, h - 20);
  }
  let elapsed = 0;
  animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    elapsed += dt;
    if (elapsed < 1 / 30) return;
    const before = day.toFixed(1);
    day = Math.min(DAYS, day + elapsed / 1.6);
    elapsed = 0;
    if (day.toFixed(1) !== before) scrub.set(day);
    else draw();
    if (day === DAYS) play.set(false);
  });
  draw();
}

function wave(c: CanvasRenderingContext2D, x: number, y: number, length: number) {
  c.strokeStyle = C.ink;
  c.lineWidth = 1.8;
  c.beginPath();
  for (let i = 0; i <= length; i++) c.lineTo(x + i, y + Math.sin(i / 2.2) * 2);
  c.stroke();
}

// Lobes straddle the message, leaving the strand visible in the cleft.
const ribosomePrint = plate(24, 26, c => {
  c.translate(12, 13);
  const lobes = new Path2D("M-10-2Q-12-8-7-8Q-3-14 2-10Q8-11 8-6Q12-5 9-2Z M-8 2Q-11 6-6 8Q-4 11 2 9Q8 10 8 5L7 2Z");
  fill(c, lobes, mix(C.machine, C.paper, 0.19));
  grain(c, lobes, 0.42);
  hatch(c, lobes, new Path2D("M-7-10Q-7-4 2-2 M-9-8Q-7-1-1 0 M-8 4Q-3 11 6 7 M-9 6Q-3 13 5 9"));
  line(c, lobes, C.inkSoft, 1.1);
  line(c, "M-8-5Q-5-9-2-6L0-4 M2-8Q5-9 6-6 M-5 5Q0 8 4 5", C.water, 1.05);
});

function ribosome(c: CanvasRenderingContext2D, x: number, y: number) {
  c.drawImage(ribosomePrint, x - 12, y - 13, 24, 26);
}

const spikeHead = new Path2D("M-1.3 0L-1.8-10C-8-8-9-17-3-16Q0-21 3-16C9-17 8-8 1.8-10L1.3 0Z");
const spikeEdge = mix(C.ok, C.ink, 0.49);
const spikeFolds = new Path2D("M-3-15L-1.4-12M3-15L1.4-12");

function spike(c: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle + Math.PI / 2);
  c.scale(size, size);
  fill(c, spikeHead, C.ok);
  line(c, spikeHead, spikeEdge, 1);
  line(c, spikeFolds, C.water, 0.85);
  c.restore();
}
