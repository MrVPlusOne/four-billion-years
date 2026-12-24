// Can the egg open the right page in time?
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import { blue } from "../cells-art";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { machine } from "../molecules";
import { clock } from "../soup/diffusion-art";
import { clutch, egg } from "./brush-egg";
import { gut, worker } from "./brush-gut";
import { signal } from "./lunch-art";
import { book } from "./recap-art";

const { sin, cos, PI } = Math;
const rust = mix(C.selfish, C.ink, .27);

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("cytoplasm");
  if (t < start) return worker(c, t, m);
  const cy = (zh: string, en: string) => m("cytoplasm", zh, en);
  const reasons = cy("原因不止一个", "There was more"), first = cy("有些，连分裂", "Some never");
  const later = cy("有些，可能", "Others may"), inside = cy("卵里", "An egg is full");
  const proteins = cy("蛋白质和信号", "proteins and signals"), signals = cy("和信号", "and signals");
  const open = cy("重新翻开", "open up"), rush = cy("可卵很急", "But an egg");
  const split = cy("很快就开始", "Very soon"), shut = cy("有几页还没翻开", "If some page");
  const need = cy("胚胎就等着用", "when the embryo"), stop = cy("它停在了半路", "everything stops");
  const so = cy("所以，那一页", "So whether"), where = cy("还要看书放在哪里", "It depends on where");

  const enter = ease(t, start, .68);
  if (enter < 1) worker(c, t, m);
  faded(c, enter, () => c.drawImage(ground(), 0, 0, 960, 540));
  if (t < inside) {
    const select = ease(t, reasons + .28, first - reasons - .28);
    faded(c, enter, () => {
      clutch(c, t, select, ease(t, first, 1.22), ease(t, first + .79, .81), ease(t, later, inside - later));
      say(c, tr("没有分裂", "No division"), 178, 434, { size: 25, weight: 620, alpha: during(t, first + .57, later + .84) });
    });
    return;
  }

  const section = ease(t, inside, Math.max(1.31, proteins - inside));
  const beside = ease(t, rush, Math.min(1.65, shut - rush));
  const recap = Math.max(so + .52, stop + 2.05);
  const halted = ease(t, stop, .55), compare = ease(t, recap, 1.22);
  const cx = 480 - 231 * beside, cyEgg = 264 + 55 * section * (1 - beside) + 8 * beside;
  const radius = lerp(225 + 146 * section, 184, beside);
  const elapsed = clamp((t - split) / (shut - split));
  const divisions = [0, 1, 2].reduce((n, i) => n + ease(3 * elapsed, i, .8), 0)
    + ease(t, shut, need - shut) + ease(t, need, stop - need);
  const bx = lerp(480, 706, beside), by = lerp(248, 262, beside);
  const appear = ease(t, inside, .85), turn = clamp((t - open) / 1.04);
  const page = clamp((t - Math.max(open + 1.32, split)) / 1.04);
  const late = ease(t, shut, .73) * (1 - ease(t, recap, .31));
  const fold = 1 - ease(t, recap + .16, .81);
  const size = lerp(.32, .92, section) + .52 * beside;

  faded(c, 1 - compare, () => {
    faded(c, 1 - .78 * halted, () => egg(c, cx, cyEgg, radius, divisions, section * (1 - beside)));
    faded(c, ease(t, inside, .42) * (1 - ease(beside, .1, .51)), () => {
      nucleus(c, bx, by, 68 + 223 * section, { t });
      dot(c, bx, by, 122 * section, wash(C.water, .68));
      stream(c, t, proteins, signals, open, rush, section);
      const ink = { size: 22, weight: 630, color: blue };
      faded(c, during(t, proteins, rush + .17, .44), () => {
        machine(c, 99, 85, 70, { t, shape: "round" });
        say(c, tr("蛋白质", "Proteins"), 99, 137, ink);
      });
      faded(c, during(t, signals, rush + .17, .44), () => {
        signal(c, 861, 85, 43);
        say(c, tr("信号", "Signals"), 861, 137, ink);
      });
    });
    faded(c, ease(beside, .83, .17), () => {
      clock(c, 479, 97, 54, (Math.min(t, stop) - rush) * .36);
      const count = 2 ** Math.floor(divisions + .18);
      say(c, String(count), cx, 54, { size: 39, weight: 650,
        alpha: 1 - ease(divisions, 3.1, .33) });
    });
  });
  faded(c, appear, () => {
    c.translate(bx, lerp(by, 353, compare));
    const z = lerp(size, 1.31, compare);
    c.scale(z, z);
    pages(c, turn * fold + ease(t, where, .8), page, late, Math.min(t, stop));
  });
  faded(c, late, () => {
    line(c, "M839 345L851 418H815", rust, 1.8);
    say(c, tr("还没翻开", "Still shut"), 805, 418, { size: 26, align: "right", weight: 650, color: rust });
  });

  if (compare > 0) comparison(c, t, where, compare, ease(t, recap + .94, .45));
}

// Each wave starts in the cytoplasm and converges on the book in the nucleus.
function stream(c: Pen, t: number, proteins: number, signals: number, open: number, rush: number, section: number) {
  if (t <= proteins) return;
  // Meet the fourteen pores of cells-art's envelope, out of order.
  for (let i = 0; i < 14; i++) {
    const start = i % 2 ? signals : proteins;
    const pore = i * 5 % 14;
    const a = 2 * PI * pore / 14 + .055 * sin(pore * 8);
    const at = Math.max(start + .88, lerp(open, rush + .5, i / 13));
    const approach = ease(t, Math.max(start, at - 1.52), Math.min(at - start, 1.52));
    const r = (220 + 20 * sin(a) + 16 * sin(i * 9 + .89 * t)) * (.66 + .34 * section);
    const x = lerp(480 + r * cos(a), 480 + 46 * cos(a), approach);
    const y = lerp(248 + r * sin(a), 248 + 46 * sin(a), approach);
    faded(c, ease(t, start, .5) * (1 - ease(t, at, .38)), () => {
      c.translate(x, y);
      c.rotate(a + .26 * t);
      const scale = 1 - .34 * during(approach, .23, .68, .18);
      c.scale(scale, scale);
      if (i % 2) signal(c, 0, 0, 28);
      else machine(c, 0, 0, 51 + 9 * cos(i), { t: t + i, shape: i % 4 ? "round" : "double" });
    });
  }
}

// Use the same binding and highlighted line as the eye chapter, with a
// new plate of the embryo on the right. Keep it behind the swinging cover.
function embryoBook(c: Pen, open: number) {
  book(c, "eye", open);
  if (open <= 0) return;
  const turn = cos(open * PI);
  c.save();
  c.translate(-57 * (1 + Math.min(0, turn)), 0);
  const visible = new Path2D();
  visible.rect(114 * Math.max(0, turn), -72, 114, 146);
  c.clip(visible);
  egg(c, 56, -9, 39, 4);
  c.restore();
}

// A leaf turns from right to left. The blue line on its verso is visible
// only after it passes the vertical. The following leaf gets stuck.
function pages(c: Pen, open: number, page: number, late: number, t: number) {
  if (page <= 0) return book(c, "gut", open);
  if (page < 1) {
    const half = (side: number, paint: () => void) => {
      c.save();
      const clip = new Path2D();
      clip.rect(0, -80, side * 120, 160);
      c.clip(clip);
      paint();
      c.restore();
    };
    half(-1, () => book(c, "gut", 1));
    half(1, () => embryoBook(c, 1));
    const a = PI * page, side = page < .5 ? 1 : -1;
    c.transform(Math.abs(cos(a)), -side * .12 * sin(a), 0, 1, 0, 0);
    half(side, () => book(c, side === 1 ? "gut" : "eye", 1));
    return;
  }

  embryoBook(c, open);
  faded(c, late, () => {
    const lift = 29 + 8 * sin(4.5 * t);
    const fold = `M${108 - lift} 48Q103 36 108 ${48 - lift}`;
    fill(c, fold + "V49Z", mix(rust, C.paper, .18));
    const corner = fold + `Q${106 - lift} ${48 - lift} ${108 - lift} 48`;
    fill(c, corner, mix(C.energy, C.paper, .66));
    line(c, corner, rust, 1.25);
    line(c, "M74 54Q99 53 109 54", rust, 3.4);
  });
}

function comparison(c: Pen, t: number, where: number, k: number, labels: number) {
  faded(c, k, () => {
    gut(c, t, 254, 123, 1.88, 0, true);
    egg(c, 706, 123, 90);
    nucleus(c, 703, 99, 29, { t });
    for (const x of [254, 706]) {
      say(c, x < 480 ? tr("肠细胞", "Gut cell") : tr("蛙卵", "Frog egg"), x, 234, { size: 23, weight: 640, alpha: labels });
    }
    c.translate(254, 353);
    c.scale(1.31, 1.31);
    book(c, "gut", ease(t, where, .8));
  });
}
