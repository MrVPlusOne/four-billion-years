// Only people who receive a call are shown, one mark per person.
import { FONT, NARROW, circle, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 358, () => draw(), 0.97);
  let per = 1000;
  segmented(row(host), tr("误报", "False alarms"), [
    { label: tr("千分之一", "1/1,000"), value: 1000 },
    { label: tr("万分之一", "1/10,000"), value: 10000 },
    { label: tr("十万分之一", "1/100,000"), value: 100000 },
  ], per, (v) => {
    per = v;
    draw();
  });
  const out = readout(host);
  function draw() {
    const { ctx: c, w, h } = s;
    const fp = Math.round(999900 / per);
    const total = 100 + fp;
    const orange = css("--accent");
    const blue = css("--blue");
    const cols = w < NARROW ? 40 : 55;
    const dx = Math.min((w - 20) / cols, (h - 70) / Math.ceil(1100 / cols));
    const x0 = (w - cols * dx) / 2;
    c.clearRect(0, 0, w, h);
    c.font = `600 ${w < NARROW ? 13 : 15}px ${FONT}`;
    c.textAlign = "left";
    c.fillStyle = blue;
    c.fillText(tr("●  真警报 100", "●  True 100"), 12, 23);
    c.textAlign = "right";
    c.fillStyle = orange;
    c.fillText(tr(`■  误报 ${fp}`, `■  False ${fp}`), w - 12, 23);
    for (let i = 0; i < 1100; i++) {
      const x = x0 + (i % cols + 0.5) * dx;
      const y = 39 + (Math.floor(i / cols) + 0.5) * dx;
      if (i >= total) {
        c.fillStyle = css("--line");
        c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
      } else if (i < 100) {
        c.fillStyle = blue;
        circle(c, x, y, dx * 0.39);
        c.fill();
      } else {
        c.fillStyle = orange;
        c.fillRect(x - dx * 0.32, y - dx * 0.32, dx * 0.64, dx * 0.64);
      }
    }
    c.textAlign = "center";
    c.fillStyle = css("--ink");
    c.fillText(tr(`${total} 人接到电话`, `${total.toLocaleString("en")} people get a call`), w / 2, h - 12);
    const pct = (10000 / total).toFixed(1);
    out.textContent = tr(`每个圆点或方块是一个人。收到警报的人里，${pct}% 真的有病。`, `One circle or square per person. ${pct}% of those who get a call are ill.`);
    s.canvas.setAttribute("aria-label", out.textContent);
  }
  draw();
}
