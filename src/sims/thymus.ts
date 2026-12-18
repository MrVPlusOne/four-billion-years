import { tr } from "../i18n";
import { animate, arrow, C, circle, easeInOut, label, mix, playButton, readout, reducedMotion, row, segmented, stage } from "./lib";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { membrane, vesicle, volume } from "./cell-illustration";

// Draw a sample and its key in the same coordinates, with their meeting
// surface at y = 0. The notched key stays identical in both AIRE settings.
const insulin = "M-15 0 H-11 V6 H-4 V0 H3 V8 H11 V0 H15";
const samples = [
  "M-15 0 H-9 L0 8 L9 0 H15", insulin,
  "M-15 0 H-7 Q0 13 7 0 H15", "M-15 0 H-6 Q0 -4 6 0 H15",
].map(edge => new Path2D(edge + " V-8 H-15 Z"));
const keys = [
  "M-15 0 H-7 L0 -7 L7 0 H15", insulin,
  "M-15 0 L-8 4 L0 0 L8 4 L15 0",
].map(edge => new Path2D(edge + " Q16 11 4 15 V25 H-4 V15 Q-16 11 -15 0 Z"));
const cuts = new Path2D("M-17 -11L-13 -15M-13 -11L-9 -15M-9 -11L-5 -15M7 -11L11 -15M11 -11L15 -15");
const holder = new Path2D("M-4 -27 H4 V-17 Q25 -19 18 1 L14 -8 H-14 L-18 1 Q-25 -19 -4 -17 Z");

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 404, draw, 1.03);
  const c = s.ctx;
  const still = reducedMotion();
  const colours = [C.machine, C.selfish, C.ok, C.membrane];
  const fills = colours.map(colour =>
    volume(c, C.card, mix(colour, C.water, 0.28)));
  const wall = plate(180, 34, pen => {
    pen.fillStyle = C.water;
    pen.fillRect(0, 0, 180, 34);
    bloom(pen, 59, 28, 83, 17, C.membrane, 0.22, 12);
    bloom(pen, 146, 16, 49, 28, C.machine, 0.17, 23);
    const field = new Path2D();
    field.rect(0, 0, 180, 34);
    grain(pen, field, 0.26);
  });
  const nuclei = colours.map(colour => plate(40, 40, pen => {
    const contour = new Path2D("M1 20Q1 2 19 2C30 1 39 9 38 20C37 33 30 39 19 38Q1 38 1 20Z");
    fill(pen, contour, colour);
    pen.save();
    pen.clip(contour);
    bloom(pen, 15, 10, 12, 13, C.paper, 0.35, 19);
    bloom(pen, 30, 22, 21, 13, C.ink, 0.26, 29);
    grain(pen, contour, 0.45);
    pen.restore();
    line(pen, contour, C.inkSoft, 1.3);
    line(pen, "M4 24Q7 36 23 35M7 24Q12 34 22 32", C.inkSoft, 0.85);
    dot(pen, 24, 16, 4.1, mix(colour, C.ink, 0.58));
  }));
  const names = [tr("来自眼睛", "From eye"), tr("胰岛素", "Insulin"), tr("来自甲状腺", "From thyroid"), tr("别的样本", "Other sample")];
  const ctl = row(host);
  let faulty = false, middleOnly = false, time = 5;
  const play = still ? null : playButton(ctl, false, running => {
    if (running && time >= duration()) {
      middleOnly = false;
      time = 0;
    }
  });
  const choice = segmented(ctl, "AIRE", [
    { label: tr("正常", "Working"), value: false },
    { label: tr("失灵", "Faulty"), value: true },
  ], faulty, value => {
    if (value === faulty) return;
    faulty = value;
    middleOnly = true;
    time = still ? duration() : 0;
    play?.set(true);
    describe();
    draw();
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  function duration() { return middleOnly ? 2.6 : 5; }
  function describe() {
    choice.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === Number(faulty))));
    out.textContent = faulty
      ? tr("这次少了胰岛素样本。中间的 T 细胞可能漏过这一关，碰上胰岛里造胰岛素的细胞。", "This time the insulin sample is missing. The middle T cell can slip through and meet an insulin-making cell in the pancreas.")
      : tr("中间的 T 细胞紧紧抓住胰岛素碎片，在胸腺里就被淘汰了。", "The middle T cell grips the insulin fragment so tightly that it’s eliminated in the thymus.");
    s.canvas.setAttribute("aria-label", tr(
      "左边的 T 细胞认不出托架和样本，活不下来。右边的轻轻一碰，能离开胸腺。",
      "The left T cell cannot recognise the holder and sample and dies. The right one makes light contact and can leave. ",
    ) + out.textContent);
  }

  function sample(i: number) {
    c.fillStyle = C.machine; c.fill(holder);
    c.strokeStyle = C.inkSoft; c.lineWidth = 1.3; c.stroke(holder);
    c.fillStyle = i === 1 ? C.selfish : C.membrane;
    c.fill(samples[i]);
    c.strokeStyle = C.ink; c.lineWidth = 1; c.stroke(samples[i]);
    line(c, cuts, C.inkSoft, 0.7);
  }

  function cell(i: number, radius: number) {
    vesicle(c, 0, 0, radius, fills[i]);
    const r = radius * 0.64;
    c.drawImage(nuclei[i], 2 - r, 2 - r, 2 * r, 2 * r);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.91;
      circle(c, 0.8 * radius * Math.cos(a), 0.8 * radius * Math.sin(a), 1.2);
      c.fillStyle = C.machine; c.fill();
    }
  }

  function young(i: number, x: number, y: number, scale: number, angle = 0) {
    c.save(); c.translate(x, y); c.scale(scale, scale); c.rotate(angle);
    cell(i, 22);
    c.translate(0, -44);
    c.fillStyle = colours[i]; c.fill(keys[i]);
    c.strokeStyle = C.ink; c.lineWidth = 1.4; c.stroke(keys[i]);
    c.restore();
  }

  function draw() {
    const { w, h } = s;
    const k = h / 344, x = (i: number) => (i + 0.5) * w / 3;
    const title = { weight: 600, size: 13, halo: false } as const;
    const centre = { align: "center", halo: false } as const;
    c.lineJoin = c.lineCap = "round";
    c.fillStyle = C.paper; c.fillRect(0, 0, w, h);
    label(c, tr("胸腺里的 T 细胞", "T cells in the thymus"), 12, 17, title);
    label(c, tr("通常每百个有 3–5 个能离开", "Usually 3–5 in 100 leave"), w - 12, 17, { align: "right", color: C.inkSoft, halo: false });
    c.fillStyle = C.water; c.fillRect(0, 219 * k, w, h);
    c.strokeStyle = C.machine; c.lineWidth = 1; c.setLineDash([3, 5]);
    c.beginPath(); c.moveTo(12, 219 * k); c.lineTo(w - 12, 219 * k); c.stroke(); c.setLineDash([]);
    label(c, tr("胸腺外", "Outside the thymus"), 12, 235 * k, title);

    // The same insulin fragment can be encountered again in the pancreas.
    const isletX = w / 2 - 88 * k, outside = 280 * k;
    c.save(); c.translate(isletX, outside); c.scale(k, k);
    cell(3, 27);
    c.translate(50, 0); c.rotate(-Math.PI / 2); sample(1);
    c.restore();
    label(c, tr("造胰岛素的细胞", "Insulin-making cell"), isletX, 325 * k, centre);

    for (let i = 0; i < 3; i++) {
      const cx = x(i), sampleY = 85 * k;
      const escaped = i === 1 && faulty, leaves = i === 2 || escaped;
      const kind = escaped ? 3 : i;
      c.save(); c.translate(cx, sampleY); c.scale(k, k);
      const span = Math.min(88, w / (6 * k) - 5);
      c.save();
      c.beginPath();
      c.moveTo(-span, -54); c.lineTo(span, -54);
      c.bezierCurveTo(span, -17, span * 0.6, -28, 0, -24);
      c.bezierCurveTo(-span * 0.6, -28, -span, -17, -span, -54);
      c.clip();
      c.drawImage(wall, -span, -54, 2 * span, 34);
      c.restore();
      membrane(c);
      sample(kind);
      c.restore();
      label(c, names[kind], cx, 44 * k, { ...centre, weight: 600 });

      // Keep a faint imprint of the test as cells die or travel beyond it.
      const local = middleOnly && i !== 1 ? duration() : time;
      const arrive = easeInOut(local / 0.72);
      const depart = easeInOut((local - (middleOnly ? 1.15 : 1.25 + i * 1.25)) / (leaves ? 1.1 : 0.74));
      const gap = i === 0 ? 21 : escaped ? 1 : i === 2 ? 7 : 1;
      const cy = sampleY + (44 + gap) * k;
      c.globalAlpha = leaves && depart > 0 ? 0.6 * depart : 1 - depart * 0.52;
      young(i, cx, cy + (1 - arrive) * 35 * k, k);
      c.globalAlpha = 1;
      if (depart > 0 && !leaves) {
        c.strokeStyle = C.ink; c.lineWidth = 2.6;
        c.globalAlpha = depart;
        c.beginPath();
        for (const sign of [-1, 1]) {
          c.moveTo(cx - 8 * k, cy - sign * 8 * k); c.lineTo(cx + 8 * k, cy + sign * 8 * k);
        }
        c.stroke(); c.globalAlpha = 1;
      }
      if (leaves && depart > 0) {
        const dest = escaped ? isletX + 50 * k + 44 * k * 0.86 : cx;
        const turn = escaped ? -Math.PI / 2 : Math.PI;
        arrow(c, cx, 212 * k, cx, 239 * k, colours[i], 2);
        young(i, cx + (dest - cx) * depart, cy + (outside - cy) * depart, k * (1 - 0.14 * depart), turn * depart);
      }
      const contact = i === 0 ? tr("认不出", "No grip") : leaves ? tr("轻轻碰到", "Light touch") : tr("抓得太紧", "Too tight");
      const fate = escaped ? tr("可能漏过", "Can slip out") : i === 2 ? tr("能离开", "Can leave") : i === 0 ? tr("活不下来", "Dies") : tr("被淘汰", "Eliminated");
      c.globalAlpha = arrive * (leaves ? Math.abs(2 * depart - 1) : 1);
      label(c, contact, cx, 183 * k, { ...centre, weight: 600, size: 14 });
      label(c, fate, cx, 201 * k, centre);
      c.globalAlpha = 1;
    }
  }
  describe();
  draw();
  if (play) animate(s.canvas, dt => {
    if (!play.isPlaying()) return;
    time = Math.min(duration(), time + dt);
    if (time >= duration()) play.set(false);
    draw();
  });
}
