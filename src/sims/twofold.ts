// Follow only the maternal lines. A son can father young, but never adds
// another mother to this count. The whole comparison is visible on entry.
import { tr } from "../i18n";
import { C, PEN, button, guide, label, legend, mix, readout, row, stage, markRestart } from "./lib";
import { bloom, disc, grain, plate } from "./illustration";

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 430, draw, 1.06);
  const controls = row(host);
  const next = button(controls, "", () => show(generation % 3 + 1), "btn-primary");
  const all = button(controls, tr("看全图", "Show all"), () => show(0));
  next.dataset.action = "advance";
  all.dataset.action = "experiment";
  controls.classList.add("experiment-controls");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const ordinary = disc(C.membrane), clone = disc(C.energy);
  // The pigments are clipped separately at the exact generation-ten split.
  const share = (colour: string) => plate(240, 26, c => {
    const area = new Path2D();
    area.rect(0, 0, 240, 26);
    c.fillStyle = mix(C.paper, colour, 0.28); c.fill(area);
    bloom(c, 39, 18, 87, 23, colour, 0.25, 16);
    bloom(c, 182, 2, 93, 17, colour, 0.19, 41);
    grain(c, area, 0.31);
  });
  const clones = share(C.energy), others = share(C.membrane);
  let generation = 0;

  function show(g: number) {
    generation = g;
    next.textContent = !g || g === 3 ? tr("看第一代", "First generation") : tr("下一代", "Next generation");
    markRestart(next, g === 3);
    all.disabled = !g;
    out.textContent = [
      tr("只数能当妈妈的女儿。三代下来，左边每代还是一只，右边已经有八只。", "Count daughters who can become mothers. After three generations there’s still one on the left, but eight on the right."),
      tr("第一代 · 两边都生了两个，左边只有一个女儿，右边有两个。", "Generation 1 · Two births on each side, but one daughter on the left and two on the right."),
      tr("第二代 · 左边还是一个女儿，右边两位妈妈各生两个女儿，一共四个。", "Generation 2 · Still one daughter on the left. On the right, two mothers each have two daughters, making four."),
      tr("第三代 · 左边仍只有一个女儿，右边四位妈妈生了八个女儿。", "Generation 3 · One daughter on the left again. The four mothers on the right have eight daughters."),
    ][g];
    draw();
  }

  function draw() {
    const { ctx, w, h } = s;
    const heading = { align: "center", size: 14, weight: 600, halo: false } as const;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const left = w * 0.18, right = w * 0.665, span = w * 0.60;
    const r = Math.min(14, span / 19);
    label(ctx, tr("交配", "Mating"), left, 20, heading);
    label(ctx, tr("克隆", "Cloning"), right, 20, heading);
    const y = (g: number) => 50 + g * (h - 177) / 3;
    const x = (g: number, i: number) => right + ((i + 0.5) / 2 ** g - 0.5) * span;
    const branch = (a: number, b: number, g: number, color: string) => {
      const mid = (y(g) + y(g - 1)) / 2;
      ctx.beginPath(); ctx.moveTo(a, y(g - 1));
      ctx.bezierCurveTo(a, mid, b, mid, b, y(g));
      ctx.lineWidth = PEN.contour; ctx.strokeStyle = color; ctx.stroke();
    };
    const sonX = left + w * 0.08;
    const motherX = (g: number) => g ? left - w * 0.08 : left;
    for (let g = 1; g <= 3; g++) {
      ctx.globalAlpha = !generation || g === generation ? 1 : 0.22;
      branch(motherX(g - 1), motherX(g), g, C.membrane);
      branch(motherX(g - 1), sonX, g, C.dead);
      for (let i = 0; i < 2 ** g; i++) branch(x(g - 1, i >> 1), x(g, i), g, C.energy);
    }
    for (let g = 0; g <= 3; g++) {
      ctx.globalAlpha = !generation || g === generation || g === generation - 1 ? 1 : 0.26;
      ctx.drawImage(ordinary, motherX(g) - r, y(g) - r, 2 * r, 2 * r);
      if (g) {
        ctx.beginPath(); ctx.roundRect(sonX - r * 0.8, y(g) - r * 0.8, 1.6 * r, 1.6 * r, 3);
        ctx.fillStyle = C.dead; ctx.fill();
        ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1; ctx.stroke();
      }
      for (let i = 0; i < 2 ** g; i++) ctx.drawImage(clone, x(g, i) - r, y(g) - r, 2 * r, 2 * r);
    }
    ctx.globalAlpha = 1;
    legend(ctx, [
      { label: tr("雌性", "Female"), color: C.membrane, stamp: ordinary },
      { label: tr("雄性", "Male"), color: C.dead, shape: "square" },
      { label: tr("克隆雌性", "Clone female"), color: C.energy, stamp: clone },
    ], 14, h - 94, w - 25);
    ctx.fillStyle = C.line; ctx.fillRect(13, h - 73, w - 26, 1);
    label(ctx, tr("从一千只里的一只开始，十代后", "From 1 in 1,000, after 10 generations"), w / 2, h - 54, { ...heading, size: 13 });
    // From 500 females, one switches to cloning. The other 499 lines
    // each contribute two young per generation under the stated assumptions.
    const split = (w - 28) * 1024 / (1024 + 998);
    ctx.save();
    ctx.drawImage(clones, 14, h - 37, split, 26);
    ctx.drawImage(others, 14 + split, h - 37, w - 28 - split, 26);
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = PEN.hairline;
    ctx.strokeRect(14, h - 37, w - 28, 26);
    ctx.beginPath(); ctx.moveTo(14 + split, h - 37); ctx.lineTo(14 + split, h - 11); ctx.stroke();
    ctx.restore();
    // The lower bar describes ten generations. The branches above follow
    // only one mother on either side for the first three generations.
    if (el.dataset.lectureTick === "1") {
      ctx.strokeStyle = C.ink; ctx.lineWidth = PEN.emphasis;
      ctx.strokeRect(14, h - 37, split, 26);
    }
    if (el.dataset.lectureTick === "2") {
      ctx.strokeStyle = C.ink; ctx.lineWidth = PEN.emphasis;
      for (const x of [left, right]) {
        ctx.beginPath(); ctx.arc(x, y(0), r + 4, 0, Math.PI * 2); ctx.stroke();
      }
    }
    label(ctx, tr("克隆 · 1,024", "Clones · 1,024"), 14 + split / 2, h - 24, { ...heading, size: 13 });
    label(ctx, tr("其余 · 998", "Others · 998"), (w + split) / 2, h - 24, { ...heading, size: 13 });
  }
  show(0);
  guide(el, g => show(g));
  el.addEventListener("lecture-step", () => {
    if (el.dataset.lectureStep === undefined) draw();
  });
}
