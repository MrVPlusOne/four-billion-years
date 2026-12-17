import { PLAN } from "./types";

const ACT_NAMES: Record<number, string> = { 1: "游戏规则", 2: "细胞里的机器", 3: "从一个细胞到一个身体", 4: "学习、冲突与今天" };

/** The course map: when (x, billions of years ago) and at what scale (y) each episode lives. */
export function courseMap(available: Set<number>, done: Set<number>): string {
  const W = 560;
  const H = 300;
  const L = 72;
  const R = 540;
  const T = 20;
  const B = 250;
  const X = (ago: number) => L + (1 - Math.sqrt(ago / 4.4)) * (R - L);
  const Y = (scale: number) => B - (scale / 5) * (B - T);
  const scales = ["分子", "膜", "细胞", "组织", "身体", "种群"];
  const ticks: [number, string][] = [
    [4, "40亿年前"],
    [2, "20亿"],
    [1, "10亿"],
    [0.5, "5亿"],
    [0.1, "1亿"],
    [0, "今天"],
  ];
  const path = PLAN.map((p, i) => `${i ? "L" : "M"}${X(p.ago).toFixed(1)} ${Y(p.scale).toFixed(1)}`).join(" ");
  const dots = PLAN.map((p) => {
    const cls = done.has(p.number) ? "m-done" : available.has(p.number) ? "m-open" : "m-later";
    const inner = `<circle cx="${X(p.ago)}" cy="${Y(p.scale)}" r="11" class="m-dot ${cls}" style="--c: var(--act${p.act})"/><text x="${X(p.ago)}" y="${Y(p.scale) + 4}" class="m-num">${p.number}</text><title>第 ${p.number} 集 · ${p.title}：${p.line}</title>`;
    return available.has(p.number) ? `<a href="#/ep/${p.number}">${inner}</a>` : `<g>${inner}</g>`;
  }).join("");
  return `<svg class="course-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="课程地图：横轴是时间，纵轴是尺度">
  <g class="m-axis">
    <line x1="${L}" y1="${T}" x2="${L}" y2="${B}"/><line x1="${L}" y1="${B}" x2="${R}" y2="${B}"/>
  </g>
  ${scales.map((s, i) => `<text x="${L - 8}" y="${Y(i) + 4}" class="m-label" text-anchor="end">${s}</text>`).join("")}
  ${ticks.map(([a, s]) => `<line x1="${X(a)}" y1="${B}" x2="${X(a)}" y2="${B + 4}" class="m-tick"/><text x="${X(a)}" y="${B + 18}" class="m-label" text-anchor="middle">${s}</text>`).join("")}
  <text x="${R}" y="${B + 36}" class="m-label m-faint" text-anchor="end">时间（越往右越近）　位置是示意</text>
  <path d="${path}" class="m-path"/>
  ${dots}
</svg>`;
}

export function episodeList(available: Set<number>, done: Set<number>): string {
  const acts = [1, 2, 3, 4] as const;
  return acts
    .map((a) => {
      const items = PLAN.filter((p) => p.act === a)
        .map((p) => {
          const state = done.has(p.number) ? `<span class="el-state done">看过</span>` : available.has(p.number) ? `<span class="el-state open">可以看</span>` : `<span class="el-state">制作中</span>`;
          const body = `<span class="el-num act${p.act}">${p.number}</span><span class="el-title">${p.title}</span><span class="el-line">${p.line}</span>${state}`;
          return available.has(p.number) ? `<li><a href="#/ep/${p.number}">${body}</a></li>` : `<li class="later">${body}</li>`;
        })
        .join("");
      return `<div class="el-act"><div class="el-act-name">第${"一二三四"[a - 1]}部 · ${ACT_NAMES[a]}</div><ol>${items}</ol></div>`;
    })
    .join("");
}
