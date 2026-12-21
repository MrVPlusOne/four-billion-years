// Mothers pass their mitochondria to daughters and sons. A spouse's line
// joins the family tree, but the two colours never merge in a child.
import { C, NARROW, PEN, animate, easeInOut, guide, label, legend, mix, readout, reducedMotion, row, segmented, stage, wash } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { tr } from "../i18n";

// Small pedigree marks share a paper reserve for the maternal DNA loop.
function marks(colour: string) {
  return [false, true].map(female => plate(24, 24, c => {
    const shape = new Path2D();
    if (female) shape.arc(12, 12, 10.9, 0, Math.PI * 2);
    else shape.rect(2.2, 2.2, 19.6, 19.6);
    fill(c, shape, mix(colour, C.paper, 0.24));
    c.save(); c.clip(shape);
    bloom(c, 16, 15, 17, 12, colour, 0.85, 31);
    grain(c, shape, 0.28); c.restore();
    const cuts = new Path2D();
    for (let i = 0; i < 4; i++) {
      cuts.moveTo(4 + i * 3, 24);
      cuts.lineTo(25, 10 + i * 3);
    }
    hatch(c, shape, cuts, wash(C.ink, 0.48));
    line(c, shape, C.inkSoft);
    if (colour === C.dead || colour === C.machine) return;
    const loop = new Path2D();
    loop.ellipse(12, 12, 6.4, 3, -0.55, 0, Math.PI * 2);
    line(c, loop, C.inkSoft, 3.6);
    line(c, loop, C.paper, 1.65);
  }));
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 500, draw, 1.39);
  let focus = "all", trace = 1, reported = true;
  let description = "";
  const people = new Map([C.energy, C.ok, C.machine, C.dead].map(c => [c, marks(c)]));
  const family = segmented(row(host, "controls experiment-controls"), tr("追溯母系", "Trace"), [
    { label: tr("全家", "Whole family"), value: "all" },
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
      const size = r * 1.12;
      ctx.drawImage(people.get(color)![Number(female)], x - size, cy - size, size * 2, size * 2);
      name.split("\n").forEach((part, i) => label(ctx, part, x + offset, cy + r + 13 + i * 16, {
        align: "center", size: fs, weight: color === C.dead ? 400 : 600,
      }));
    }
    function branch(x: number, row: number, children: number[], color: string) {
      const fork = y(row + 1) - r - 13;
      ctx.strokeStyle = color;
      ctx.lineWidth = color === C.dead ? PEN.contour : PEN.emphasis;
      const path = new Path2D();
      path.moveTo(x, y(row)); path.lineTo(x, fork);
      for (const child of children) {
        path.moveTo(x, fork); path.lineTo(child, fork); path.lineTo(child, y(row + 1));
      }
      ctx.stroke(path);
      if (color !== C.dead) line(ctx, path, wash(C.inkSoft, 0.35), PEN.hairline);
      ctx.strokeStyle = color;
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
    branch(alice, 3, [alice], family);
    branch(queen, 4, [prince], green);

    person(root, 0, true, gold, tr("维多利亚女王", "Queen Victoria"));
    person(root, 1, true, gold, tr("女儿爱丽丝", "Alice"));
    person(alice, 2, true, gold, tr("维多利亚", "Victoria"));
    person(tsarina, 2, true, gold, tr("皇后亚历山德拉", "Alexandra"), -4);
    person(tsar, 2, false, C.machine, tr("尼古拉二世", "Nicholas II"));
    person(alice, 3, true, family, tr("爱丽丝", "Alice"));
    kids.forEach((x, i) => person(x, 3, i < 4, gold, ""));
    label(ctx, tr("四个女儿和阿列克谢", "4 daughters + Alexei"), kids[2], y(3) + r + 14, { align: "center", size: fs });
    person(queen, 4, true, green, tr("伊丽莎白", w < 300 ? "Elizabeth" : "Elizabeth II"));
    person(alice, 4, false, family, tr("菲利普", "Philip"));
    person(prince, 5, false, green, tr("查尔斯", "Charles"));

    // Pedigree and DNA sequence are different evidence. A reader exploring
    // the pedigree early should be able to trace it without seeing the result.
    if (focus === "charles" || reported || !el.closest(".classroom")) {
      // Distinguish all five children who inherited this DNA from the three tested in 1994.
      const x = w * 0.715, cy = y(4);
      ctx.strokeStyle = C.machine; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(alice + r + 6, cy); ctx.lineTo(x, cy); ctx.lineTo(x, y(3) + r + 29); ctx.stroke();
      ctx.setLineDash([]);
      const note = focus === "charles" ? tr("父亲带着这份 DNA\n却没传给查尔斯", "Philip carried this DNA\nbut did not pass it on")
        : tr("皇后和三个女儿\n与菲利普的序列吻合", "Tsarina + 3 daughters\nmatched Philip");
      ctx.fillStyle = mix(C.paper, focus === "charles" ? royal : family, 0.12);
      const box = Math.min(w * .55, 236);
      ctx.beginPath(); ctx.roundRect(x - box / 2, cy - 20, box, 46, 6); ctx.fill();
      note.split("\n").forEach((t, i) => label(ctx, t, x, cy + i * 17 - 6, { size: fs, weight: 600, align: "center", halo: false }));
    }
    const text = focus === "charles" ? tr("查尔斯的线粒体来自母亲伊丽莎白二世。", "Charles inherited his mitochondria from Elizabeth II.")
      : focus === "philip" ? tr("菲利普的外婆维多利亚和皇后亚历山德拉是姐妹。", "Philip’s grandmother Victoria and the Tsarina Alexandra were sisters.")
      : tr("沿着金线走，维多利亚女王的线粒体传到了两支后代。", "Queen Victoria’s mitochondrial line reaches both Philip and all five of the Tsarina’s children.");
    if (text !== description) out.textContent = description = text;
  }
  guide(el, (part, tick, previous) => {
    reported = part === 3;
    if (previous < 0) family.set(["all", "philip", "charles", "all"][part]);
    trace = tick / 100;
    draw();
  });
  animate(host, dt => {
    if (trace >= 1) return;
    trace = Math.min(1, trace + dt / (focus === "philip" ? 1.75 : 0.55));
    draw();
  });
  draw();
}
