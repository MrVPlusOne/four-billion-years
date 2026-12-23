import type { Pen } from "../../sims/illustration";
import type { Moment, Moments } from "../film";

/** One continuous picture of a Short. `paint` fills the whole 540 × 960 frame as it is at second `t` of the Short. */
export interface TallShot {
  /** When it takes the screen. It stays until the next one does. */
  at: Moment;
  paint(c: Pen, t: number, m: Moments): void;
  /** Seconds it takes to replace the one before. A cut is 0. */
  fade?: number;
}

/** A still for the places that ask for one: a moment of the film with a few large words on it. */
export interface Cover {
  at: Moment;
  /** The height in the frame that stays in the middle, however the still is cut. */
  middle: number;
  /** Its words in two halves, set as one line when `row` is true. */
  zh: [string, string];
  row?: boolean;
  /** Baseline of the first line, and the size of the letters. */
  y: number;
  size: number;
}

export interface Short {
  covers?: Cover[];
  shots: TallShot[];
  /** Heights of a line's captions, where the usual one would cover the picture. */
  captions?: Record<string, number>;
}
