import { plate as specimen } from "../../book";
import { tr } from "../../i18n";
import { C, arrow, label, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { DEPTH, families } from "../../sims/maize-model";
import { kernel } from "../../sims/maize-art";
import { city, hills, island, ocean } from "./landscapes";

const blue = C.membrane, amber = C.energy, red = C.selfish, green = C.ok;
const dark = mix(C.ink, C.membrane, .23);

function oval(x: number, y: number, rx: number, ry = rx) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  return p;
}

// Use the figure kit's pigment and cuts on each object. The same contours
// and print marks persist when the next beat changes a copy or a cell.
function tint(c: Pen, outline: Path2D, ink: string, x: number, y: number, w: number, h: number) {
  c.save();
  c.clip(outline);
  fill(c, outline, mix(ink, C.paper, .46));
  bloom(c, x + .73 * w, y + .55 * h, .6 * w, .7 * h, ink, .85, 124);
  bloom(c, x + .24 * w, y + .2 * h, .54 * w, .31 * h, C.paper, .52, 82);
  grain(c, outline, .61);
  c.restore();
  const strokes = new Path2D();
  for (let i = 0; i < w; i += 3.6) {
    strokes.moveTo(x + i, y + h + 2);
    strokes.quadraticCurveTo(x + i + 3, y + h * .84, x + i + 3, y + h * (.78 - .13 * i / w));
  }
  hatch(c, outline, strokes, wash(dark, .47));
  line(c, outline, mix(ink, C.ink, .65), 1.45);
}

function text(c: Pen, x: number, y: number, value: string, color = C.ink, size = 21) {
  label(c, value, x, y, { size, color, align: "center", halo: false, weight: 600 });
}

function cell(c: Pen, x: number, y: number, color: string, size = 1, square = false) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const edge = new Path2D(square ? "M-14 -14H14V14H-14Z" : "M-16 -3C-15 -14 -4 -18 6 -15Q20 -10 15 6C11 19 -12 20 -15 6Z");
  tint(c, edge, color, -16, -16, 32, 32);
  line(c, square ? "M-7 0H7" : "M-11 -4Q-8 -12 1 -11", wash(C.ink, .68), 1);
  c.restore();
}

function person(c: Pen, x: number, y: number, active: boolean) {
  c.save();
  c.translate(x, y);
  const shape = new Path2D("M-5 6Q-14 -5 -7 -10Q1 -17 8 -9Q12 -4 6 6L6 11C19 16 19 21 20 34Q0 40 -20 34C-18 19 -16 15 -6 11Z");
  tint(c, shape, active ? red : "#99bbb7", -20, -12, 40, 49);
  line(c, "M-8 13L0 21L8 13M0 21V35M-7 -7Q-3 -1 8 -4", dark, 1.3);
  if (active) line(c, "M-5 26L0 31L8 22", C.paper, 2.4);
  c.restore();
}

function chain(c: Pen, x: number, y: number, n: number, accent = -1) {
  line(c, `M${x - 6} ${y}h${15 * n - 3}m0 28h-${15 * n - 3}`, dark, 2);
  for (let i = 0; i < n; i++) {
    const at = x + 15 * i, hot = i >= accent && i < accent + 4 && accent >= 0;
    const hue = hot ? red : blue;
    fill(c, `M${at - 5} ${y + 2}h10v23h-10Z`, mix(hue, C.paper, hot ? .06 : .52));
    line(c, `M${at - 4} ${y + 14}h8m-8 4h8m-8 4h8`, mix(hue, C.ink, .4), .9);
    dot(c, at, y, 3.4, dark);
    dot(c, at, y + 28, 3.4, dark);
  }
}

function kernelPlate(c: Pen, marked: boolean) {
  const art = kernel();
  const sites = [[-38, -56], [52, 20], [-8, 50], [47, -67]].map(([x, y]) => art.siteAt(x, y));
  for (let i = 0; i < 3; i++) {
    c.save();
    const size = i === 1 ? 1.04 : .65;
    c.translate(260 + (i - 1) * 166, i === 1 ? 132 : 156);
    c.rotate((i - 1) * .21);
    c.scale(size, size);
    const rounds = [3, 7, 5][i];
    art.paint(c, families(sites, rounds).parents, rounds, DEPTH, i !== 1, marked && i === 1);
    c.restore();
  }
}

/** The same scientific plates and colors as the article. Only the visual
 * comparison changes, with no paragraph competing with the speaker. */
export function drawing(name: string, mark: string): HTMLElement {
  const image = specimen(name === "color" ? "dragonfly" : name);
  if (image) {
    const img = new Image();
    img.src = image;
    img.alt = "";
    if (mark === "mono") img.style.filter = "grayscale(1)";
    return img;
  }
  const canvas = plate(520, 280, c => diagram(c, name, mark));
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function diagram(c: Pen, name: string, mark: string) {
  const rng = brushRandom(118);
  switch (name) {
    case "sea": return ocean(c, mark);
    case "hills": return hills(c, mark);
    case "island": return island(c, mark);
    case "city": return city(c, mark);
    case "kernel": return kernelPlate(c, !!mark);
    case "strand":
      for (let j = 0; j < 2; j++) {
        const joined = !j || !!mark;
        for (let i = 0; i < 10; i++) {
          const x = 49 + i * 47, y = j ? (joined ? 194 : 132 + (i * 37) % 99) : 78;
          const changed = j && (mark === "many" ? i % 3 === 1 : mark === "error" && i === 6);
          if (i && joined) line(c, `M${x - 32} ${y - 3}h18m0 6h-18`, dark, 1.6);
          cell(c, x, y, changed ? red : [amber, "#a4c7bb", green, blue, "#c1bdd0"][i % 5], 1.06, !!changed);
          if (changed) line(c, oval(x, y, 26), red, 2);
        }
      }
      if (mark) arrow(c, 260, 110, 260, 160, dark, 2.6);
      return;
    case "doubling":
      for (let i = 0; i < 5; i++) {
        const n = 2 ** i, x = 53 + i * 103, dy = 235 / n;
        for (let j = 0; j < n; j++) {
          const y = 140 + (j - (n - 1) / 2) * dy;
          if (i) {
            const py = y + (j % 2 ? -1 : 1) * dy / 2;
            line(c, `M${x - 103} ${py}C${x - 47} ${py} ${x - 63} ${y} ${x} ${y}`, "#7c9f9b", 1.6);
          }
        }
      }
      for (let i = 0; i < 5; i++) {
        const n = 2 ** i, dy = 235 / n;
        for (let j = 0; j < n; j++) {
          c.save(); c.translate(53 + i * 103, 140 + (j - (n - 1) / 2) * dy);
          const size = Math.min(1.15, 7 / n);
          c.rotate(rng() * .63 - .315); c.scale(size, size);
          const bacterium = oval(0, 0, 23, 11);
          tint(c, bacterium, mark === "limit" && i === 4 ? C.dead : green, -23, -11, 46, 22);
          line(c, "M-14 0Q-9 -8 -4 0T6 0T15 0M-23 1Q-28 -6 -32 1T-40 0", dark, 1.3);
          c.restore();
        }
      }
      if (mark === "limit") line(c, "M407 13V267", red, 3.4);
      return;
    case "crowd":
      bloom(c, 254, 138, 233, 116, blue, .1, 341);
      for (let i = 0; i < 36; i++) {
        const x = 76 + i % 9 * 46, y = 62 + Math.floor(i / 9) * 49;
        const a = i % 3 === 0 || (!!mark && i === 14) || (mark === "spread" && i % 4 !== 0);
        cell(c, x, y, a ? "#db9759" : "#82b8c1", 1.18);
        text(c, x, y, a ? tr("甲", "A") : tr("乙", "B"), C.ink, 17);
        if (i === 14 && mark === "replace") line(c, oval(x, y, 23), red, 2.7);
      }
      return;
    case "selection":
      for (let i = 0; i < 3; i++) {
        const y = 54 + i * 85, color = [blue, red, green][i];
        const count = mark === "inherit" ? [2, 6, 3][i] : mark === "flip" ? [6, 2, 3][i] : 3;
        cell(c, 66, y, color, 1.46, i === 1);
        arrow(c, 108, y, 184, y, dark, 2.2);
        for (let j = 0; j < count; j++) cell(c, 225 + j * 46, y, color, 1, i === 1);
      }
      return;
    case "race":
      chain(c, 43, 59, 30);
      text(c, 260, 29, tr("约 4,200 个字母", "About 4,200 letters"));
      if (mark === "short") {
        arrow(c, 260, 109, 260, 157, red, 3);
        chain(c, 230, 180, 5);
        text(c, 260, 246, "≈ 17%", red, 27);
        return;
      }
      for (let j = 0; j < 4; j++) {
        c.save(); c.translate(85 + j * 117, 127);
        const glass = new Path2D("M-22 2V87a22 22 0 0 0 44 0V2");
        fill(c, glass, C.water);
        tint(c, new Path2D("M-21 42Q0 51 21 42V87A21 21 0 0 1 -21 87Z"), "#6da9ad", -21, 42, 42, 66);
        line(c, glass, dark, 1.7);
        line(c, oval(0, 1, 26, 5), dark, 1.5);
        line(c, "M-14 11V80", C.paper, 3.4);
        for (let k = 0; k < 5; k++) line(c, `M12 ${20 + k * 12}h10`, dark, 1);
        if (j < 3 && mark) arrow(c, 36, 54, 81, 54, red, 2.4);
        c.restore();
      }
      return;
    case "ratio":
      for (let j = 0; j < 2; j++) for (let i = 0; i < 18; i++) {
        const x = 39 + i * 26, y = 84 + j * 110;
        if (j && i) line(c, oval(x, y, 9), "#afa798", 1.4);
        else cell(c, x, y, red, .64);
      }
      text(c, 260, 41, tr("原来", "Before"));
      text(c, 260, 243, "1 / 18", red, 29);
      arrow(c, 260, 112, 260, 161, red, 2.6);
      return;
    case "shape":
      for (let j = 0; j < 2; j++) {
        c.save(); c.translate(139 + j * 242, 139);
        tint(c, oval(0, 0, 71), "#82a3bd", -71, -71, 142, 142);
        line(c, oval(0, 0, 64), dark, 1.1);
        for (let i = 0; i < 17; i++) {
          c.rotate(2 * Math.PI / 17);
          const changed = !!(j && mark && i % 3 === 0);
          line(c, "M0 -69V-87", dark, 2.7);
          const head = new Path2D(changed ? "M-10 -84L0 -101L10 -84Z" : "M-6 -83Q-19 -97 0 -98Q19 -97 6 -83Z");
          tint(c, head, changed ? red : amber, -10, -99, 20, 15);
          line(c, "M0 -60V-55", C.inkSoft, 1.3);
        }
        for (let i = 0; i < 6; i++) {
          c.rotate(.73);
          line(c, "M-10 -11Q-33 -20 -25 -38T-9 -24L-6 -10", dark, 1.4);
        }
        c.restore();
      }
      return;
    case "inherit":
      line(c, "M143 87V132H377V87M260 132V184", dark, 2);
      for (const x of [143, 377]) {
        person(c, x, 41, mark === "both");
        if (mark === "both") arrow(c, x, 139, 250 + Math.sign(x - 260) * 19, 182, red, 2);
      }
      person(c, 260, 201, mark === "both");
      if (mark === "generations") for (let i = 0; i < 5; i++) cell(c, 188 + i * 36, 132, amber, .56);
      return;
    case "cost": {
      const triangle = new Path2D("M260 45L94 202H426Z");
      tint(c, triangle, "#b7cfc8", 92, 43, 336, 161);
      for (let i = 0; i < 3; i++) {
        const x = [260, 94, 426][i], y = [45, 202, 202][i];
        const color = [red, green, blue][i];
        line(c, `M260 151L${x} ${y}`, dark, 1);
        cell(c, x, y, color, .86);
        text(c, x, y === 45 ? 15 : 244, [tr("速度", "Speed"), tr("成本", "Cost"), tr("准确度", "Accuracy")][i], dark, 23);
      }
      if (mark) text(c, 260, 151, "?", dark, 46);
      return;
    }
    case "cycle":
      chain(c, 56, 117, 10);
      for (let i = 0; i < 12; i++) {
        c.save(); c.translate(386, 130); c.rotate(i * Math.PI / 6);
        fill(c, "M-7 -32L-6 -46H6L7 -32", C.machine);
        line(c, "M-7 -32L-6 -46H6L7 -32", dark, 1.6);
        c.restore();
      }
      tint(c, oval(386, 130, 37), C.machine, 349, 93, 74, 74);
      dot(c, 386, 130, 17, C.paper);
      line(c, oval(386, 130, 17), dark, 1.8);
      line(c, "M146 82Q256 -17 360 67", mark === "machine" ? red : dark, 2.6);
      arrow(c, 355, 63, 365, 71, mark === "machine" ? red : dark, 2.6);
      line(c, "M379 220Q257 307 140 227", mark === "plans" ? red : dark, 2.6);
      arrow(c, 145, 230, 135, 224, mark === "plans" ? red : dark, 2.6);
      text(c, 129, 193, tr("准确的拷贝", "Accurate copies"), mark === "plans" ? red : dark);
      text(c, 389, 193, tr("校对机器", "Proofreading"), mark === "machine" ? red : dark);
      return;
    case "people":
      for (let i = 0; i < (mark ? 10 : 15); i++) person(c, 95 + i % 5 * 82, 47 + Math.floor(i / 5) * 76, i === 1);
      return;
    case "jump":
      chain(c, 43, 65, 30, 4);
      chain(c, 43, 191, 30, mark === "move" ? -1 : 4);
      if (mark) {
        line(c, "M124 105Q181 165 359 171", red, 2.7);
        arrow(c, 348, 170, 368, 172, red, 2.7);
        chain(c, 343, 191, 4, 0);
      }
      return;
    case "helpers":
      tint(c, oval(260, 140, 127), "#b7d8ce", 133, 13, 254, 254);
      for (let i = 0; i < 12; i++) cell(c, 260 + Math.sin(i * Math.PI / 6) * 92, 140 + Math.cos(i * Math.PI / 6) * 92, green, .91);
      cell(c, 260, 140, mark === "free" ? red : green, 1.2, mark === "free");
      for (let i = 0; i < 9; i++) {
        const a = 2 * i * Math.PI / 9;
        const x = 260 + Math.sin(a) * 51, y = 140 + Math.cos(a) * 51;
        cell(c, x, y, amber, .34);
        if (mark === "cost" && i % 3 === 0) arrow(c, 260 + Math.sin(a) * 26, 140 + Math.cos(a) * 26, x, y, dark, 1.6);
      }
      return;
    default: throw new Error("Missing lecture picture: " + name);
  }
}
