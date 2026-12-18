// Small pen drawings shared by the mass and distance rulers. Each symbol occupies 32 × 32.
import { C, FONT, PEN, Stage, circle, mix, wash } from "./lib";
import { bloom, grain, hatch, plate } from "./illustration";
import { tr } from "../i18n";

const person = "M16 7a3 3 0 1 0 0-6a3 3 0 1 0 0 6 M9 18l2-8h10l2 8 M13 12v7l-2 11 M19 12v7l2 11";
const drawings = {
  bacterium: "M6 14L16 5A7 7 0 0 1 26 15L16 24A7 7 0 0 1 6 14Z M12 14q0 5 4 1t5-4 M9 26Q5 24 3 30",
  dust: "M10 11l6-4 8 4-1 6-7 6-8-3Z M4 10l1-1 M25 24l1 1 M14 28h1 M24 4h1 M5 23h1",
  rice: "M5 25C2 20 19 1 26 6S11 34 5 25Z M10 23Q13 17 20 12",
  person,
  whale: "M1 17Q5 12 14 13C21 13 22 18 27 12L22 7Q26 6 28 8L31 4Q32 9 29 13C25 24 7 25 1 19Z M2 18Q7 20 11 18 M10 16h.5 M13 19Q14 25 20 25L17 20 M12 10Q11 5 7 5M13 9Q15 4 18 6",
  people: "M16 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6 M7 14a2.5 2.5 0 1 0 0-5a2.5 2.5 0 1 0 0 5 M25 14a2.5 2.5 0 1 0 0-5a2.5 2.5 0 1 0 0 5 M3 25v-6q1-4 6-3 M29 25v-6q-1-4-6-3 M10 27V19a6 6 0 0 1 12 0v8Z",
  ocean: "M2 10q3 4 7 0t7 0t7 0t7 0 M2 16q3 4 7 0t7 0t7 0t7 0 M2 22q3 4 7 0t7 0t7 0t7 0",
  earth: "M16 2a14 14 0 1 0 .01 0 M6 6l6 4-3 5 7 3-2 4 2 7 M25 6l-6 4 1 5 6 2 1 6",
  protein: "M3 18C12-11 25 25 15 27S14 1 25 7S23 30 9 17S9 3 15 7 M22 17l7 4",
  cell: "M3 18C2 5 21-4 28 11S7 37 3 18Z M13 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M8 18l1 1 M20 9l2 1",
  sand: "M3 17l5-9 12-4 8 8 1 10-14 6-9-3Z M8 8l6 8 14-4 M14 16l1 12",
  finger: "M8 29V12a8 8 0 1 1 16 0v17 M11 15V11a5 5 0 0 1 10 0v4Q16 18 11 15Z M12 23q4 2 8 0",
};

// One small painted medallion follows the current landmark on each ruler.
const medallions = new Map<string, HTMLCanvasElement>();
function medallion(colour: string) {
  if (!medallions.has(colour)) {
    medallions.set(colour, plate(40, 40, c => {
      const round = new Path2D();
      round.arc(20, 20, 19, 0, 2 * Math.PI);
      c.fillStyle = mix(colour, C.paper, 0.14);
      c.fill(round);
      c.clip(round);
      bloom(c, 20, 23, 22, 16, colour, 0.86, 9);
      bloom(c, 27, 30, 16, 12, C.ink, 0.23, 33);
      grain(c, round, 0.46);
      c.lineWidth = 2.5;
      c.strokeStyle = mix(colour, C.ink, 0.47);
      c.stroke(round);
    }));
  }
  return medallions.get(colour)!;
}

const hatching = new Path2D();
for (let j = -3; j < 28; j += PEN.hatchGap) {
  hatching.moveTo(j, 30);
  hatching.lineTo(j + 13, 16);
}

export type Landmark = [number, string, string, keyof typeof drawings];

/** Keep the positions logarithmic even when the phone needs labels spaced evenly. */
export function ruler(s: Stage, marks: Landmark[], min: number, max: number, value: number, colour: string) {
  const { ctx, w, h } = s;
  const y = h / 2;
  const margin = 32;
  const x = (log: number) => margin + ((log - min) / (max - min)) * (w - margin * 2);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillStyle = C.line;
  ctx.fillRect(margin, y - 2, w - 2 * margin, 4);
  ctx.fillStyle = colour;
  ctx.fillRect(margin, y - 2, x(value) - margin, 4);
  for (let p = min; p <= max; p++) {
    ctx.fillStyle = p <= value ? colour : C.dead;
    ctx.fillRect(x(p) - 0.5, y - 5, 1, 10);
  }
  marks.forEach(([v, zh, en, icon], i) => {
    const pos = x(Math.log10(v));
    const dir = i % 2 === 0 ? -1 : 1;
    const passed = Math.log10(v) <= value + 1e-8;
    const active = passed && (i === marks.length - 1 || Math.log10(marks[i + 1][0]) > value + 1e-8);
    const slot = w / (marks.length / 2);
    const cx = w < 540 ? slot * (Math.floor(i / 2) + 0.5) : Math.min(w - 50, Math.max(50, pos));
    const cy = y + dir * (y - 44);
    ctx.strokeStyle = passed ? colour : C.dead;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pos, y + dir * 5);
    ctx.lineTo(cx, cy - dir * 20);
    ctx.stroke();
    circle(ctx, pos, y, 4);
    ctx.fillStyle = passed ? colour : C.card;
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    if (active) ctx.drawImage(medallion(colour), -20, -20, 40, 40);
    const size = active ? 0.94 : 0.86;
    ctx.scale(size, size);
    ctx.translate(-16, -16);
    const art = new Path2D(drawings[icon]);
    ctx.lineWidth = active ? 2.2 : 1.8;
    ctx.strokeStyle = active ? C.card : passed ? colour : C.inkSoft;
    if (icon !== "person" && icon !== "people" && icon !== "protein") {
      ctx.fillStyle = active ? wash(C.card, 0.22) : passed ? wash(colour, 0.2) : wash(C.machine, 0.16);
      ctx.fill(art);
      hatch(ctx, art, hatching, wash(active ? C.card : passed ? colour : C.inkSoft, 0.52));
    }
    ctx.stroke(art);
    ctx.restore();
    ctx.font = `${active ? 650 : 450} 12px ${FONT}`;
    ctx.fillStyle = active ? C.ink : C.inkSoft;
    ctx.fillText(tr(zh, en), cx, cy + dir * 28, slot - 4);
  });
  circle(ctx, x(value), y, 7);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = C.card;
  ctx.lineWidth = 2;
  ctx.stroke();
}
