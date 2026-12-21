import { tr } from "../i18n";
import { arrow, C, easeInOut as ease, label, mix, wash } from "./lib";
import { bloom, disc, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { height, middle, title, type Parts } from "./electronenergy-art";
import { flashes, machines, type waterSplitters } from "./electronenergy-model";

type Splitters = ReturnType<typeof waterSplitters>;

// The four sectors on one dial reappear in the 20 × 12 field of machines.
function dial(c: Pen, x: number, y: number, r: number, progress: number) {
  dot(c, x, y, r, C.paper);
  c.strokeStyle = C.inkSoft; c.lineWidth = 1; c.stroke();
  if (!progress) return;
  c.beginPath(); c.moveTo(x, y);
  c.arc(x, y, r - 0.85, -Math.PI / 2, (progress - 1) * Math.PI / 2);
  c.fillStyle = C.energy; c.fill();
}

function leafPlate() {
  return plate(158, 173, c => {
    const leaf = new Path2D("M21 148C5 95 19 59 62 37C86 24 124 28 145 7C135 50 157 92 106 127Q73 151 21 148Z");
    const deep = mix(C.ok, C.ink, 0.51);
    const sun = mix(C.energy, C.paper, 0.65);
    fill(c, leaf, mix(C.ok, C.paper, 0.35));
    c.save(); c.clip(leaf);
    bloom(c, 55, 56, 75, 49, C.energy, 0.44, 37);
    bloom(c, 104, 71, 51, 67, C.ok, 0.86, 12);
    bloom(c, 60, 129, 78, 40, deep, 0.83, 23);
    fill(c, "M21 148Q93 95 145 7L170 167H15Z", wash(C.ink, 0.2));
    grain(c, leaf, 0.88);
    for (let i = 1; i <= 10; i++) {
      const t = i / 11, x = 21 + 144 * t - 20 * t * t, y = 148 - 106 * t - 35 * t * t;
      for (const side of [-1, 1]) {
        const vein = new Path2D();
        vein.moveTo(x, y);
        vein.quadraticCurveTo(x + 14 + 24 * side, y - 18 + 18 * side, x + 32 + 34 * side, y - 54 + 32 * side);
        line(c, vein, deep, 1.8); line(c, vein, sun, 0.85);
        for (let j = 1; j <= 12; j++) {
          const u = j / 13;
          const px = x + u * (28 + 48 * side) + u * u * (4 - 14 * side);
          const py = y + u * (-36 + 36 * side) + u * u * (-18 - 4 * side);
          line(c, `M${px} ${py}q${-side * 3} -4 ${-side * 4} -7`, wash(C.paper, 0.56), 0.65);
        }
      }
    }
    c.restore(); line(c, leaf, deep, 1.4);
    line(c, "M6 159Q88 101 145 7", deep, 4);
    line(c, "M6 159Q88 101 145 7", sun, 2.1);
    dot(c, 85, 90, 11, wash(C.paper, 0.7));
    c.strokeStyle = C.paper; c.lineWidth = 4; c.stroke();
    c.strokeStyle = C.ink; c.lineWidth = 1.3; c.stroke();
  });
}

export function flashArt(c: Pen, a: Parts) {
  const blue = disc(C.electron);
  const pair = plate(50, 28, p => {
    for (const x of [14, 36]) {
      p.drawImage(blue, x - 12, 2, 24, 24);
      label(p, tr("O", "O"), x, 14, { ...title, color: C.card });
    }
  });
  const tiny = Array.from({ length: 5 }, (_, i) => plate(16, 14, p => {
    if (i < 4) dial(p, 8, 7, 5.2, i);
    else {
      dot(p, 4.7, 7, 3.85, C.electron);
      dot(p, 11.3, 7, 3.85, C.electron);
      line(p, "M8 4V10", C.paper, 0.85);
    }
  }));
  const single = plate(340, height, p => {
    p.drawImage(leafPlate(), 5, 35, 158, 173);
    p.setLineDash([3, 4]); line(p, "M102 122L211 60M100 132L213 188", C.machine, 1.1); p.setLineDash([]);
    p.drawImage(a.splitter, 171, 52, 144, 144);
    p.drawImage(a.chlorophyll, 145, 10, 48, 39);
    label(p, tr("第一处叶绿素", "Chlorophyll 1"), 202, 28, { weight: 600, halo: false });
    label(p, tr("一台拆水机器", "One water splitter"), 78, 21, title);
    arrow(p, 212, 78, 182, 47, C.inkSoft);
    line(p, "M12 219H328", C.line, 1.2);
    for (let i = 0; i < 4; i++) {
      const x = 47 + 82 * i;
      if (i < 3) arrow(p, x + 27, 263, x + 55, 263, C.machine, 1.25);
      label(p, tr(`第 ${i + 1} 闪`, `Flash ${i + 1}`), x, 300, middle);
    }
  });

  function one(m: Splitters, t: number) {
    const n = m.oxygen.length;
    c.drawImage(single, 0, 0, 340, height);
    const sent = n ? ease(t * 2.15) : 0;
    const refill = n ? ease((t - 0.32) / 0.58) : 0;
    c.drawImage(a.electron, 158 + 11 * sent, 18 - 43 * sent, 22, 22);
    if (refill) c.drawImage(a.electron, 207 - 49 * refill, 73 - 55 * refill, 22, 22);
    if (n && t < 0.48) {
      const s = ease(t / 0.48);
      c.globalAlpha = 1 - s;
      c.translate(32 * s, 11 * s);
      line(c, "M118 10L138 17M116 16L136 23M114 22L134 29", C.energy, 2.5);
      c.translate(-32 * s, -11 * s); c.globalAlpha = 1;
    }
    const progress = n ? n - 1 + ease((t - 0.35) / 0.65) : 0;
    for (let i = 0; i < 4; i++) {
      const angle = (i - 1) * Math.PI / 2;
      const x = 243 + Math.cos(angle) * 45, y = 124 + Math.sin(angle) * 45;
      dot(c, x, y, 11, i < progress ? C.energy : C.paper);
      c.strokeStyle = C.inkSoft; c.lineWidth = 1.3; c.stroke();
      label(c, String(i + 1), x, y, title);
    }
    if (m.released[0] && t > 0.7) c.drawImage(pair, 218, 110 + 8 * (1 - ease((t - 0.7) / 0.3)), 50, 28);
    else label(c, `${Math.floor(progress)} / 4`, 243, 124, { ...title, size: 16 });
    label(c, tr("这里只数拆水这四步，另一处叶绿素也要见光。", "Only water splitting is counted. Site 2 still needs light."), 170, 337, middle);
    for (let i = 0; i < 4; i++) {
      const x = 47 + 82 * i;
      if (i >= n) {
        c.setLineDash([3, 4]); dot(c, x, 263, 19, C.paper);
        c.strokeStyle = C.dead; c.stroke(); c.setLineDash([]);
        label(c, tr("？", "?"), x, 263, title);
        continue;
      }
      if (m.oxygen[i]) {
        if (t >= 0.7) c.drawImage(pair, x - 25, 249, 50, 28);
      } else dial(c, x, 263, 19, i === n - 1 ? progress : i + 1);
      label(c, m.oxygen[i] ? tr("放氧", "O₂ out") : tr("还没放氧", "No O₂"), x, 233, { ...middle, weight: 600 });
    }
  }

  const grid = plate(340, height, p => {
    label(p, tr(`${machines} 台拆水机器`, `${machines} water splitters`), 12, 17, { ...title, align: "left" });
    p.drawImage(tiny[3], 12, 183, 16, 14);
    label(p, tr("已走三步", "Three steps"), 32, 190, { halo: false });
    p.drawImage(tiny[4], 172, 183, 16, 14);
    label(p, tr("刚放出一分子氧气", "Just released O₂"), 192, 190, { halo: false });
    line(p, "M12 204H328M12 320H328", C.line, 1.3);
    for (let i = 0; i < flashes; i++) label(p, String(i + 1), 20 + 20 * i, 334, middle);
  });
  const field = plate(320, 146, () => {});
  let last: Splitters | undefined, drawn = -1;
  function many(m: Splitters, misses: boolean, t: number) {
    const n = m.oxygen.length;
    if (m !== last || n !== drawn) {
      const p = field.getContext("2d")!;
      p.clearRect(0, 0, 320, 146);
      for (let i = 0; i < machines; i++) {
        p.drawImage(tiny[m.released[i] ? 4 : m.step[i]], 16 * (i % 20), 12 * Math.floor(i / 20), 16, 14);
      }
      last = m; drawn = n;
    }
    c.drawImage(grid, 0, 0, 340, height);
    c.drawImage(field, 10, 33, 320, 146);
    const current = n ? m.oxygen[n - 1] : "–";
    label(c, tr(`这次放出 ${current} 个 O₂`, `O₂ this flash  ${current}`), 328, 17, { ...title, align: "right" });
    if (n && t < 1) {
      c.globalAlpha = 1 - t;
      line(c, "M14 30H326", C.energy, 2.5); c.globalAlpha = 1;
    }
    label(c, tr("每闪放氧数", "O₂ per flash"), 12, 220, { ...title, align: "left" });
    const key = misses ? tr("虚框里是每台都跟上时的峰", "Outlines show perfect sync")
      : n ? tr(`第 ${n} 闪`, `Flash ${n}`) : tr("横轴是闪光的次数", "Flash number below");
    label(c, key, 327, 220, { align: "right", halo: false });
    // Only draw the distance once both peaks have actually appeared.
    const first = m.oxygen.indexOf(machines) + 1;
    const second = m.oxygen.indexOf(machines, first) + 1;
    if (second && (n > second || t === 1)) {
      const left = first * 20, right = second * 20;
      arrow(c, (left + right) / 2, 276, left + 9, 276, C.inkSoft, 1.2);
      arrow(c, (left + right) / 2, 276, right - 9, 276, C.inkSoft, 1.2);
      label(c, tr(`隔 ${second - first} 闪`, `${second - first} apart`), (left + right) / 2, 263, { ...middle, weight: 600 });
    }
    for (let i = 0; i < n; i++) {
      const x = 20 + 20 * i, v = m.oxygen[i];
      const bar = v * 72 / machines * (i === n - 1 ? ease(t) : 1);
      if (misses && m.synchronous[i]) {
        c.setLineDash([3, 3]); c.strokeStyle = C.inkSoft; c.lineWidth = 1;
        c.strokeRect(x - 8, 248, 16, 72); c.setLineDash([]);
      }
      if (v) {
        c.fillStyle = C.electron; c.fillRect(x - 6, 320 - bar, 12, bar);
        for (let k = 5; k < bar; k += 4) {
          c.beginPath(); c.moveTo(x - 5, 324 - k); c.lineTo(x + 5, 320 - k);
          c.strokeStyle = wash(C.paper, 0.47); c.lineWidth = 0.7; c.stroke();
        }
        if (bar > 20) label(c, String(v), x, 310 - bar, { ...middle, weight: 600, halo: C.paper });
      } else dot(c, x, 317, 1.9, C.machine);
    }
    if (n) {
      c.fillStyle = C.ink; c.fillRect(20 * n - 7, 343, 14, 2);
    }
  }
  return { one, many };
}
