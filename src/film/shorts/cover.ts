// A Short's cover, painted for each place that shows one. Each file in covers/ paints all three shapes.
import { type Pen } from "../../sims/illustration";
import { wash } from "../kit";

/** Width and height of each shape, in units. */
export const SHAPES = { "16x9": [960, 540], "4x3": [720, 540], "3x4": [540, 720] } as const;
export type Shape = keyof typeof SHAPES;

/** A line of a cover's question in the heaviest book face. Letters in `*stars*` take the second ink. */
export function headline(c: Pen, text: string, x: number, y: number, size: number, o: { align?: "left" | "center"; ink?: string; accent?: string; edge?: string } = {}) {
  c.save();
  c.font = `900 ${size}px ${getComputedStyle(document.documentElement).getPropertyValue("--serif")}`;
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  const parts = text.split("*").map((words, i) => ({ words, ink: i % 2 ? o.accent ?? "#ffc21f" : o.ink ?? "#fff8ea" }));
  const width = c.measureText(text.replaceAll("*", "")).width, left = o.align === "center" ? x - width / 2 : x;
  for (const pass of ["edge", "ink"]) {
    let at = left;
    for (const { words, ink } of parts) {
      c.strokeStyle = pass === "edge" ? o.edge ?? wash("#07121c", .94) : ink;
      c.lineWidth = size * (pass === "edge" ? .26 : .016);
      c.strokeText(words, at, y);
      c.fillStyle = ink;
      if (pass === "ink") c.fillText(words, at, y);
      at += c.measureText(words).width;
    }
  }
  c.restore();
}
