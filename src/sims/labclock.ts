// All calendars share the same scale except for the single magnified round.
import { C, NARROW, label, readout, row, segmented, stage } from "./lib";
import { transition } from "./comparison-kit";
import { tr } from "../i18n";

const fmt = (n: number) => String(Number(n.toFixed(2)));

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 325, () => draw(), 1.08);
  const tween = transition(host);
  const relief = s.ctx.createLinearGradient(0, 0, 0, 23);
  relief.addColorStop(0, C.inkSoft);
  relief.addColorStop(0.18, C.card);
  relief.addColorStop(0.65, "transparent");
  relief.addColorStop(1, C.ink);
  let speed = 1;
  let rounds = 10;
  let think = 9;
  let count = 10;
  const choices = (values: number[], suffix = "") => values.map((n) => ({ label: n + suffix, value: n }));
  const ctl = row(host);
  segmented(ctl, tr("思考速度", "Thinking speed"), choices([1, 10, 100], "×"), speed, (v) => {
    speed = v;
    update();
  });
  segmented(ctl, tr("来回几轮", "Rounds"), choices([10, 5, 1]), rounds, (v) => {
    rounds = v;
    update();
  });
  const out = readout(host);

  function update() {
    const a = think;
    const b = count;
    const days = 9 / speed * rounds;
    out.textContent = tr(
      `动脑子 ${fmt(days)} 天，等细胞 ${rounds} 天。共省下 ${fmt(100 - days - rounds)} 天。`,
      `${fmt(days)} days thinking, ${rounds} ${rounds === 1 ? "day" : "days"} waiting for cells. You save ${fmt(100 - days - rounds)} days.`,
    );
    tween((p) => {
      think = a + (9 / speed - a) * p;
      count = b + (rounds - b) * p;
      draw();
    });
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const left = 15;
    const span = w - left * 2;
    const height = 23;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    const title = (y: number, text: string, days: number) => {
      label(c, text, left, y, { size: 13, weight: 600, halo: false });
      label(c, tr(`${fmt(days)} 天`, `${fmt(days)} days`), w - left, y, { size: 15, weight: 600, align: "right", halo: false });
    };
    const bar = (y: number, days: number, n: number, unit: number) => {
      const length = (days + 1) * unit;
      const width = length * n;
      c.fillStyle = C.line;
      c.fillRect(left, y, span, height);
      c.save();
      c.translate(left, y);
      c.beginPath();
      c.rect(0, 0, width, height);
      c.clip();
      for (let i = 0; i < n; i++) {
        const x = i * length;
        c.fillStyle = C.selfish;
        c.fillRect(x, 0, unit * days, height);
        c.fillStyle = C.membrane;
        c.fillRect(x + unit * days, 0, unit, height);
        if (i && length > 9) {
          c.fillStyle = C.card;
          c.fillRect(x - 0.5, 0, 1, height);
        }
      }
      // In the enlargement, engrave the waiting time so it also reads in greyscale.
      if (unit > 12) {
        c.beginPath();
        c.rect(unit * days, 0, unit, height);
        c.save();
        c.clip();
        c.strokeStyle = C.card;
        c.globalAlpha = 0.38;
        c.lineWidth = 1.2;
        c.beginPath();
        for (let x = unit * days - height; x < span; x += 7) {
          c.moveTo(x, height);
          c.lineTo(x + height, 0);
        }
        c.stroke();
        c.restore();
      }
      c.fillStyle = relief;
      c.globalAlpha = 0.32;
      c.fillRect(0, 0, width, height);
      c.restore();
    };
    const y = Math.max(117, Math.round(h * 0.44));
    title(21, tr("原来 · 十轮", "Original · 10 rounds"), 100);
    bar(37, 9, 10, span / 100);
    c.fillStyle = C.inkSoft;
    for (let i = 0; i <= 100; i++) {
      c.fillRect(left + span * i / 100 - 0.5, 60, 1, i % 5 ? 2.5 : 6);
    }
    for (let i = 0; i <= 4; i++) {
      const x = left + span * i / 4;
      label(c, String(i * 25), x, 74, { size: 11, color: C.inkSoft, align: i === 0 ? "left" : i === 4 ? "right" : "center" });
    }
    title(y - 17, tr(`现在 · ${rounds} 轮`, `Now · ${rounds} ${rounds === 1 ? "round" : "rounds"}`), rounds * (1 + 9 / speed));
    bar(y, think, count, span / 100);
    // A pointer keeps the end legible even for a project lasting only 1.09 days.
    const end = left + span * (think + 1) * count / 100;
    c.fillStyle = C.ink;
    c.beginPath();
    c.moveTo(end, y - 2);
    c.lineTo(end - 4, y - 8);
    c.lineTo(end + 4, y - 8);
    c.fill();
    if (w - left - end > 124) {
      const mid = (end + w - left) / 2;
      label(c, tr(`省下 ${fmt(100 - rounds * (1 + 9 / speed))} 天`, `${fmt(100 - rounds * (1 + 9 / speed))} days saved`),
        mid, y + height / 2, { align: "center", weight: 600, halo: false });
    }
    // Expand the first orange-and-blue pair into the inset below.
    const inset = h - 94;
    c.fillStyle = C.water;
    c.beginPath();
    c.moveTo(left, y + height + 3);
    c.lineTo(left + span * (think + 1) / 100, y + height + 3);
    c.lineTo(w - left, inset);
    c.lineTo(left, inset);
    c.closePath();
    c.fill();
    c.strokeStyle = C.machine;
    c.lineWidth = 1;
    c.stroke();
    c.fillRect(0, inset, w, h - inset);
    c.fillStyle = C.machine;
    c.fillRect(left, inset, span, 1);
    c.strokeStyle = C.inkSoft;
    c.lineWidth = 1.5;
    c.strokeRect(left - 1, y - 2, span * (think + 1) / 100 + 2, height + 4);
    title(inset + 17, tr("放大一轮", "One round, enlarged"), 1 + 9 / speed);
    bar(h - 60, think, 1, span / (1 + think));
    const size = w < NARROW ? 12 : 14;
    c.fillStyle = C.selfish;
    c.fillRect(left, h - 23, 10, 10);
    c.fillStyle = C.membrane;
    c.fillRect(w - left - 10, h - 23, 10, 10);
    label(c, tr(`想 ${fmt(9 / speed)} 天`, `Think · ${fmt(9 / speed)} days`), left + 15, h - 18, { size, weight: 600, halo: false });
    label(c, tr("等 1 天", "Wait · 1 day"), w - left - 15, h - 18, { size, weight: 600, align: "right", halo: false });
  }
  update();
}
