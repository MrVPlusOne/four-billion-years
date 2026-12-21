import type { Beat, Board } from "./boards";

type Times = Record<string, (number | number[])[]>;
export interface Lesson {
  key: string;
  folder: string;
  edition(english: boolean): { script: string[][]; times: Times };
  boards: Record<string, Board>;
  topics: Record<string, [string, string]>;
  drawing(name: string, mark: string): HTMLElement;
  demonstrate(figure: HTMLElement, id: string, step: number, progress: number): void;
}

// A lesson can use the same widget in two modes, even in one answer.
export function figureSelector(anchor: string) {
  const [name, mode] = anchor.slice(1).split(".");
  return `[data-sim="${name}"]` + (mode ? `[data-mode="${mode}"]` : "");
}

/** One row per shared cue: id, article anchor, picture, two short titles,
 * and the independently spoken Mandarin and English explanations. */
export function bilingual(key: string, rows: string[][], zh: Times, en: Times,
  beats: Record<string, Beat[]>, drawing: Lesson["drawing"], demonstrate: Lesson["demonstrate"]): Lesson {
  const boards: Lesson["boards"] = {}, topics: Lesson["topics"] = {};
  for (const [id, , picture, title, heading] of rows) {
    topics[id] = [title, heading];
    boards[id] = [picture, [0, title, heading, picture.startsWith("@") ? "" : id], ...(beats[id] ?? [])];
  }
  return {
    key, folder: key + "/", boards, topics, drawing, demonstrate,
    edition(english) {
      return { script: rows.map(r => [r[0], r[1], r[english ? 6 : 5]]), times: english ? en : zh };
    },
  };
}
