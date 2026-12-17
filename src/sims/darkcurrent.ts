// Follow sodium through a rod in the dark. Light stops new arrivals, while
// ions already on their way to the pump finish the trip.
import { FONT, NARROW, animate, circle, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 390, () => draw(), 0.94);
  let light = false;
  let clock = 0;
  let lastIn = 0;
  const transit = 2.6;
  const interval = 0.46;
  let ions = Array.from({ length: 6 }, (_, i) => i * interval);
  const blue = css("--blue");
  const gold = css("--gold");
  const ink = css("--ink");
  const out = readout(host);
  segmented(row(host), "", [
    { label: tr("关灯", "Dark"), value: false },
    { label: tr("开灯", "Bright light"), value: true },
  ], false, (v) => {
    light = v;
    if (light) ions = ions.filter((age) => age / transit >= 0.2);
    lastIn = clock - interval;
    draw();
  });

  function draw() {
    const { ctx: c, w, h } = s;
    const narrow = w < NARROW;
    const x = w * 0.49;
    const gate = h * 0.27;
    const pump = h * 0.75;
    const hit = ions.some((age) => Math.abs(age / transit - 0.8) < 0.056);
    c.fillStyle = light ? "#fff6d9" : "#202d48";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e7f1f5";
    c.fillRect(0, gate, w, pump - gate);
    for (const y of [gate, pump]) {
      c.fillStyle = "#95bfd0";
      c.fillRect(0, y - 7, w, 14);
      c.fillStyle = "#c9e2ec";
      c.fillRect(0, y - 3, w, 6);
    }
    c.font = `600 ${narrow ? 13 : 15}px ${FONT}`;
    c.textAlign = "left";
    c.fillStyle = light ? ink : "#ffffff";
    c.fillText(tr("细胞外", "Outside"), 14, 25);
    c.fillText(tr("细胞外", "Outside"), 14, h - 13);
    c.fillStyle = ink;
    c.fillText(tr("视杆细胞内", "Inside the rod"), 14, (gate + pump) / 2 + 5);
    c.fillText(light ? tr("门关了", "Gate closed") : tr("门开着", "Gate open"), x + 38, gate + 31);
    c.fillText(tr("钠泵", "Sodium pump"), x + 38, pump - 23);

    // Two lips of the gate meet in the light.
    const gap = light ? 0 : 11;
    c.fillStyle = "#498767";
    for (const side of [-1, 1]) {
      c.beginPath();
      c.roundRect(x + (side < 0 ? -27 : gap), gate - 17, 27 - gap, 34, 5);
      c.fill();
    }
    c.fillStyle = hit ? "#ecac31" : "#ac6136";
    c.beginPath();
    c.roundRect(x - 27, pump - 19, 54, 38, 10);
    c.fill();
    c.fillStyle = "#fff";
    c.fillRect(x - 7, pump - 17, 14, 34);
    c.textAlign = "right";
    c.fillStyle = hit ? "#97441b" : "#746348";
    c.fillText("ATP", x - 46, pump - 25);
    c.fillStyle = hit ? gold : "#c8b982";
    circle(c, x - 34, pump - 30, hit ? 8 : 5);
    c.fill();

    // Sodium outside is still there even after the gate closes.
    for (let i = 0; i < 21; i++) {
      const a = i * 2.4;
      const px = x + (i % 2 ? 1 : -1) * (35 + (i * 41) % (w * 0.42 - 35));
      const py = 37 + (i * 19) % Math.max(1, gate - 61);
      c.fillStyle = light ? blue : "#83c6ff";
      circle(c, px + 3 * Math.cos(a + clock), py + 3 * Math.sin(a + 2 * clock), 3.4);
      c.fill();
    }
    ions.forEach((age) => {
      const t = age / transit;
      const y = gate + (pump - gate) * (t - 0.2) / 0.6;
      c.fillStyle = !light && (t < 0.15 || t > 0.85) ? "#83c6ff" : blue;
      circle(c, x + Math.sin(t * Math.PI * 10) * 3, y, 5);
      c.fill();
    });
    const message = !light ? tr("钠离子不断流进来，泵不停地花 ATP。", "Sodium keeps flowing in. The pump keeps spending ATP.")
      : ions.length ? tr("门已经关了，刚才进来的钠还得送走。", "The gate is shut. Sodium already inside still has to leave.")
      : tr("这一路安静下来了。细胞还有别的开销。", "This current has died away. The cell still has other expenses.");
    if (out.textContent !== message) {
      out.textContent = message;
      s.canvas.setAttribute("aria-label", message);
    }
  }
  draw();
  animate(el, (dt) => {
    clock += dt;
    ions = ions.map((age) => age + dt).filter((age) => age < transit);
    if (!light && clock - lastIn >= interval) {
      ions.push(0);
      lastIn = clock;
    }
    draw();
  });
}
