import { lang, tr } from "../i18n";
import { PLAN } from "./types";

const PART_NAMES = {
  zh: ["第一部 · 游戏规则", "第二部 · 细胞里的机器", "第三部 · 从一个细胞到一个身体", "第四部 · 学习、冲突与今天"],
  en: ["Part one · The rules of the game", "Part two · The machinery of a cell", "Part three · From one cell to a body", "Part four · Learning, conflict and today"],
};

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
  const scales = lang() === "zh" ? ["分子", "膜", "细胞", "组织", "身体", "种群"] : ["molecule", "membrane", "cell", "tissue", "body", "population"];
  const ticks: [number, string][] = [
    [4, tr("40亿年前", "4 billion years ago")],
    [2, tr("20亿", "2 bn")],
    [1, tr("10亿", "1 bn")],
    [0.5, tr("5亿", "500 m")],
    [0.1, tr("1亿", "100 m")],
    [0, tr("今天", "today")],
  ];
  const path = PLAN.map((p, i) => `${i ? "L" : "M"}${X(p.ago).toFixed(1)} ${Y(p.scale).toFixed(1)}`).join(" ");
  const dots = PLAN.map((p) => {
    const cls = done.has(p.number) ? "m-done" : available.has(p.number) ? "m-open" : "m-later";
    const inner = `<circle cx="${X(p.ago)}" cy="${Y(p.scale)}" r="11" class="m-dot ${cls}" style="--c: var(--act${p.act})"/><text x="${X(p.ago)}" y="${Y(p.scale) + 4}" class="m-num">${p.number}</text><title>${tr(`第 ${p.number} 集 · ${p.title.zh}：${p.line.zh}`, `Episode ${p.number} · ${p.title.en}: ${p.line.en}`)}</title>`;
    return available.has(p.number) ? `<a href="#/ep/${p.number}">${inner}</a>` : `<g>${inner}</g>`;
  }).join("");
  return `<svg class="course-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr("课程地图：横轴是时间，纵轴是尺度", "Course map: time across, scale up the side")}">
  <g class="m-axis">
    <line x1="${L}" y1="${T}" x2="${L}" y2="${B}"/><line x1="${L}" y1="${B}" x2="${R}" y2="${B}"/>
  </g>
  ${scales.map((s, i) => `<text x="${L - 8}" y="${Y(i) + 4}" class="m-label" text-anchor="end">${s}</text>`).join("")}
  ${ticks.map(([a, s]) => `<line x1="${X(a)}" y1="${B}" x2="${X(a)}" y2="${B + 4}" class="m-tick"/><text x="${X(a)}" y="${B + 18}" class="m-label" text-anchor="middle">${s}</text>`).join("")}
  <text x="${R}" y="${B + 36}" class="m-label m-faint" text-anchor="end">${tr("时间（越往右越近）　位置是示意", "time (later to the right) · positions are rough")}</text>
  <path d="${path}" class="m-path"/>
  ${dots}
</svg>`;
}

export function episodeList(available: Set<number>, done: Set<number>): string {
  const l = lang();
  const acts = [1, 2, 3, 4] as const;
  return acts
    .map((a) => {
      const items = PLAN.filter((p) => p.act === a)
        .map((p) => {
          const state = done.has(p.number) ? `<span class="el-state done">${tr("看过", "watched")}</span>` : available.has(p.number) ? `<span class="el-state open">${tr("可以看", "ready")}</span>` : `<span class="el-state">${tr("制作中", "in the works")}</span>`;
          const body = `<span class="el-num act${p.act}">${p.number}</span><span class="el-title">${p.title[l]}</span><span class="el-line">${p.line[l]}</span>${state}`;
          return available.has(p.number) ? `<li><a href="#/ep/${p.number}">${body}</a></li>` : `<li class="later">${body}</li>`;
        })
        .join("");
      return `<div class="el-act"><div class="el-act-name">${PART_NAMES[l][a - 1]}</div><ol>${items}</ol></div>`;
    })
    .join("");
}
