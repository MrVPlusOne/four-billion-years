import "../sims/strand.css";
import { lang, tr } from "../i18n";
import { PLAN, type PlannedEpisode } from "./types";

const PART_NAMES = {
  zh: ["第一部 · 游戏规则", "第二部 · 细胞里的机器", "第三部 · 从一个细胞到一个身体", "第四部 · 学习、冲突与今天"],
  en: ["Part one · The rules of the game", "Part two · The machinery of a cell", "Part three · From one cell to a body", "Part four · Learning, conflict and today"],
};
const BONUS_PART = ["番外 · 往前看", "Bonus · Looking ahead"];

/** How an episode is named on the map: its number, or "bonus" for the one after the course. */
const mark = (p: PlannedEpisode) => (p.act === 5 ? tr("番外", "Bonus") : String(p.number));

/**
 * Threads that run through the course: each link joins an episode to a later
 * one that picks the thread up again. Shown as arcs when an episode is pointed at.
 */
const THREADS: { name: [string, string]; color: string; links: [number, number][] }[] = [
  { name: ["复制者和选择", "Replicators and selection"], color: "var(--accent)", links: [[1, 4], [1, 5], [1, 8], [1, 11], [1, 13], [1, 14]] },
  { name: ["搭便车与层级", "Free riders and levels"], color: "var(--act1)", links: [[1, 2], [2, 7], [7, 8], [2, 12], [11, 12], [12, 14]] },
  { name: ["扩散的极限", "The diffusion limit"], color: "var(--blue)", links: [[2, 6], [2, 9], [2, 10], [10, 14]] },
  { name: ["膜上的电池", "The membrane battery"], color: "var(--gold)", links: [[2, 3], [3, 7], [3, 10], [3, 11]] },
  { name: ["信息、形状和开关", "Information, shape and switches"], color: "var(--green)", links: [[4, 5], [5, 8], [6, 9], [4, 12], [4, 13], [6, 13], [4, 14], [5, 14], [13, 14]] },
];

/** A small line drawing of each episode's key object, centred on 0,0 in a 40×40 box. */
function icon(n: number): string {
  const s = `fill="none" stroke="var(--card)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  const f = `fill="var(--card)"`;
  const spikes = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4;
    return `M${(7 * Math.cos(a)).toFixed(1)} ${(7 * Math.sin(a)).toFixed(1)} L${(12 * Math.cos(a)).toFixed(1)} ${(12 * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const icons: Record<number, string> = {
    1: `<g ${s}><path d="M1 0C1 9-13 10-13 0S1-9 1 0ZM-10 1Q-10 4-7 4" /><circle cx="7" r="7" stroke-dasharray="3 2.5"/></g>`,
    2: `<path ${s} d="M-12 0C-13-15 11-17 12-1C13 15-11 17-12 0ZM-9 2Q-8 8-2 9"/><g ${f}><circle cx="-4" cy="-3" r="1.8"/><circle cx="4" cy="2" r="1.8"/><circle cx="-2" cy="5" r="1.8"/><circle cx="5" cy="-5" r="1.8"/></g>`,
    3: `<g ${s}><circle r="3"/><path d="M0-3C3-14 12-10 9-3Q8-8 3-2M2.6 1.5C13 5 5 14 0 10Q5 9 0 3M-2.6 1.5C-11 8-15-3-9-6Q-11-1-3-1"/></g>`,
    4: [0, 1, 2, 3].map((i) => `<rect x="${-13 + i * 6.8}" y="-5" width="5.6" height="10" rx="1.4" fill="var(--card)" opacity="${0.55 + i * 0.15}"/>`).join(""),
    5: `<path ${s} d="M-12 8C-12-4-2-12 4-6S2 6 8 4S12-8 6-11M-8 9Q-8-3 0-4"/>`,
    6: `<rect x="-12" y="-6" width="24" height="12" rx="6" ${s}/><circle cx="5.5" r="4" ${f}/>`,
    7: `<path ${s} d="M-13 0C-13-13 12-15 13 0C14 13-12 15-13 0ZM-3 2C-3-3 8-4 8 1C8 6-3 7-3 2ZM-10 0Q-10 4-6 5"/>`,
    8: `<g ${s}><circle r="10"/><path d="M-6-3 C-2-6 2 0 6-4 M-6 4 C-2 1 2 7 6 3"/></g>`,
    9: `<g ${s}><ellipse rx="13" ry="8"/><path d="M-6-7.5 V7.5 M0-8 V8 M6-7.5 V7.5"/></g>`,
    10: `<path ${s} d="M0 12V3Q-7 0-8-6Q-8-9-12-11M0 3Q7 1 8-6Q9-10 12-11M-8-6Q-5-7-4-12M8-6Q5-7 4-12"/>`,
    11: `<g ${s}><path d="M0 12 V0 M0 0 L-8-9 M0 0 L8-9"/><path d="M-11-7 L-7-11 M11-7 L7-11"/></g>`,
    12: `<g ${s}><circle r="7"/><path d="${spikes}"/></g>`,
    13: `<g ${s}><circle cx="-7" cy="7" r="3.5"/><circle cx="7" cy="7" r="3.5"/><path d="M-4.5 4.5L9-11Q9-7 1 0M4.5 4.5L-9-11Q-9-7-1 0"/></g>`,
    14: `<path ${f} d="M-2-13 Q-0.6-2.6 10-1 Q-0.6 0.6-2 11 Q-3.4 0.6-14-1 Q-3.4-2.6-2-13Z"/><circle cx="9" cy="-9" r="2" ${f}/><circle cx="12" cy="7" r="1.3" ${f}/>`,
  };
  return icons[n];
}

type Point = [number, number];
const MAIN = PLAN.filter((p) => p.act !== 5).length;

/** The finale uses the same beads and links, condensed to fit one phone screen. */
export function courseMap(available: Set<number>, done: Set<number>, finale = false): string {
  const title = tr("课程地图：十三集连成一条线，线的尽头之外还有一集番外", "Course map: thirteen episodes along one thread, and a bonus episode beyond its end");
  const hint = tr("指向一集，看看哪些想法在别处又出现了。", "Point to an episode to see where its ideas turn up again.");
  const makeSvg = (vertical: boolean) => {
    const compact = vertical && finale;
    const wideH = lang() === "zh" ? 445 : 488;
    const w = vertical ? 360 : 1000;
    // On phones the strand is the table of contents: each part gets a heading
    // above its first episode, so the rows open a little before each part.
    const partStarts = (i: number) => PLAN.slice(1, i + 1).filter((p, k) => p.act !== PLAN[k].act && p.act !== 5).length;
    const pts: Point[] = PLAN.map((_, i) => {
      if (!vertical) return i < MAIN ? [55 + i * 66, 200 + Math.sin(i * 0.85) * 28] : [944, 119];
      if (compact) return [87 + Math.sin(i * 0.84) * 7, 50 + i * 40 + (i === MAIN ? 35 : 0)];
      return [78 + Math.sin(i * 0.84) * 10, 104 + i * 86 + partStarts(i) * 44 + (i === MAIN ? 52 : 0)];
    });
    const h = vertical ? compact ? 640 : Math.ceil(pts[MAIN][1] + 72) : wideH;
    const radius = (i: number) => compact ? 10.5 + i * 0.21 : vertical ? 18 + i * 0.7 : 17 + i * 0.58;
    const [tx, ty] = pts[MAIN - 1];
    const [bx, by] = pts[MAIN];
    const br = radius(MAIN) + 7;
    const next = vertical ? `M${tx} ${ty} Q${bx} ${ty + 36} ${bx} ${by - br}` : `M${tx} ${ty} Q${bx - 34} ${ty} ${bx - br * 0.7} ${by + br * 0.7}`;
    // Only the active stop lights up. The printed disc itself stays matte.
    const id = `bead-${finale ? "end" : "home"}-${vertical ? "tall" : "wide"}`;
    let svg = `<defs>
      <radialGradient id="${id}-light">
        <stop offset=".45" stop-color="var(--gold)" stop-opacity=".62"/>
        <stop offset="1" stop-color="var(--gold)" stop-opacity="0"/>
      </radialGradient>
      <g id="${id}-print">
        <path fill="var(--ink)" opacity=".17" d="M-19 2C-16-1-12 3-7 1S-2-6 5-4Q10-2 16-10A19 19 0 0 1-19 2Z"/>
        <path stroke="var(--ink)" opacity=".38" fill="none" stroke-width=".75"
          d="M-15 7q1 4 9 8M-13 5q1 4 9 8M-10 5q1 3 7 6M9-13q6 4 6 8M8-10q4 2 5 7"/>
        <circle r="19.6" stroke="var(--ink)" stroke-opacity=".73" fill="none" stroke-width="1.1"/>
        <path fill="none" stroke="var(--paper)" stroke-opacity=".72" stroke-width=".8"
          d="M-17.5 0A17.5 17.5 0 0 1 15-9M17.5 0A17.5 17.5 0 0 1-15 9"/>
      </g>
    </defs>`;
    svg += strand(pts.slice(0, MAIN), radius, vertical, compact);
    svg += `<path class="cmap-future" d="${next}"/><circle class="cmap-bonus-ring" cx="${bx}" cy="${by}" r="${br}"/>`;
    for (const th of THREADS) {
      for (const [a, b] of th.links) {
        const [xa, ya] = pts[a - 1];
        const [xb, yb] = pts[b - 1];
        // Long connections run outside short ones. End at the bead centres so the
        // last few pixels stay hidden even under a larger selection ring.
        const lane = 47 - (b - a) * 3.3;
        const lift = Math.min(ya, yb) - 68 - (b - a) * 11;
        const d = vertical
          ? `M${xa} ${ya} C${lane} ${ya},${lane} ${ya},${lane} ${(ya + yb) / 2} S${lane} ${yb},${xb} ${yb}`
          : b > MAIN
            ? `M${xa} ${ya} C${xa} ${Math.max(0, lift)},${xb - 165} ${yb - 10},${xb} ${yb}`
            : `M${xa} ${ya} C${xa} ${lift},${xb} ${lift},${xb} ${yb}`;
        svg += `<path class="cmap-arc" data-a="${a}" data-b="${b}" d="${d}" stroke="${th.color}"/>`;
      }
    }
    // Mask the centre even when a link fades. Otherwise the helix cuts through the icon.
    svg += pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${radius(i) + 4}" fill="var(--paper)"/>`).join("");
    const l = lang();
    PLAN.forEach((p, i) => {
      const [x, y] = pts[i];
      const r = radius(i);
      const active = !finale && available.has(p.number);
      const state = done.has(p.number) ? "done" : available.has(p.number) ? "open" : "later";
      let label: string;
      let heading = "";
      if (vertical) {
        const left = compact ? 119 : 125;
        const lines = wrap(`${mark(p)} · ${p.title[l]}`, w - left - 4, compact ? 13 : 16);
        const lh = compact ? 16 : 19;
        const top = y + (compact ? 5 : -5) - (lines.length - 1) * lh / 2;
        label = lines.map((t, k) => `<text x="${left}" y="${top + k * lh}" class="cmap-title">${t}</text>`).join("");
        if (!compact) {
          const sub = wrap(p.line[l], w - left - 2, 13);
          const sy = top + (lines.length - 1) * lh + 20;
          label += sub.map((t, k) => `<text x="${left}" y="${sy + k * 16}" class="cmap-line cmap-sub">${t}</text>`).join("");
          // The whole row is the link, so a tap anywhere on it opens the episode.
          label += `<rect x="44" y="${y - 40}" width="316" height="84" fill="transparent"/>`;
          if (i === 0 || (p.act !== PLAN[i - 1].act && p.act !== 5)) {
            // The heading's own 12.5 px size: letter spacing makes up for wrap()'s narrow Latin estimate.
            const part = wrap(PART_NAMES[l][p.act - 1], w - left - 4, 12.5);
            const py = y - (i === 0 ? 42 : 52) - (part.length - 1) * 15;
            heading = part.map((t, k) => `<text x="${left}" y="${py + k * 15}" class="cmap-part">${t}</text>`).join("");
          }
        }
      } else {
        // Keep the two title rows below all the arcs. Numbers stay with the
        // titles so a reader can trace the linked episodes in the key.
        const bonus = i === MAIN;
        const lines = wrap(p.title[l], bonus ? 170 : 122, 15);
        const top = bonus ? 17 : (i % 2 ? wideH - 103 : 281);
        const left = bonus ? 989 : x;
        const align = bonus ? "end" : "middle";
        label = bonus ? "" : `<path class="cmap-tick" d="M${x} ${y + r + 4}V${top - 15}"/>`;
        label += `<text x="${left}" y="${top}" text-anchor="${align}" class="cmap-index">${mark(p)}</text>`;
        label += lines.map((t, k) => `<text x="${left}" y="${top + 19 + k * 18}" text-anchor="${align}" class="cmap-title">${t}</text>`).join("");
      }
      const bead = `<g transform="translate(${x} ${y})">
        <circle class="cmap-light" r="${r * 1.95}" fill="url(#${id}-light)" pointer-events="none"/>
        <circle class="cmap-halo" r="${r + 3}" fill="none" stroke="var(--act${p.act})"/>
        <circle class="cmap-bead" r="${r}" fill="var(--act${p.act})"/>
        <g transform="scale(${(r / 21).toFixed(3)})" pointer-events="none">
          <use href="#${id}-print"/>
          ${icon(p.number)}
        </g>
        ${done.has(p.number) ? `<g transform="translate(${r * 0.75} ${r * 0.75})"><circle r="8" fill="var(--paper)"/><path d="M-4 0l3 3 5-6" stroke="var(--ink)" stroke-width="2" fill="none"/></g>` : ""}
      </g>`;
      const inner = `<g class="cmap-st cmap-${state}" data-n="${p.number}">${bead}${label}</g>`;
      const aria = `${mark(p)} · ${p.title[l]}. ${p.line[l]}${done.has(p.number) ? tr(" · 看过", " · watched") : ""}`;
      svg += heading + (active ? `<a href="#/ep/${p.number}" class="cmap-link" aria-label="${aria}">${inner}</a>` : inner);
    });
    const start = tr("约 40 亿年前，一个会复制自己的分子", "4 billion years ago, a molecule that copies itself");
    const end = tr("今天，读着这行字的你", "today, you, reading this");
    const then = tr("然后呢？", "and then?");
    if (vertical) {
      svg += `<text x="10" y="20" class="cmap-line">${start}</text>
        <text x="125" y="${ty + (compact ? 37 : 77)}" class="cmap-line">${end}</text>`;
      if (!compact) svg += `<text x="125" y="${ty + 97}" class="cmap-line cmap-then">${then}</text>`;
    } else {
      svg += `<text x="10" y="${h - 8}" class="cmap-line">← ${start}</text>
        <text x="${tx + 26}" y="${h - 8}" text-anchor="end" class="cmap-line">${end} →</text>
        <text x="${tx + 47}" y="${ty + 13}" class="cmap-line cmap-then">${then}</text>`;
    }
    return `<svg class="${vertical ? "cmap-tall" : "cmap-wide"}" viewBox="0 0 ${w} ${h}" role="${finale ? "img" : "group"}" aria-label="${title}">${svg}</svg>`;
  };
  return `<div class="cmap" data-sel="0">${makeSvg(false)}${makeSvg(true)}${finale ? "" : `<div class="cmap-note" aria-live="polite">${hint}</div>`}</div>`;
}

function connections(n: number, threads = THREADS) {
  const linked = new Set(threads.flatMap((t) => t.links).filter(([a, b]) => a === n || b === n).map(([a, b]) => (a === n ? b : a)));
  return PLAN.filter((p) => linked.has(p.number));
}

/** Splits text into lines no wider than `maxW` pixels at `size` px (an estimate: CJK about 1em, Latin about 0.6em). */
function wrap(text: string, maxW: number, size: number): string[] {
  const width = (t: string) => [...t].reduce((w, c) => w + (/[\u3000-\u9fff\uff00-\uffef]/.test(c) ? size : size * 0.6), 0);
  if (width(text) <= maxW) return [text];
  const words = text.split(" ");
  if (words.length > 1) {
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (cur && width(next) > maxW) {
        lines.push(cur);
        cur = w;
      } else cur = next;
    }
    return [...lines, cur];
  }
  // No spaces (Chinese): split into equal parts.
  const chars = [...text];
  const per = Math.ceil(chars.length / Math.ceil(width(text) / maxW));
  return Array.from({ length: Math.ceil(chars.length / per) }, (_, k) => chars.slice(k * per, (k + 1) * per).join(""));
}

/** In each half turn one backbone comes forward, passing over the other.
 * The rungs widen towards the middle of the turn, then turn edge on. */
function strand(pts: Point[], radius: (i: number) => number, vertical: boolean, compact: boolean): string {
  let svg = "";
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1];
    const [dx, dy] = [pts[i][0] - x, pts[i][1] - y];
    // Fit each twist to the exposed length. Centre-to-centre curves hide
    // the widest parts behind the later, larger beads.
    const length = Math.hypot(dx, dy);
    const start = radius(i - 1) - 3;
    const span = length - start - radius(i) + 3;
    const height = compact ? 4.5 : vertical ? 12 : Math.min(10, span / 3.3);
    const point = (t: number, d: number) => {
      const u = (start + t * span) / length;
      return `${(x + dx * u - dy * d / length).toFixed(1)} ${(y + dy * u + dx * d / length).toFixed(1)}`;
    };
    const curve = (side: number) => {
      const d = height * side;
      return `M${point(0, 0)} C${point(0.21, d * 3.45)},${point(0.79, -d * 3.45)},${point(1, 0)}`;
    };
    let rungs = "";
    const count = compact ? 6 : vertical ? 16 : 10;
    for (let j = 1; j < count; j++) {
      const t = j / count;
      const d = 10.35 * t * (1 - t) * (1 - 2 * t) * height;
      const u = t * (0.63 + t * (1.11 - 0.74 * t));
      rungs += `M${point(u, d)}Q${point(u + 0.026, 0)} ${point(u, -d)}`;
    }
    const front = i % 2 ? 1 : -1;
    svg += `<g class="cmap-coil" data-join="${i + 1}">
      <path class="cmap-far" stroke="${front > 0 ? "var(--accent)" : "var(--ink-soft)"}" d="${curve(-front)}"/>
      <path class="cmap-rung" d="${rungs}"/>
      <path class="cmap-near" d="${curve(front)}"/>
      <path class="cmap-core" stroke="${front > 0 ? "var(--ink-soft)" : "var(--accent)"}" d="${curve(front)}"/>
    </g>`;
  }
  return svg;
}

/** On the wide map, pointing at an episode shows its connections and a key below. */
export function wireMap(root: HTMLElement): void {
  const map = root.querySelector<HTMLElement>(".cmap");
  if (!map) return;
  const note = map.querySelector<HTMLElement>(".cmap-note")!;
  const hint = note.innerHTML;
  const select = (n: number) => {
    if (map.dataset.sel === String(n)) return;
    map.dataset.sel = String(n);
    const p = PLAN[n - 1];
    const l = lang();
    const linked = new Set(connections(n).map((q) => q.number));
    const key = THREADS.map((t) => {
      const refs = connections(n, [t]).map(mark);
      return refs.length ? `<span><i style="background:${t.color}"></i>${t.name[l === "zh" ? 0 : 1]} · ${refs.join(", ")}</span>` : "";
    }).join("");
    note.innerHTML = p ? `<b>${mark(p)} · ${p.title[l]}</b>　${p.line[l]}<div>${key}</div>` : hint;
    map.querySelectorAll<SVGPathElement>(".cmap-arc").forEach((path) =>
      path.classList.toggle("on", Number(path.dataset.a) === n || Number(path.dataset.b) === n));
    map.querySelectorAll<SVGGElement>(".cmap-st").forEach((g) => {
      g.classList.toggle("sel", Number(g.dataset.n) === n);
      g.classList.toggle("linked", linked.has(Number(g.dataset.n)));
    });
    map.classList.toggle("has-sel", n > 0);
  };
  // A tap always opens the episode. The connection arcs only follow a mouse or
  // the keyboard on the wide map; the phone strand is a plain table of contents.
  let touch = false;
  const narrow = matchMedia("(max-width: 795px)");
  map.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse"));
  map.addEventListener("keydown", () => (touch = false));
  map.querySelectorAll<SVGElement>(".cmap-wide .cmap-link").forEach((link) => {
    const n = Number(link.querySelector<SVGGElement>(".cmap-st")!.dataset.n);
    link.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && select(n));
    link.addEventListener("focus", () => !touch && !narrow.matches && select(n));
  });
  map.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && select(0));
  map.addEventListener("click", (e) => !(e.target as Element).closest(".cmap-link") && select(0));
  map.addEventListener("focusout", (e) => {
    if (!touch && !map.contains(e.relatedTarget as Node | null)) select(0);
  });
}

/**
 * The course-wide episode menu on episode pages: every episode by part, with
 * the one being read marked, so a reader can jump straight to another.
 * `started` are episodes with a saved reading place that aren't finished.
 */
export function episodeMenu(current: number, available: Set<number>, done: Set<number>, started: Set<number>): string {
  const l = lang();
  const parts = [1, 2, 3, 4, 5].map((a) => {
    const items = PLAN.filter((p) => p.act === a)
      .map((p) => {
        const state =
          p.number === current
            ? `<span class="mi-state here">${tr("正在看", "reading")}</span>`
            : done.has(p.number)
              ? `<span class="mi-state done">${tr("看过", "watched")}</span>`
              : started.has(p.number)
                ? `<span class="mi-state">${tr("看到一半", "part read")}</span>`
                : "";
        const body = `<span class="el-num act${p.act}">${p.act === 5 ? "✦" : p.number}</span><span class="mi-title">${p.title[l]}</span><span class="mi-line">${p.line[l]}</span>${state}`;
        if (!available.has(p.number)) return `<li class="later">${body}</li>`;
        return `<li><a href="#/ep/${p.number}"${p.number === current ? ' aria-current="page"' : ""}>${body}</a></li>`;
      })
      .join("");
    return `<div class="mi-part">${a === 5 ? BONUS_PART[l === "zh" ? 0 : 1] : PART_NAMES[l][a - 1]}</div><ol>${items}</ol>`;
  });
  return parts.join("");
}

export function episodeList(available: Set<number>, done: Set<number>): string {
  const l = lang();
  const acts = [1, 2, 3, 4, 5] as const;
  return acts
    .map((a) => {
      const items = PLAN.filter((p) => p.act === a)
        .map((p) => {
          const state = done.has(p.number) ? `<span class="el-state done">${tr("看过", "watched")}</span>` : available.has(p.number) ? `<span class="el-state open">${tr("可以看", "ready")}</span>` : `<span class="el-state">${tr("制作中", "in the works")}</span>`;
          const body = `<span class="el-num act${p.act}">${p.act === 5 ? "✦" : p.number}</span><span class="el-title">${p.title[l]}</span><span class="el-line">${p.line[l]}</span>${state}`;
          return available.has(p.number) ? `<li><a href="#/ep/${p.number}">${body}</a></li>` : `<li class="later">${body}</li>`;
        })
        .join("");
      return `<div class="el-act"><div class="el-act-name">${a === 5 ? BONUS_PART[l === "zh" ? 0 : 1] : PART_NAMES[l][a - 1]}</div><ol>${items}</ol></div>`;
    })
    .join("");
}
