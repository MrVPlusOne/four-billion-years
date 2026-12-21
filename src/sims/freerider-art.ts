// One set of marks at three scales: the open pond, two bubbles under a
// lens, and the whole neighbourhood as a daughter leaves home.
import { C, Rect, Stage, arrow, circle, easeInOut, label, legend, mix, wash } from "./lib";
import { brushRandom, disc, plate } from "./illustration";
import { vesicleRim } from "./molecular-art";
import { pondWater } from "./pond-art";
import { tr } from "../i18n";
import { Kind, Pond, SOUP_SIZE, SPLIT_AT, example, helperCount } from "./freerider-model";

const centre = { align: "center", weight: 600, halo: false } as const;
const percent = (n: number) => Number((100 * n).toFixed(1)) + "%";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const age = (n: number) => Math.sqrt(0.22 + 0.78 * n / SPLIT_AT);
const ARC = mix(C.selfish, C.energy, 0.5);

/** The same position for a given molecule as a bubble grows. */
function place(x: number, y: number, r: number, i: number, n: number) {
  const a = i * 2.39996, d = 0.72 * r * Math.sqrt((i + 0.5) / n);
  return { x: x + d * Math.cos(a), y: y + d * Math.sin(a) };
}

export function pondArt(s: Stage) {
  const { ctx: c } = s;
  const water = pondWater(), rim = vesicleRim();
  const helper = disc(C.ok);
  const rider = plate(16, 16, pen => {
    pen.fillStyle = C.selfish;
    pen.fillRect(1, 1, 14, 14);
    pen.strokeStyle = mix(C.selfish, C.ink, 0.54);
    pen.lineWidth = 1.5;
    pen.strokeRect(1, 1, 14, 14);
  });
  const names = [tr("甲", "A"), tr("乙", "B")];
  const key = [
    { color: C.ok, stamp: helper, label: tr("帮手", "Helpers") },
    { color: C.selfish, stamp: rider, label: tr("搭便车者", "Free riders") },
  ];
  const jitter = brushRandom(479);
  const px = Float64Array.from({ length: SOUP_SIZE }, (_, i) => ((i % 16) + 0.24 + jitter() * 0.52) / 16);
  const py = Float64Array.from({ length: SOUP_SIZE }, (_, i) => (Math.floor(i / 16) + 0.24 + jitter() * 0.52) / 15);

  function paper() {
    c.fillStyle = C.paper;
    c.fillRect(0, 0, s.w, s.h);
    legend(c, key, 10, 16, s.w - 20);
  }

  function field(x: number, y: number, w: number, h: number) {
    c.drawImage(water, x, y, w, h);
  }

  function dot(x: number, y: number, k: Kind, r: number, pen = c) {
    if (k) r *= 1.1;
    pen.drawImage(k ? helper : rider, x - r, y - r, r * 2, r * 2);
  }

  function ring(x: number, y: number, r: number) {
    circle(c, x, y, r);
    c.lineWidth = 2;
    c.strokeStyle = C.ink;
    c.stroke();
  }

  function soup(w: Pond, box: Rect, locked = false) {
    const { x, y, w: width, h } = box;
    field(x, y, width, h);
    const top = locked ? 36 : 12;
    if (locked) {
      c.fillStyle = wash(C.ok, 0.04 + 0.2 * w.share);
      c.fillRect(x, y, width, h);
      const level = w.share > 0.66 ? 0 : w.share > 0.33 ? 1 : w.share > 0 ? 2 : 3;
      label(c, tr(`水里的催化剂 · ${["很浓", "变淡了", "几乎没了", "没有了"][level]}`,
        `Catalyst · ${["plentiful", "thinning", "almost gone", "none"][level]}`), x + 12, y + 18, { weight: 600, halo: false });
    }
    const radius = Math.min(5, (h - top - 12) / 36, (width - 20) / 38);
    for (let i = 0; i < SOUP_SIZE; i++) {
      dot(x + 10 + px[i] * (width - 20), y + top + py[i] * (h - top - 12), w.cells[0].members[i], locked ? 3.5 : radius);
    }
  }

  function skin(x: number, y: number, r: number, pen = c) {
    circle(pen, x, y, r);
    pen.fillStyle = C.paper;
    pen.fill();
    rim(pen, x, y, 2 * r);
  }

  function bubble(x: number, y: number, r: number, list: Kind[], pen = c) {
    skin(x, y, r, pen);
    list.forEach((k, i) => {
      const p = place(x, y, r, i, list.length);
      dot(p.x, p.y, k, r * Math.min(0.155, 0.46 / Math.sqrt(list.length)), pen);
    });
  }

  function school(w: Pond, box: Rect) {
    const { x, y, w: width, h } = box;
    field(x, y, width, h);
    const dx = (width - 8) / 6, dy = (h - 6) / 5;
    const maxR = Math.min(dx, dy) * 0.48;
    w.cells.forEach(({ members }, i) => {
      bubble(x + 4 + (i % 6 + 0.5) * dx, y + 3 + (Math.floor(i / 6) + 0.5) * dy, maxR * age(members.length), members);
    });
  }

  /** Until the reader counts both bubbles, show only the two separate shares. */
  function race(ex: ReturnType<typeof example>, copies: number, combine: boolean, progress: number) {
    const { w: W, h: H } = s;
    const frames = ex.frames, cells = frames[copies];
    const birth = copies && !combine ? ex.births[copies - 1] : null;
    const y = H * 0.355, max = Math.min(W * 0.213, H * 0.197);
    const size = Math.min(12, max * 0.122);
    const t = easeInOut(progress);
    label(c, tr("一场可能的比赛", "One possible race"), W / 2, 46, { ...centre, size: 16 });
    field(0, 65, W, 2 * y - 130);
    cells.forEach((list, j) => {
      const x = W * (j ? 0.745 : 0.255);
      const growing = birth && birth[0] === j;
      const n = list.length - (growing ? 1 - t : 0);
      const r = max * age(n);
      skin(x, y, r);
      if (copies > 6 && !j) {
        c.beginPath();
        c.arc(x, y, r + 4, -Math.PI / 2, Math.PI * (2 * n / SPLIT_AT - 0.5));
        c.strokeStyle = ARC;
        c.lineWidth = 2.5;
        c.stroke();
      }
      const parent = growing ? place(x, y, r, birth[1], n) : null;
      list.forEach((k, i) => {
        const p = place(x, y, r, i, n);
        if (parent && i === list.length - 1) {
          p.x = lerp(parent.x, p.x, t);
          p.y = lerp(parent.y, p.y, t);
          if (progress < 1) ring(p.x, p.y, size + 2 + 3 * t);
        }
        dot(p.x, p.y, k, size);
      });
      if (parent) ring(parent.x, parent.y, size + 3);
      const start = frames[0][j], h0 = helperCount(start), h = helperCount(list);
      const count = `${h} / ${list.length}`;
      const share = percent(h / list.length);
      const down = copies === 6 && h / list.length < h0 / start.length ? " ↓" : "";
      label(c, names[j] + "   " + (copies ? `${h0}/7 → ${h}/${list.length}` : count), x, H * 0.61, { ...centre, size: 14 });
      label(c, (copies ? percent(h0 / 7) + " → " : "") + share + down, x, H * 0.675, { ...centre, size: W < 295 ? 12 : 15 });
    });

    const gap = Math.min(21, (W - 28) / 20);
    const baseY = H * 0.82;
    if (!combine) {
      const title = copies > 6 ? tr("甲泡装满就分裂", "A splits when full") :
        tr("这六次，谁多了一份？", "Who made each copy?");
      label(c, title, W / 2, H * 0.77, centre);
      const slots = copies > 6 ? SPLIT_AT : 6;
      const dx = copies > 6 ? gap : Math.min(46, W / 7);
      for (let i = 0; i < slots; i++) {
        const x = W / 2 + (i - (slots - 1) / 2) * dx;
        const j = ex.births[i] && ex.births[i][0];
        const k = copies > 6 ? cells[0][i] : i < copies ? frames[i + 1][j].slice(-1)[0] : undefined;
        const r = copies > 6 ? gap * 0.36 : size * 0.86;
        if (k !== undefined) dot(x, H * 0.87, k, r);
        else {
          circle(c, x, H * 0.87, r);
          c.strokeStyle = C.dead;
          c.lineWidth = 1;
          c.stroke();
        }
        if (copies <= 6 && i < copies) label(c, names[j], x, H * 0.935, centre);
      }
      return;
    }

    // Ghosts travel from the very marks the reader just counted. The gap
    // and the two brackets preserve which bubble supplied each part.
    let offset = 0;
    cells.forEach((list, j) => {
      const x0 = W / 2 + (offset - 10) * gap + (j ? 3 : -3);
      list.forEach((k, i) => {
        const p = place(W * (j ? 0.745 : 0.255), y, max * age(list.length), i, list.length);
        const u = easeInOut(1.4 * progress - (offset + i) * 0.02);
        dot(lerp(p.x, x0 + (i + 0.5) * gap, u), lerp(p.y, baseY, u), k, lerp(size, gap * 0.38, u));
      });
      const end = x0 + list.length * gap;
      c.beginPath();
      c.moveTo(x0, baseY - 9);
      c.lineTo(x0, baseY - 14);
      c.lineTo(end, baseY - 14);
      c.lineTo(end, baseY - 9);
      c.strokeStyle = C.inkSoft;
      c.lineWidth = 1;
      c.stroke();
      label(c, names[j] + " · " + list.length, (x0 + end) / 2, baseY - 25, centre);
      offset += list.length;
    });
    c.globalAlpha = easeInOut(progress * 4 - 3);
    const all = cells[0].concat(cells[1]), h = helperCount(all);
    label(c, tr(`合起来   7/14 → ${h}/${all.length}`, `Together   7/14 → ${h}/${all.length}`), W / 2, H - 43, centre);
    label(c, `50% → ${percent(h / all.length)} ↑`, W / 2, H - 18, { ...centre, size: 19 });
    c.globalAlpha = 1;
  }

  // The 28 onlookers stay in place throughout the flight.
  let banks: HTMLCanvasElement;
  // Two rows of neighbours on either bank leave the flight path clear.
  function family(ex: ReturnType<typeof example>, step: number, progress: number) {
    const { w: W, h: H } = s, { pond, mask, victim, away } = ex;
    const t = easeInOut(progress);
    const split = step === 0 ? 0 : step === 1 ? t : 1;
    const fly = step < 2 ? 0 : step === 2 ? t : 1;
    const land = step < 3 ? 0 : t;
    const zoom = step === 0 ? t : 1;
    const y = H * lerp(0.355, 0.50, zoom), x = W * lerp(0.255, 0.2, zoom), target = W * 0.8;
    const r = lerp(Math.min(W * 0.213, H * 0.197), Math.min(W * 0.148, H * 0.122), zoom);
    if (!banks || banks.width !== 2 * W) {
      const side = Math.min((W - 18) / 7, (H - 2.8 * Math.min(W * 0.148, H * 0.122) - 125) / 4);
      banks = plate(W, H, pen => {
        let n = 0;
        pond.forEach((cell, i) => {
          if (i === 0 || i === victim) return;
          const row = Math.floor(n / 7);
          const cy = row < 2 ? 64 + side * (row + 0.5) : H - 64 - side * (3.5 - row);
          bubble((n % 7 + 0.5) * (W - 12) / 7 + 6, cy, side * 0.42 * age(cell.length), cell, pen);
          n++;
        });
      });
    }
    field(0, 61, W, H - 123);
    c.globalAlpha = 0.63 * zoom;
    c.drawImage(banks, 0, 0, W, H);
    c.globalAlpha = 1;
    const old = pond[victim], original = pond[0];
    const home = original.length - away.length;
    const name = [tr("跟住甲泡", "Follow A"), tr("随机分成两泡", "A random split"),
      tr("新泡漂向邻居", "One daughter drifts away"), tr("新泡占了邻居的位置", "The daughter takes its place")];
    label(c, name[step], W / 2, 45, { ...centre, size: 15 });
    const here = lerp(x, W * 0.165, split), hr = r * lerp(1, age(home), split);
    const there = lerp(lerp(x, W * 0.436, split), W * 0.55, fly) + W * 0.25 * land;
    const ty = y - r * 0.59 * fly * (1 - land);
    const dr = r * age(away.length);
    if (fly > 0) {
      c.beginPath();
      c.moveTo(here, y);
      c.quadraticCurveTo(W / 2, y - r * 1.18, target, y);
      c.strokeStyle = C.inkSoft;
      c.lineWidth = 1.5;
      c.setLineDash([4, 4]);
      c.stroke();
      c.setLineDash([]);
      if (!land) arrow(c, target - 5, y - r - 18, target, y - r + 2);
    }
    if (land < 1) {
      c.globalAlpha = zoom * (1 - land);
      bubble(target, y, r * age(old.length) * (1 - land * 0.4), old);
      c.globalAlpha = 1;
    }
    skin(here, y, hr);
    ring(here, y, hr + 4);
    if (split) {
      skin(there, ty, dr * split);
      ring(there, ty, (dr + 4) * split);
    }
    let a = 0, b = 0;
    original.forEach((k, i) => {
      const start = place(x, y, r, i, SPLIT_AT);
      const end = mask & (1 << i) ? place(there, ty, dr, b++, away.length) : place(here, y, hr, a++, home);
      dot(lerp(start.x, end.x, split), lerp(start.y, end.y, split), k, r * 0.133);
    });
    const count = (list: Kind[]) => `${helperCount(list)}/${list.length}`;
    const left = split ? tr("留下", "Stays") : names[0];
    label(c, left + "  " + (split ? `${helperCount(original) - helperCount(away)}/${home}` : count(original)), here, y + r + 14, centre);
    if (split > 0.82) label(c, tr("新泡", "Goes") + "  " + count(away), there, ty + r + 14, centre);
    if (step < 3 && zoom > 0.7) label(c, tr("邻居", "Other") + "  " + count(old), target, y + r + 14, centre);
    label(c, tr("黑圈里是甲泡这一家", "Black rings mark the family"), W / 2, H - 41, { ...centre, size: 14 });
    label(c, tr("数字是帮手数 / 分子总数", "Helpers / all molecules"), W / 2, H - 18, centre);
  }

  return { paper, soup, race, family, school };
}
