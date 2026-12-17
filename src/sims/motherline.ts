// Mothers pass their mitochondria to daughters and sons. A spouse's line
// joins the family tree, but the two colours never merge in a child.
import { C, NARROW, animate, easeInOut, label, legend, mix, readout, reducedMotion, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 500, draw, 1.39);
  let focus = "all", trace = 1;
  let description = "";
  const route = (color: string) => {
    const g = s.ctx.createLinearGradient(0, -1, 0, 1);
    g.addColorStop(0, mix(C.paper, color, 0.52));
    g.addColorStop(0.5, color); g.addColorStop(1, mix(color, C.ink, 0.23));
    return g;
  };
  const victoriaLine = route(C.energy), elizabethLine = route(C.ok);
  segmented(row(host), tr("追溯母系", "Trace"), [
    { label: tr("全家", "All"), value: "all" },
    { label: tr("菲利普", "Philip"), value: "philip" },
    { label: tr("查尔斯", "Charles"), value: "charles" },
  ], focus, v => {
    focus = v;
    trace = reducedMotion() || focus === "all" ? 1 : 0;
    draw();
  });
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const y = (i: number) => 64 + i * (h - 114) / 5;
    const family = C.energy, royal = C.ok;
    const gold = focus === "charles" ? C.dead : family;
    const green = focus === "philip" ? C.dead : royal;
    const r = narrow ? 9 : 12;
    const fs = narrow ? 12 : 14;
    const alice = w * 0.34, tsarina = w * 0.61, tsar = w * 0.867, queen = w * 0.125;
    const root = w * 0.47, prince = (queen + alice) / 2;
    const kids = Array.from({ length: 5 }, (_, i) => (tsar + tsarina) / 2 + (i - 2) * (2 * r + 6));
    legend(ctx, [
      { color: C.inkSoft, label: tr("女", "Female") },
      { color: C.inkSoft, label: tr("男", "Male"), shape: "square" },
      { color: family, label: tr("维多利亚的母系", "Victoria"), shape: "line" },
      { color: royal, label: tr("伊丽莎白的母系", "Elizabeth"), shape: "line" },
    ], 12, 17, w - 24);
    function person(x: number, row: number, female: boolean, color: string, name: string, offset = 0) {
      const cy = y(row);
      ctx.beginPath();
      if (female) ctx.arc(x, cy, r, 0, Math.PI * 2);
      else ctx.rect(x - r * 0.9, cy - r * 0.9, 1.8 * r, 1.8 * r);
      ctx.save(); ctx.translate(x, cy); ctx.scale(r, r);
      ctx.fillStyle = color === family ? victoriaLine : color === royal ? elizabethLine : color;
      ctx.fill(); ctx.restore();
      ctx.lineWidth = 1.5; ctx.strokeStyle = C.ink; ctx.stroke();
      if (color !== C.dead && color !== C.machine) {
        ctx.beginPath();
        ctx.ellipse(x, cy, r * 0.55, r * 0.26, -0.55, 0, Math.PI * 2);
        ctx.strokeStyle = C.card; ctx.stroke();
      }
      name.split("\n").forEach((part, i) => label(ctx, part, x + offset, cy + r + 13 + i * 16, {
        align: "center", size: fs, weight: color === C.dead ? 400 : 600,
      }));
    }
    function branch(x: number, row: number, children: number[], color: string) {
      const fork = y(row + 1) - r - 13;
      ctx.strokeStyle = color;
      ctx.lineWidth = color === C.dead ? 1.5 : 3;
      const path = new Path2D();
      path.moveTo(x, y(row)); path.lineTo(x, fork);
      for (const child of children) {
        path.moveTo(x, fork); path.lineTo(child, fork); path.lineTo(child, y(row + 1));
      }
      ctx.stroke(path);
      if (focus === "all" || color === C.dead) return;
      // Follow the selected mother's line a generation at a time. The wider
      // band stays behind the original pedigree, so names are always readable.
      const k = focus === "philip" ? Math.max(0, Math.min(1, trace * 4 - row)) : trace;
      if (k > 0) {
        ctx.save(); ctx.beginPath();
        ctx.rect(0, y(row), w, (y(row + 1) - y(row)) * easeInOut(k)); ctx.clip();
        ctx.lineWidth = 10; ctx.globalAlpha = 0.24;
        ctx.stroke(path); ctx.restore();
      }
    }
    for (const [a, b, i] of [[tsarina, tsar, 2], [queen, alice, 4]]) {
      ctx.strokeStyle = C.dead; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(a, y(i)); ctx.lineTo(b, y(i)); ctx.stroke();
    }
    branch(root, 0, [root], gold);
    branch(root, 1, [alice, tsarina], gold);
    branch(alice, 2, [alice], gold);
    branch(tsarina, 2, kids, gold);
    branch(alice, 3, [alice], gold);
    branch(queen, 4, [prince], green);

    person(root, 0, true, gold, tr("维多利亚女王", "Queen Victoria"));
    person(root, 1, true, gold, tr("女儿爱丽丝", "Alice"));
    person(alice, 2, true, gold, tr("维多利亚", "Victoria"));
    person(tsarina, 2, true, gold, tr("皇后亚历山德拉", "Alexandra"), -4);
    person(tsar, 2, false, C.machine, tr("尼古拉二世", "Nicholas II"));
    person(alice, 3, true, gold, tr("爱丽丝", "Alice"));
    kids.forEach((x, i) => person(x, 3, i < 4, gold, ""));
    label(ctx, tr("四个女儿和儿子阿列克谢", "4 daughters + Alexei"), kids[2], y(3) + r + 14, { align: "center", size: fs });
    person(queen, 4, true, green, tr("伊丽莎白", "Elizabeth II"));
    person(alice, 4, false, gold, tr("菲利普", "Philip"));
    person(prince, 5, false, green, tr("查尔斯", "Charles"));

    // Distinguish all five children who inherited this DNA from the three tested in 1994.
    const x = w * 0.715, cy = y(4);
    ctx.strokeStyle = C.machine; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(alice + r + 6, cy); ctx.lineTo(x, cy); ctx.lineTo(x, y(3) + r + 29); ctx.stroke();
    ctx.setLineDash([]);
    const note = focus === "charles" ? tr("父亲带着这份 DNA\n却没传给查尔斯", "Philip carried this DNA\nbut didn’t pass it on")
      : tr("皇后和三个孩子\n与菲利普的序列吻合", "The Tsarina and three\nchildren matched Philip");
    ctx.fillStyle = mix(C.paper, focus === "charles" ? royal : family, 0.14);
    const box = Math.min(w * 0.5, 236);
    ctx.beginPath(); ctx.roundRect(x - box / 2, cy - 20, box, 46, 6); ctx.fill();
    note.split("\n").forEach((t, i) => label(ctx, t, x, cy + i * 17 - 6, { size: fs, weight: 600, align: "center", halo: false }));
    const text = focus === "charles" ? tr("查尔斯的线粒体来自母亲伊丽莎白二世。", "Charles inherited his mitochondria from Elizabeth II.")
      : focus === "philip" ? tr("菲利普的外婆维多利亚和皇后亚历山德拉是姐妹。", "Philip’s grandmother Victoria and the Tsarina Alexandra were sisters.")
      : tr("沿着金线走，维多利亚女王的线粒体传到了两支后代。", "Queen Victoria’s mitochondrial line reaches both Philip and all five of the Tsarina’s children.");
    if (text !== description) out.textContent = description = text;
  }
  animate(host, dt => {
    if (trace >= 1) return;
    trace = Math.min(1, trace + dt / (focus === "philip" ? 1.75 : 0.55));
    draw();
  });
  draw();
}
