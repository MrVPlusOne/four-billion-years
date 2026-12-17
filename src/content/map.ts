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
  { name: ["复制者和选择", "Replicators and selection"], color: "#c2562b", links: [[1, 4], [1, 5], [1, 8], [1, 11], [1, 13], [1, 14]] },
  { name: ["搭便车与层级", "Free riders and levels"], color: "#7b5ea7", links: [[1, 2], [2, 7], [7, 8], [2, 12], [11, 12], [12, 14]] },
  { name: ["扩散的极限", "The diffusion limit"], color: "#2f6db5", links: [[2, 6], [2, 9], [2, 10], [10, 14]] },
  { name: ["膜上的电池", "The membrane battery"], color: "#b88a1e", links: [[2, 3], [3, 7], [3, 10], [3, 11]] },
  { name: ["信息、形状和开关", "Information, shape and switches"], color: "#3d8b5a", links: [[4, 5], [5, 8], [6, 9], [4, 12], [4, 13], [6, 13], [5, 14], [13, 14]] },
];

/** A small line drawing of each episode's key object, centred on 0,0 in a 40×40 box. */
function icon(n: number): string {
  const s = `fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
  const f = `fill="#fff"`;
  const spikes = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4;
    return `M${(7 * Math.cos(a)).toFixed(1)} ${(7 * Math.sin(a)).toFixed(1)} L${(12 * Math.cos(a)).toFixed(1)} ${(12 * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const icons: Record<number, string> = {
    1: `<g ${s}><circle cx="-6" r="7"/><circle cx="7" r="7" stroke-dasharray="3 2.5"/></g>`,
    2: `<circle r="12" ${s}/><g ${f}><circle cx="-4" cy="-3" r="1.8"/><circle cx="4" cy="2" r="1.8"/><circle cx="-2" cy="5" r="1.8"/><circle cx="5" cy="-5" r="1.8"/></g>`,
    3: `<g ${s}><circle r="3"/><path d="M0-3 C4-12 10-8 9-3 M2.6 1.5 C10 4 7 11 2 10 M-2.6 1.5 C-9 7-13 1-10-3"/></g>`,
    4: [0, 1, 2, 3].map((i) => `<rect x="${-13 + i * 6.8}" y="-5" width="5.6" height="10" rx="1.4" fill="#fff" opacity="${0.55 + i * 0.15}"/>`).join(""),
    5: `<path ${s} d="M-12 8 C-12-4-2-12 4-6 S2 6 8 4 S12-8 6-11"/>`,
    6: `<rect x="-12" y="-6" width="24" height="12" rx="6" ${s}/><circle cx="5.5" r="4" ${f}/>`,
    7: `<g ${s}><ellipse rx="13" ry="10"/><ellipse cx="3" cy="2" rx="5" ry="3"/></g>`,
    8: `<g ${s}><circle r="10"/><path d="M-6-3 C-2-6 2 0 6-4 M-6 4 C-2 1 2 7 6 3"/></g>`,
    9: `<g ${s}><ellipse rx="13" ry="8"/><path d="M-6-7.5 V7.5 M0-8 V8 M6-7.5 V7.5"/></g>`,
    10: `<path ${s} d="M0 12 V2 M0 2 L-8-6 M0 2 L8-6 M-8-6 L-12-12 M-8-6 L-4-12 M8-6 L4-12 M8-6 L12-12"/>`,
    11: `<g ${s}><path d="M0 12 V0 M0 0 L-8-9 M0 0 L8-9"/><path d="M-11-7 L-7-11 M11-7 L7-11"/></g>`,
    12: `<g ${s}><circle r="7"/><path d="${spikes}"/></g>`,
    13: `<g ${s}><circle cx="-7" cy="7" r="3.5"/><circle cx="7" cy="7" r="3.5"/><path d="M-4.5 4.5 L9-11 M4.5 4.5 L-9-11"/></g>`,
    14: `<path ${f} d="M-2-13 Q-0.6-2.6 10-1 Q-0.6 0.6-2 11 Q-3.4 0.6-14-1 Q-3.4-2.6-2-13Z"/><circle cx="9" cy="-9" r="2" ${f}/><circle cx="12" cy="7" r="1.3" ${f}/>`,
  };
  return icons[n];
}

type Point = [number, number];

/** The course's own episodes, on the strand; the bonus episode lies beyond its end. */
const MAIN = PLAN.filter((p) => p.act !== 5).length;
/**
 * The wide map's height and the baselines of its two staggered rows of titles,
 * per language: English titles wrap onto more lines.
 */
const WIDE = { zh: { h: 390, rows: [290, 334] }, en: { h: 440, rows: [290, 358] } };
const TALL_H = 66 + (MAIN - 1) * 92 + 150 + 70;

/**
 * The course map: the episodes as beads on one twisting strand, from a
 * molecule four billion years ago to the reader today; the beads grow along
 * the way. Past today a dotted line runs on to the bonus episode. Pointing at
 * (or tapping) an episode lights up arcs to the episodes it shares a thread
 * with. Two layouts: across for wide screens, down for phones.
 */
export function courseMap(available: Set<number>, done: Set<number>): string {
  const wideH = WIDE[lang()].h;
  const wide = layout(1000, wideH, (i) => (i < MAIN ? [50 + (i / (MAIN - 1)) * 800, 200 + Math.sin(i * 0.85) * 30] : [950, 110]), false);
  const tall = layout(360, TALL_H, (i) => (i < MAIN ? [74 + Math.sin(i * 0.9) * 14, 66 + i * 92] : [92, 66 + (MAIN - 1) * 92 + 150]), true);
  const aria = tr("课程地图：十三集连成一条线，线的尽头之外还有一集番外", "Course map: thirteen episodes along one thread, and a bonus episode beyond its end");
  return `<div class="cmap" data-sel="0">
  <svg class="cmap-wide" viewBox="0 0 1000 ${wideH}" role="img" aria-label="${aria}">${wide(available, done)}</svg>
  <svg class="cmap-tall" viewBox="0 0 360 ${TALL_H}" role="img" aria-label="${aria}">${tall(available, done)}</svg>
  <div class="cmap-note">${tr("指向一集（手机上点一下），看它和哪几集连在一起。", "Point at an episode (tap on a phone) to see which episodes it connects with.")}</div>
</div>`;
}

function layout(W: number, H: number, at: (i: number) => Point, vertical: boolean) {
  return (available: Set<number>, done: Set<number>) => {
    const l = lang();
    const pts = PLAN.map((_, i) => at(i));
    const radius = (i: number) => (vertical ? 15 + i * 0.9 : 14 + i * 1.6);
    const today = pts[MAIN - 1];
    let out = strand(pts.slice(0, MAIN), vertical);
    // Beyond today, a dotted line to the bonus episode.
    for (const [k, [bx, by]] of pts.slice(MAIN).entries()) {
      const [ax, ay] = pts[MAIN + k - 1];
      const ra = radius(MAIN + k - 1);
      const rb = radius(MAIN + k) + 8;
      const d = vertical
        ? `M${ax} ${ay + ra} C ${ax} ${ay + 70}, ${bx} ${by - 80}, ${bx} ${by - rb}`
        : `M${ax + ra} ${ay} C ${ax + 50} ${ay}, ${bx - 40} ${by + 40}, ${bx - rb * 0.7} ${by + rb * 0.7}`;
      out += `<path class="cmap-future" d="${d}"/><circle class="cmap-bonus-ring" cx="${bx}" cy="${by}" r="${rb}"/>`;
    }
    // Arcs, hidden until an episode is selected.
    const pos = (n: number) => pts[n - 1];
    for (const th of THREADS) {
      for (const [a, b] of th.links) {
        const [xa, ya] = pos(a);
        const [xb, yb] = pos(b);
        const d = vertical
          ? (() => {
              const bulge = Math.min(64, 18 + (b - a) * 6);
              return `M${xa - radius(a - 1)} ${ya} C ${xa - bulge - 20} ${ya}, ${xb - bulge - 20} ${yb}, ${xb - radius(b - 1)} ${yb}`;
            })()
          : b > MAIN
            ? // Into the bonus bead from its left, clear of its title.
              `M${xa} ${ya - radius(a - 1)} C ${xa} ${ya - 40 - (b - a) * 6}, ${xb - 160} ${yb}, ${xb - radius(b - 1)} ${yb}`
            : (() => {
                const lift = 24 + (b - a) * 10;
                return `M${xa} ${ya - radius(a - 1)} C ${xa} ${ya - lift * 1.3}, ${xb} ${yb - lift * 1.3}, ${xb} ${yb - radius(b - 1)}`;
              })();
        out += `<path class="cmap-arc" data-a="${a}" data-b="${b}" d="${d}" stroke="${th.color}"><title>${th.name[l === "zh" ? 0 : 1]}</title></path>`;
      }
    }
    PLAN.forEach((p, i) => {
      const [x, y] = pts[i];
      const r = radius(i);
      const state = done.has(p.number) ? "done" : available.has(p.number) ? "open" : "later";
      let label: string;
      if (vertical) {
        // Phone: number and title beside the bead (wrapped if long), the one-liner under it.
        const lines = wrap(`${mark(p)} · ${p.title[l]}`, W - (x + r + 22), 16);
        const tx = x + r + 14;
        const ty = y - 3 - (lines.length - 1) * 9;
        const sub = wrap(p.line[l], W - tx - 4, 11.5).slice(0, 2);
        const sy = ty + (lines.length - 1) * 19 + 19;
        label =
          lines.map((t, k) => `<text x="${tx}" y="${ty + k * 19}" class="cmap-title">${t}</text>`).join("") +
          sub.map((t, k) => `<text x="${tx}" y="${sy + k * 15}" class="cmap-line">${t}</text>`).join("");
      } else {
        // Wide: titles only, all below the strand in two staggered rows, so the
        // arcs above never cross them; the one-liner shows in the note when
        // pointed at. The bonus episode's title sits above it, clear of the rows.
        const bonus = i >= MAIN;
        const up = bonus;
        const lines = bonus ? [mark(p), ...wrap(p.title[l], 150, 15)] : wrap(p.title[l], l === "zh" ? 110 : 130, 15);
        const ty = up ? y - r - 22 - (lines.length - 1) * 18 : WIDE[l].rows[i % 2];
        const anchor = bonus ? "end" : i === 0 ? "start" : "middle";
        const tx = bonus ? x + r + 8 : i === 0 ? x - r : x;
        label = lines.map((t, k) => `<text x="${tx}" y="${ty + k * 18}" text-anchor="${anchor}" class="cmap-title">${t}</text>`).join("");
        // A faint tick ties each title in the rows to its bead.
        if (!up) label = `<path class="cmap-tick" d="M${x} ${y + r + 4} V${ty - 17}"/>` + label;
      }
      const bead = `<circle class="cmap-bead" r="${r}" cx="${x}" cy="${y}" fill="var(--act${p.act})"/><g transform="translate(${x},${y}) scale(${(r / 22).toFixed(3)})" pointer-events="none">${icon(p.number)}</g>`;
      const inner = `<g class="cmap-st cmap-${state}" data-n="${p.number}" tabindex="0">${bead}${label}</g>`;
      out += available.has(p.number) ? `<a href="#/ep/${p.number}" class="cmap-link">${inner}</a>` : inner;
    });
    const start = tr("约 40 亿年前，一个会复制自己的分子", "4 billion years ago, a molecule that copies itself");
    const end = tr("今天，读着这行字的你", "today, you, reading this");
    const then = tr("然后呢？", "and then?");
    out += vertical
      ? `<text x="8" y="22" class="cmap-line">↑ ${start}</text><text x="${today[0] + 50}" y="${today[1] + 78}" class="cmap-line">↑ ${end}</text><text x="${today[0] + 50}" y="${today[1] + 94}" class="cmap-line cmap-then">${then}</text>`
      : `<text x="${pts[0][0] - 14}" y="${H - 8}" class="cmap-line">← ${start}</text><text x="${today[0] + 26}" y="${H - 8}" text-anchor="end" class="cmap-line">${end} →</text><text x="${today[0] + 52}" y="${today[1] + 2}" class="cmap-line cmap-then">${then}</text>`;
    return out;
  };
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

/** A double strand through the beads, its twist widening towards the present. */
function strand(pts: Point[], vertical: boolean): string {
  let a = "";
  let b = "";
  let rungs = "";
  const seg = 40;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    for (let k = 0; k < seg; k++) {
      const t = k / seg;
      const g = i + t;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      const o = Math.sin(g * Math.PI * 1.6) * (4 + g * (vertical ? 0.6 : 0.9));
      const p1: Point = vertical ? [x + o, y] : [x, y + o];
      const p2: Point = vertical ? [x - o, y] : [x, y - o];
      a += `${a ? "L" : "M"}${p1[0].toFixed(1)} ${p1[1].toFixed(1)} `;
      b += `${b ? "L" : "M"}${p2[0].toFixed(1)} ${p2[1].toFixed(1)} `;
      if (k % 8 === 0) rungs += `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)} `;
    }
  }
  return `<path d="${rungs}" class="cmap-rung"/><path d="${a}" class="cmap-strand"/><path d="${b}" class="cmap-strand cmap-strand2"/>`;
}

/**
 * Pointing at an episode lights up its arcs. On touch screens the first tap
 * on an episode only selects it; a second tap opens it.
 */
export function wireMap(root: HTMLElement): void {
  const map = root.querySelector<HTMLElement>(".cmap");
  if (!map) return;
  const note = map.querySelector<HTMLElement>(".cmap-note")!;
  const hint = note.innerHTML;
  const select = (n: number) => {
    map.dataset.sel = String(n);
    const p = PLAN.find((q) => q.number === n);
    if (!p) note.innerHTML = hint;
    else {
      const l = lang();
      const linked = [...new Set(THREADS.flatMap((t) => t.links).filter(([a, b]) => a === n || b === n).map(([a, b]) => (a === n ? b : a)))].sort((a, b) => a - b);
      const list = linked.join(tr("、", ", "));
      const name = p.act === 5 ? tr(`番外篇 · ${p.title.zh}`, `Bonus episode · ${p.title.en}`) : tr(`第 ${n} 集 · ${p.title.zh}`, `Episode ${n} · ${p.title.en}`);
      note.innerHTML = `<b>${name}</b>${tr("：", ": ")}${p.line[l]}${linked.length ? tr(` · 和第 ${list} 集连在一起`, ` · connects with episodes ${list}`) : ""}`;
    }
    map.querySelectorAll<SVGPathElement>(".cmap-arc").forEach((p) => p.classList.toggle("on", p.dataset.a === String(n) || p.dataset.b === String(n)));
    map.querySelectorAll<SVGGElement>(".cmap-st").forEach((g) => {
      const m = g.dataset.n;
      const linked = [...map.querySelectorAll<SVGPathElement>(".cmap-arc.on")].some((p) => p.dataset.a === m || p.dataset.b === m);
      g.classList.toggle("sel", m === String(n));
      g.classList.toggle("linked", n > 0 && linked && m !== String(n));
    });
    map.classList.toggle("has-sel", n > 0);
    placeNote(n);
  };
  // On a touch screen the note sits right under the tapped bead, where the
  // reader is looking, with a reminder that a second tap opens the episode.
  const placeNote = (n: number) => {
    const bead = [...map.querySelectorAll<SVGGElement>(`.cmap-st[data-n="${n}"]`)].find((g) => g.getBoundingClientRect().height > 0);
    const float = touch && n > 0 && !!bead;
    note.classList.toggle("cmap-note-float", float);
    if (!float) {
      note.style.top = "";
      return;
    }
    if (bead.closest("a")) note.insertAdjacentHTML("beforeend", `<span class="cmap-go">${tr("再点一下进入 →", "Tap again to open →")}</span>`);
    note.style.top = `${bead.getBoundingClientRect().bottom - map.getBoundingClientRect().top + 6}px`;
  };
  // A device without hover (a phone), or a touch on a mixed device, selects on the first tap.
  let touch = matchMedia("(hover: none)").matches;
  map.addEventListener("pointerdown", (e) => (touch = e.pointerType !== "mouse"));
  map.addEventListener("touchstart", () => (touch = true), { passive: true });
  map.querySelectorAll<SVGGElement>(".cmap-st").forEach((g) => {
    const n = Number(g.dataset.n);
    g.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && select(n));
    // Keyboard focus selects; a tap also focuses, but its selection is handled on click.
    g.addEventListener("focus", () => !touch && select(n));
    g.addEventListener("click", (e) => {
      if (touch && map.dataset.sel !== String(n)) {
        e.preventDefault();
        select(n);
      }
    });
  });
  map.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && select(0));
  map.addEventListener("click", (e) => touch && !(e.target as Element).closest(".cmap-st") && select(0));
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
