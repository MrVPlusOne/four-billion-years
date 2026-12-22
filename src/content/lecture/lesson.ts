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
  /** Hand-overs, keyed by the clip whose last words invite the viewer to try. */
  turns?: Record<string, Turn>;
}

/** The lecture stops when the clip ends and gives the figure to the viewer,
 * in the state the lecturer left it. */
export interface Turn {
  /** What to try and what to watch for, Mandarin then English. */
  task: [string, string];
  /** Where the lecturer's own run of the same experiment reaches its result:
   * a later clip, and the seconds into its Mandarin and English recordings
   * where that sentence starts. Leave it out when the lecture moves straight on. */
  result?: [id: string, mandarin?: number, english?: number];
}

// A lesson can use the same widget in two modes, even in one answer.
export function figureSelector(anchor: string) {
  const [name, mode] = anchor.slice(1).split(".");
  return `[data-sim="${name}"]` + (mode ? `[data-mode="${mode}"]` : "");
}

/** One row per shared cue: id, article anchor, picture, two short titles,
 * and the independently spoken Mandarin and English explanations. */
export function bilingual(key: string, rows: string[][], zh: Times, en: Times,
  beats: Record<string, Beat[]>, drawing: Lesson["drawing"], demonstrate: Lesson["demonstrate"],
  turns: Lesson["turns"] = {}): Lesson {
  const boards: Lesson["boards"] = {}, topics: Lesson["topics"] = {};
  for (const [id, , picture, title, heading] of rows) {
    topics[id] = [title, heading];
    boards[id] = [picture, [0, title, heading, picture.startsWith("@") ? "" : id], ...(beats[id] ?? [])];
  }
  return {
    key, folder: key + "/", boards, topics, drawing, demonstrate, turns,
    edition(english) {
      return { script: rows.map(r => [r[0], r[1], r[english ? 6 : 5]]), times: english ? en : zh };
    },
  };
}
