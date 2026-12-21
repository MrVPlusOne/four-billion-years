import { tr } from "../i18n";
import { C, arrow, button, easeInOut, guide, label, slider, stage, wash } from "./lib";
import { barInk } from "./comparison-kit";
import { helix } from "./cell-illustration";
import { disc, dot, line } from "./illustration";
import { proteinSurface } from "./protein-surface";
import { distributions, outcome } from "./red-cell-race-model";
import { centre, raceArt, result, right } from "./red-cell-race-art";
import { racePlayer } from "./red-cell-race-kit";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 2, 448, () => player.paint());
  const { ctx: c } = s;
  const art = raceArt(c);
  const blocker = proteinSurface(42, 34, [
    [12, 17, 11, 12], [28, 16, 13, 11], [19, 9, 9, 8], [9, 26, 7, 7], [31, 24, 7, 9],
  ]);
  const fetal = disc(C.ok, "open"), sickle = disc(C.machine);
  const on = barInk(c, C.ok), intact = barInk(c, C.membrane);
  const rule = wash(C.ink, 0.72);
  const steps = [
    { say: tr("出生前，路障蛋白很少，胎儿型基因开着，成人型基因里的错字也已经在了。",
      "Before birth there’s little blocker, so the fetal gene is on while the adult gene already carries the wrong letter."),
      next: tr("出生后", "After birth") },
    { say: tr("出生后，路障蛋白盖住了胎儿型基因的开头，成人型基因接班，造出镰变型血红蛋白。",
      "After birth more blocker shuts down the fetal gene, leaving the adult gene to make sickle haemoglobin."), seconds: 1.75,
      next: tr("治疗后", "After treatment") },
    { say: tr("治疗剪坏了路障蛋白的开关，路障少了，两种血红蛋白一起造，那个错字还在。",
      "Cutting the switch lets the cell make both kinds of haemoglobin without fixing the wrong letter."), seconds: 1.75,
      next: tr("跟一颗走", "Follow a cell") },
    { say: tr("先看一颗只装镰变型的成熟红细胞，卸氧后还没到虚线，里面就长出了硬纤维。",
      "After unloading oxygen, this mature cell carrying only sickle haemoglobin forms a fibre before it reaches the exit."),
      next: tr("换入胎儿型", "Add fetal type"), seconds: 2.4 },
    { say: tr("在同一颗细胞里换掉一部分镰变型，能粘到一起的分子少了，这回它抢先过了线。",
      "Swapping in some fetal haemoglobin leaves fewer molecules that can stick together, so the same cell gets out first."),
      next: tr("看两批", "Compare groups"), seconds: 2.4 },
  ];
  let seed = 71, chosen = 0;
  const example = distributions(seed, 12);
  let groups = example;
  const player = racePlayer(host, steps, draw, () => 2.4, () => {
    seed = 71;
    chosen = 0;
    mean.set(12);
    updatePick();
  });
  const resample = button(player.extra, tr("换一批", "Resample"), () => {
    seed += 977;
    groups = distributions(seed, Number(mean.input.value));
    player.replay();
  });
  const pick = button(player.extra, "", () => {
    chosen = 1 - chosen;
    updatePick();
    player.replay();
  });
  const mean = slider(player.extra, {
    label: tr("平均胎儿型", "Mean fetal %"), min: 0, max: 24, value: 12, step: 1,
    fmt: v => v + "%",
    onInput(v) {
      groups = distributions(seed, v);
      if (el.dataset.lectureStep === undefined) player.finish();
    },
  });
  mean.input.style.width = "104px";
  mean.input.style.margin = "0";
  const value = mean.input.nextElementSibling as HTMLElement;
  value.style.minWidth = "36px";
  mean.input.style.height = "40px";
  function updatePick() {
    pick.textContent = chosen ? tr("看第 1 颗", "Cell 1") : tr("看第 2 颗", "Cell 2");
  }

  const when = [tr("出生前", "Before birth"), tr("出生后", "After birth"), tr("治疗后", "After treatment")];
  const product = [tr("主要是胎儿型", "Mostly fetal"), tr("主要是镰变型", "Mostly sickle"), tr("两种都造", "Both types")];
  const geneShape = new Path2D("M-22 -7H12V-11L25 0L12 11V7H-22Z");
  function gene(x: number, y: number, adult: boolean, active: boolean, progress: number) {
    c.save();
    c.translate(x, y);
    const span = Math.min(0.2 * s.w, 104);
    helix(c, -span / 2, 0, span, 5.6, C.inkSoft);
    c.fillStyle = active ? on : C.dead;
    c.fill(geneShape);
    line(c, geneShape, rule, 1);
    if (adult) {
      // The same wrong letter is still there after treatment.
      c.fillStyle = C.paper;
      c.fillRect(-10, -5, 9, 10);
      c.lineWidth = 1.5;
      c.strokeStyle = C.ink;
      c.strokeRect(-10, -5, 9, 10);
    }
    if (active) {
      const length = s.w - x - 17 - span / 2;
      for (let i = 0; i < 3; i++) {
        const t = easeInOut((progress - i * 0.12) / 0.72);
        c.globalAlpha = t;
        c.drawImage(adult ? sickle : fetal, span / 2 - 8 + (length - i * 14) * t, -7 + (i % 2 ? 4 : -3), 14, 14);
      }
    }
    c.restore();
  }

  function precursor(i: number, top: number, t: number) {
    const { w } = s;
    const left = w * 0.135, mid = w * 0.385, x = w * 0.66;
    const y = top + 49, adultY = y + 54, cut = i === 2, blocked = i === 1;
    const small = { ...centre, weight: 400, size: 12 } as const;
    label(c, product[i], w - 12, top + 15, right);
    helix(c, left - w * 0.095, y, w * 0.19, 5.6, C.inkSoft);
    c.save();
    c.translate(left, y);
    c.fillStyle = cut ? C.dead : intact;
    c.beginPath();
    c.roundRect(-17, -8, 34, 16, 4);
    c.fill();
    c.strokeStyle = C.ink;
    c.lineWidth = 1.4;
    c.stroke();
    for (let j = -2; j <= 2; j++) line(c, `M${j * 5} -4v8`, C.water, 1.4);
    if (cut) {
      line(c, "M6 -13L-6 13", C.paper, 7);
      line(c, "M6 -13L-6 13", C.ink, 2);
    }
    c.restore();
    if (blocked) arrow(c, left + w * 0.095 + 2, y, mid - 22, y);
    c.drawImage(blocker, mid - 12, y - 10, 24, 20);
    if (blocked) {
      c.drawImage(blocker, mid - 20, y - 19, 22, 18);
      c.drawImage(blocker, mid, y - 9, 22, 18);
    }
    const move = easeInOut(t / 0.66);
    const covered = blocked ? move : cut ? 1 - move : 0;
    gene(x, y, false, covered < 0.5, cut ? (t - 0.48) / 0.52 : 1);
    gene(x, adultY, true, i !== 0, (t - 0.38) / 0.62);
    if (i > 0) {
      c.save();
      c.globalAlpha = cut ? 1 - move : 1;
      c.drawImage(blocker, mid + (x - mid - 12) * covered - 20, y - 20 - Math.sin(covered * Math.PI) * 8, 40, 32);
      c.restore();
    }
    label(c, cut ? tr("开关剪坏", "Cut switch") : tr("开关", "Switch"), left, y + 23, small);
    label(c, blocked ? tr("路障多", "More blocker") : tr("路障少", "Less blocker"), mid, y + 23, small);
    label(c, blocked ? tr("胎儿型基因关", "Fetal gene off") : tr("胎儿型基因开", "Fetal gene on"), x + 4, y + 23, small);
    label(c, tr("成人型基因", "Adult gene"), 12, adultY, { size: 12, weight: 600, halo: false });
    label(c, tr("□ 错字", w < 340 ? "□ error" : "□ wrong letter"), x - Math.min(w * 0.1, 52) - 6, adultY,
      { ...right, size: 12, weight: 400 });
  }

  function switches(index: number, progress: number) {
    const { w, h } = s;
    const rowH = (h - 37) / 3;
    label(c, tr("还带着细胞核的红细胞前体", "Developing red cells with nuclei"), w / 2, 18, centre);
    for (let i = 0; i < 3; i++) {
      const y = 37 + i * rowH;
      c.fillStyle = C.line;
      c.fillRect(12, y, w - 24, 1);
      label(c, when[i], 12, y + 15, { size: 14, weight: 600, color: i > index ? C.muted : C.ink, halo: false });
      if (i <= index) precursor(i, y, i === index ? progress : 1);
    }
  }

  function crossing(i: number, many: boolean, progress: number) {
    const { w, h } = s, y = i * (h / 2);
    // Compare the same draw twice. In the worked example the first cell
    // has no fetal haemoglobin in the split group and 12% in the even one.
    const group = many ? groups[i] : example[1 - i], focus = many ? chosen : 0;
    const cell = group[focus];
    const share = group[1].fetal;
    const title = many
      ? i ? tr(`一半 0%，一半 ${share}%`, `Half 0%, half ${share}%`) : tr(`每颗都是 ${share}%`, `All at ${share}%`)
      : i ? tr("同一颗，换入胎儿型", "Same cell, some fetal") : tr("只装镰变型", "Sickle type only");
    label(c, title, 10, y + 15, { size: 14, weight: 600, halo: false });
    art.lane(w, y + 31, 94, cell, progress, cell.fetal);
    const detail = tr(`胎儿型 ${cell.fetal}%`, `Fetal ${cell.fetal}%`);
    label(c, many ? tr(`第 ${focus + 1} 颗 · `, `Cell ${focus + 1} · `) + detail : detail, 10, y + 142, { weight: 600, size: 13 });
    label(c, result(outcome(cell, progress)), w - 10, y + 142, right);
    if (!many) {
      art.clocks(w, y + 173, cell, progress);
      return "";
    }
    let passed = 0;
    const pitch = (w - 16) / 16;
    for (let j = 0; j < group.length; j++) {
      const state = outcome(group[j], progress);
      if (state === 1) passed++;
      art.stamp(state, 8 + (j % 16 + 0.5) * pitch, y + 169 + Math.floor(j / 16) * 23,
        Math.min(pitch * 0.91, 20), j === focus);
    }
    const total = tr(`先过线 ${passed} / 32`, `${passed} / 32 out`);
    label(c, total, w - 10, y + 15, { ...right, size: 14 });
    return title + " · " + total + " · " + detail + " · " + result(outcome(cell, progress));
  }

  function draw(index: number, t: number) {
    const { w, h } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    if (index < 3) return switches(index, t);
    const many = index === steps.length;
    const a = crossing(0, many, t);
    c.fillStyle = C.line;
    c.fillRect(10, h / 2, w - 20, 1);
    if (index === 3) {
      // Magnify the two states of haemoglobin inside a mature cell.
      label(c, tr("放大看细胞里面", "Inside the mature cell"), w / 2, 257, centre);
      for (let i = 0; i < 12; i++) {
        const x = w * 0.25 + (i % 6 - 2.5) * 15, y = 323 + (i % 2 ? 6 : -6) + (i < 6 ? -15 : 15);
        dot(c, x + Math.cos(i) * 4, y + Math.sin(i) * 6, 5.5, C.machine);
        const u = w * 0.75 + (i % 6 - 2.5) * 13, v = 323 + (i % 6 - 2.5) * 2.4 + (i < 6 ? -6 : 6);
        if (i % 6) line(c, `M${u} ${v}l-13 -2.4`, C.ink, 3);
        dot(c, u, v, 5.5, C.machine);
      }
      arrow(c, w / 2 - 14, 323, w / 2 + 14, 323);
      label(c, tr("分子散着", "Loose molecules"), w * 0.25, 385, centre);
      label(c, tr("接成硬纤维", "Stiff fibre"), w * 0.75, 385, centre);
      return;
    }
    const b = crossing(1, many, t);
    if (!many) return;
    const message = tr("两批的胎儿型总量一样，对应的细胞抽同一张签。拖动滑杆，看哪批先过线的多。",
      "Same total, same draw for each pair of cells. Move the slider to see which group gets more cells out first.");
    player.explain(message, a + " · " + b);
  }
  updatePick();
  player.start();
  host.querySelector<HTMLElement>(".controls .btn-primary")!.dataset.action = "advance";
  resample.dataset.action = "resample";
  pick.dataset.action = "cell";
  guide(el, (part, tick, previous) => {
    // The slider compares the same draws. Only Resample changes the seed.
    const movingMean = part === 7;
    if (previous < 0) {
      seed = part === 8 ? 71 + 977 : 71;
      chosen = part >= 6 ? 1 : 0;
      updatePick();
    }
    if (previous < 0 || movingMean) mean.set(movingMean ? tick : 12);
    player.seek(Math.min(part, steps.length), movingMean ? 1 : tick / 100);
  });
}
