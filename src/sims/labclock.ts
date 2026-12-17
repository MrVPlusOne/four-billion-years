// Each round needs the previous answer. Only the time spent thinking scales.
import { FONT, NARROW, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.43, 300, () => draw(), 0.86);
  let speed = 1;
  let rounds = 10;
  const choices = (values: number[], suffix = "") => values.map((n) => ({ label: n + suffix, value: n }));
  segmented(row(host), tr("思考速度", "Thinking speed"), choices([1, 10, 100], "×"), speed, (v) => {
    speed = v;
    draw();
  });
  segmented(row(host), tr("来回几轮", "Rounds"), choices([10, 5, 1]), rounds, (v) => {
    rounds = v;
    draw();
  });
  const out = readout(host);
  function draw() {
    const { ctx: c, w, h } = s;
    const think = 9 / speed;
    const duration = rounds * (think + 1);
    const fmt = (n: number) => String(Number(n.toFixed(2)));
    const orange = css("--accent");
    const blue = css("--blue");
    const ink = css("--ink");
    const gap = w - 32;
    const narrow = w < NARROW;
    c.clearRect(0, 0, w, h);
    c.font = `600 ${narrow ? 13 : 15}px ${FONT}`;
    const labels = (y: number, left: string, right: string) => {
      c.fillStyle = ink;
      c.textAlign = "left";
      c.fillText(left, 16, y);
      c.textAlign = "right";
      c.fillText(right, w - 16, y);
    };
    const bar = (y: number, days: number, count: number, span: number) => {
      c.fillStyle = css("--paper");
      c.fillRect(16, y, gap, 26);
      const unit = gap / span;
      for (let i = 0; i < count; i++) {
        const x = 16 + (days + 1) * i * unit;
        c.fillStyle = orange;
        c.fillRect(x, y, days * unit, 26);
        c.fillStyle = blue;
        c.fillRect(x + days * unit, y, unit, 26);
        if (i > 0 && unit * (days + 1) > 8) {
          c.fillStyle = "#fff";
          c.fillRect(x - 0.7, y, 0.7, 26);
        }
      }
    };
    labels(25, tr("原来 · 十轮", "Original · 10 rounds"), tr("100 天", "100 days"));
    bar(36, 9, 10, 100);
    labels(h * 0.39, tr("现在", "New calendar"), tr(`${fmt(duration)} 天`, `${fmt(duration)} days`));
    bar(h * 0.39 + 11, think, rounds, 100);
    c.fillStyle = css("--water");
    c.fillRect(0, h - 95, w, 95);
    labels(h - 71, tr("放大一轮", "One round, enlarged"), tr(`${fmt(1 + think)} 天`, `${fmt(1 + think)} days`));
    bar(h - 60, think, 1, 1 + think);
    c.fillStyle = orange;
    c.textAlign = "left";
    c.fillText(tr(`想 ${fmt(think)} 天`, `Think · ${fmt(think)} days`), 16, h - 12);
    c.fillStyle = blue;
    c.textAlign = "right";
    c.fillText(tr("等 1 天", "Wait · 1 day"), w - 16, h - 12);
    out.textContent = tr(
      `动脑子 ${fmt(think * rounds)} 天，等细胞 ${rounds} 天。共省下 ${fmt(100 - duration)} 天。`,
      `${fmt(think * rounds)} ${think * rounds === 1 ? "day" : "days"} thinking, ${rounds} ${rounds === 1 ? "day" : "days"} waiting for cells. You save ${fmt(100 - duration)} days.`,
    );
    s.canvas.setAttribute("aria-label", out.textContent);
  }
  draw();
}
