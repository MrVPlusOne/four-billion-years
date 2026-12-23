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

export interface Short {
  shots: TallShot[];
  /** Heights of a line's captions, where the usual one would cover the picture. */
  captions?: Record<string, number>;
}
