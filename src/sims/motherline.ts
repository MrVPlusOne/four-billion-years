// The mother line behind the identification of the Romanov bones: Queen
// Victoria's mitochondria passed, mother to child, to both the murdered
// Tsarina's children and Prince Philip. Colour shows whose mitochondria each
// person carries; sons carry their mother's but pass on none.

import { FONT, NARROW, css, stage } from "./lib";
import { tr } from "../i18n";
import { label } from "./cell-kit";

type Line = "victoria" | "dagmar" | "bowes";
interface Person {
  id: string;
  /** Position: x as a share of the width, y as a generation row. */
  x: number;
  gen: number;
  female: boolean;
  line: Line;
  name: () => string;
}

const LINE_COLOUR: Record<Line, string> = { victoria: "#d9a520", dagmar: "#7a8fa8", bowes: "#3d8b5a" };

const PEOPLE: Person[] = [
  { id: "qv", x: 0.5, gen: 0, female: true, line: "victoria", name: () => tr("维多利亚女王", "Queen Victoria") },
  { id: "al", x: 0.5, gen: 1, female: true, line: "victoria", name: () => tr("女儿爱丽丝", "her daughter Alice") },
  { id: "vh", x: 0.3, gen: 2, female: true, line: "victoria", name: () => tr("外孙女维多利亚", "granddaughter Victoria") },
  { id: "ax", x: 0.66, gen: 2, female: true, line: "victoria", name: () => tr("外孙女亚历山德拉\n（沙皇皇后）", "granddaughter Alexandra\n(the Tsarina)") },
  { id: "n2", x: 0.9, gen: 2, female: false, line: "dagmar", name: () => tr("沙皇\n尼古拉二世", "Tsar\nNicholas II") },
  { id: "ab", x: 0.3, gen: 3, female: true, line: "victoria", name: () => tr("爱丽丝", "Alice") },
  { id: "ph", x: 0.3, gen: 4, female: false, line: "victoria", name: () => tr("菲利普亲王", "Prince Philip") },
  { id: "e2", x: 0.09, gen: 4, female: true, line: "bowes", name: () => tr("伊丽莎白二世", "Elizabeth II") },
  { id: "ch", x: 0.195, gen: 5, female: false, line: "bowes", name: () => tr("查尔斯", "Charles") },
];
/** The Tsar's five children, drawn as a small group. */
const KIDS = [true, true, true, true, false];
const KIDS_X = 0.74;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.66, 470, () => draw(), 1.32);

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const top = narrow ? 30 : 34;
    const rowH = (h - top - (narrow ? 74 : 64)) / 5;
    const r = narrow ? 9 : 12;
    const P = (p: { x: number; gen: number }): [number, number] => [p.x * w, top + p.gen * rowH];
    const at = (id: string) => P(PEOPLE.find((p) => p.id === id)!);
    const kidsY = top + 3 * rowH;
    const kidXs = KIDS.map((_, i) => KIDS_X * w + (i - 2) * (r * 2.3));

    // Family lines: parent (or couple midpoint) down to children.
    ctx.strokeStyle = css("--line");
    ctx.lineWidth = 2;
    const link = (from: [number, number], to: [number, number], midY = (from[1] + to[1]) / 2) => {
      ctx.beginPath();
      ctx.moveTo(from[0], from[1] + r);
      ctx.lineTo(from[0], midY);
      ctx.lineTo(to[0], midY);
      ctx.lineTo(to[0], to[1] - r);
      ctx.stroke();
    };
    const couple = (a: string, b: string): [number, number] => {
      const [ax, ay] = at(a);
      const [bx] = at(b);
      const [l, rr] = ax < bx ? [ax + r, bx - r] : [bx + r, ax - r];
      ctx.beginPath();
      ctx.moveTo(l, ay);
      ctx.lineTo(rr, ay);
      ctx.stroke();
      return [(ax + bx) / 2, ay - r];
    };
    link(at("qv"), at("al"));
    link(at("al"), at("vh"));
    link(at("al"), at("ax"));
    link(at("vh"), at("ab"));
    link(at("ab"), at("ph"));
    const tsars = couple("ax", "n2");
    for (const x of kidXs) link(tsars, [x, kidsY], kidsY - r - 8);
    const queens = couple("ph", "e2");
    link(queens, at("ch"));

    // The mother line, traced in gold behind the people who carry it.
    ctx.save();
    ctx.strokeStyle = LINE_COLOUR.victoria;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const trace = (pts: [number, number][]) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else {
          const [px, py] = pts[i - 1];
          const midY = (py + y) / 2;
          ctx.lineTo(px, midY);
          ctx.lineTo(x, midY);
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
    };
    trace([at("qv"), at("al"), at("vh"), at("ab"), at("ph")]);
    trace([at("al"), at("ax"), [kidXs[2], kidsY]]);
    ctx.restore();

    // People.
    const fs = narrow ? 10.5 : 12.5;
    ctx.font = `${fs}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const person = (x: number, y: number, female: boolean, line: Line, rr = r) => {
      ctx.fillStyle = LINE_COLOUR[line];
      ctx.strokeStyle = css("--ink-soft");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (female) ctx.arc(x, y, rr, 0, Math.PI * 2);
      else ctx.rect(x - rr * 0.9, y - rr * 0.9, rr * 1.8, rr * 1.8);
      ctx.fill();
      ctx.stroke();
    };
    for (const p of PEOPLE) {
      const [x, y] = P(p);
      person(x, y, p.female, p.line);
      p.name()
        .split("\n")
        .forEach((ln, i) => label(ctx, ln, x, y + r + 3 + i * (fs + 2), css("--ink-soft")));
    }
    KIDS.forEach((f, i) => person(kidXs[i], kidsY, f, "victoria", r * 0.8));
    const kidsLabel = tr("他们的四个女儿\n和儿子阿列克谢", "their four daughters\nand son Alexei").split("\n");
    kidsLabel.forEach((ln, i) => label(ctx, ln, KIDS_X * w, kidsY + r + 3 + i * (fs + 2), css("--ink-soft")));

    // The 1993 match: Philip on one side, the children's bones on the other.
    const [px, py] = at("ph");
    ctx.font = `600 ${fs}px ${FONT}`;
    ctx.textAlign = "left";
    const note = tr("1993 年：骨头里的线粒体 DNA\n和菲利普的一致", "1993: the mitochondrial DNA\nin the bones matches Philip's").split("\n");
    const noteW = Math.max(...note.map((n) => ctx.measureText(n).width));
    const nx = Math.min(w - 6 - noteW, px + r + (narrow ? 30 : 60));
    const ny = py - (fs + 3) / 2;
    ctx.save();
    ctx.strokeStyle = css("--accent");
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px + r + 4, py);
    ctx.lineTo(nx - 6, py);
    ctx.moveTo(KIDS_X * w, kidsY + r + 2 * (fs + 2) + 6);
    ctx.lineTo(KIDS_X * w, ny - 6);
    ctx.stroke();
    ctx.restore();
    note.forEach((ln, i) => label(ctx, ln, nx, ny + i * (fs + 3), css("--accent")));

    // Legend.
    ctx.font = `${narrow ? 10.5 : 12}px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = css("--muted");
    ctx.fillText(tr("圆：女　方：男　颜色：身上的线粒体来自哪一条母系", "circle: female · square: male · colour: whose mitochondria they carry"), 8, 12);
    const legendY = h - (narrow ? 34 : 18);
    let lx = 8;
    const entries: [Line, string][] = [
      ["victoria", tr("维多利亚女王的母系", "Queen Victoria's mother line")],
      ["dagmar", tr("沙皇母亲的", "the Tsar's mother's")],
      ["bowes", tr("伊丽莎白母亲的", "Elizabeth's mother's")],
    ];
    let ly = legendY;
    for (const [line, text] of entries) {
      if (lx > 8 && lx + 20 + ctx.measureText(text).width > w) {
        lx = 8;
        ly += 16;
      }
      ctx.fillStyle = LINE_COLOUR[line];
      ctx.beginPath();
      ctx.arc(lx + 5, ly, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css("--muted");
      ctx.fillText(text, lx + 14, ly);
      lx += 26 + ctx.measureText(text).width;
    }
  }

  draw();
}
