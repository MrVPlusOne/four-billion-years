// An invented four-channel palette. Borrowing blue merges two distinct pairs.
import { FONT, NARROW, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.39, 310, () => draw(), 0.79);
  let mode = 0;
  segmented(row(host), "", [
    { label: tr("原来", "Original"), value: 0 },
    { label: tr("借蓝色", "Borrow blue"), value: 1 },
    { label: tr("另加一路", "Add a channel"), value: 2 },
  ], mode, (v) => {
    mode = v;
    draw();
  });
  const out = readout(host);
  function draw() {
    const { ctx: c, w, h } = s;
    c.clearRect(0, 0, w, h);
    const narrow = w < NARROW;
    const x0 = narrow ? 65 : 110;
    const dx = (w - x0 - 8) / 4;
    const top = h * 0.39;
    const gap = (h - top - 10) / 4;
    const ink = css("--ink");
    c.font = `600 ${narrow ? 13 : 15}px ${FONT}`;
    c.textBaseline = "middle";
    const labels = [tr("红", "Red"), tr("绿", "Green"), mode === 1 ? tr("蓝＋紫外", "B + UV") : tr("蓝", "Blue"), tr("紫外", "UV")];
    const colours = [css("--accent"), css("--green"), css("--blue"), css("--act1")];
    c.textAlign = "left";
    c.fillStyle = ink;
    for (let j = 0; j < labels.length; j++) c.fillText(labels[j], 9, top + (j + 0.5) * gap);
    c.textAlign = "center";
    for (let i = 0; i < 4; i++) {
      const x = x0 + dx * (i + 0.5);
      const uv = i % 2;
      const blue = Math.floor(i / 2) + (mode === 1 ? uv : 0);
      c.fillStyle = ink;
      c.fillText("ABCD"[i], x, 17);
      const d = Math.min(dx * 0.34, (top - 34) / 2);
      c.fillStyle = ["#f0b947", "#f0b9a2", "#f0b9f0"][blue];
      c.beginPath();
      c.ellipse(x, (top + 23) / 2, d, d * 0.85, -0.24, 0, 2 * Math.PI);
      c.fill();
      if (mode === 2 && uv) {
        c.strokeStyle = colours[3];
        c.lineWidth = 3;
        c.stroke();
      }
      [3, 2, blue, mode === 2 ? uv : null].forEach((n, j) => {
        const y = top + (j + 0.5) * gap;
        const cellW = Math.min(dx * 0.8, gap * 2);
        c.fillStyle = css("--paper");
        c.fillRect(x - cellW / 2, y - gap * 0.39, cellW, gap * 0.78);
        if (n) {
          c.fillStyle = colours[j];
          c.fillRect(x - cellW / 2, y + gap * 0.29, cellW * n / 3, 3);
        }
        c.fillStyle = ink;
        c.fillText(n === null ? "–" : String(n), x, y - 1);
      });
    }
    out.textContent = [
      tr("A 和 B 看起来一样，C 和 D 也一样。B、D 还反射紫外线，眼睛没收到。", "A matches B, and C matches D. B and D also reflect UV, but that signal is lost."),
      tr("A 和 B 分开了，可 B 和 C 又一样了。一份蓝和一份紫外挤在同一条线上。", "A and B come apart, but now B and C match. One unit of UV looks just like one unit of blue."),
      tr("四列都不同了。紫圈代替屏幕画不出的第四路。", "All four columns differ. The purple rim stands in for the fourth channel your screen can't show."),
    ][mode];
    s.canvas.setAttribute("aria-label", out.textContent);
  }
  draw();
}
