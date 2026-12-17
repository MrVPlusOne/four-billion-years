// One cell over ten illustrative days. Positions are a function of time, so
// dragging backwards retraces the same messages and their protein products.
import { C, NARROW, animate, button, circle, easeInOut, label, playButton, readout, row, slider, stage } from "./lib";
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
      out.textContent = captions[phase];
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
    c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = Math.PI * (i / 60 - 1);
      const radius = r * (1 - 0.27 * pocket * Math.exp(-((a - ENTRY) ** 2) * 15));
      c.lineTo(cx + radius * Math.cos(a), cy + radius * Math.sin(a) * 0.88);
    }
    c.closePath();
    c.fillStyle = C.water;
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = C.membrane;
    c.stroke();
    const nx = cx - 0.21 * r;
    const nr = r * 0.37;
    circle(c, nx, cy, nr);
    c.fillStyle = C.card;
    c.fill();
    c.strokeStyle = C.machine;
    c.lineWidth = 2;
    c.stroke();
    for (let i = -1; i <= 1; i++) wave(c, nx - nr * 0.55, cy - 10 + i * 7, nr * 1.1);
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
      circle(c, x, y, 0.175 * r);
      c.fillStyle = C.card;
      c.fill();
      c.strokeStyle = C.machine;
      c.lineWidth = 2;
      c.stroke();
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
          const tx = cx + r * Math.cos(angle);
          const ty = cy + r * 0.88 * Math.sin(angle);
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
      circle(c, x, y, size);
      c.fillStyle = C.water;
      c.fill();
      c.strokeStyle = C.membrane;
      c.lineWidth = 3;
      c.stroke();
      circle(c, x + size * 0.12, y, size * 0.56);
      c.fillStyle = C.machine;
      c.fill();
      label(c, tr("免疫细胞", "Immune cell"), Math.min(x, w - 50), y + size + 19, { align: "center", weight: 600 });
      c.globalAlpha = 1;
    }
    const track = w - 36;
    c.fillStyle = C.line;
    c.fillRect(18, h - 28, track, 2);
    c.fillStyle = C.inkSoft;
    c.fillRect(18, h - 28, track * day / DAYS, 2);
    circle(c, 18 + track * day / DAYS, h - 27, 4);
    c.fill();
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

function ribosome(c: CanvasRenderingContext2D, x: number, y: number) {
  c.fillStyle = C.machine;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(x, y + side * 5, 8 + side, 4 + side * 0.5, 0, 0, Math.PI * 2);
    c.fill();
  }
}

function spike(c: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle + Math.PI / 2);
  c.scale(size, size);
  c.fillStyle = C.ok;
  c.fillRect(-1.5, -13, 3, 13);
  for (const d of [-1, 0, 1]) {
    circle(c, d * 4, -13 - (d === 0 ? 2 : 0), 3.2);
    c.fill();
  }
  c.restore();
}
