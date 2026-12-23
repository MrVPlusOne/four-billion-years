import type { Pen } from "../sims/illustration";
import type { Picture } from "./stage";

/** Seconds on the film's clock, by what is being said. */
export interface Moments {
  /** When a cue begins, or when it reaches a phrase of its script in either language. */
  (cue: string, zh?: string, en?: string): number;
  /** When the last word of a cue has been said. */
  end(cue: string): number;
}

/** A moment written down before the film is timed. */
export type Moment = string | [cue: string, zh: string, en: string] | ((m: Moments) => number);

export interface Shot {
  /** When this shot takes the screen. It stays until the next one does. */
  at: Moment;
  /** Paint the whole 960 × 540 frame as it is at film second `t`. */
  paint?: (c: Pen, t: number, m: Moments) => void;
  /** Or show one of the lecture's own pictures: a drawing or "@figure:step", with a mark to point at. */
  picture?: string;
  focus?: string;
  /** Or build something else to show. */
  make?: (m: Moments) => Picture;
  /** Seconds this shot takes to replace the one before. A cut is 0. */
  fade?: number;
}

/** A heading. An empty one clears the screen of words. */
export type Heading = [at: Moment, zh: string, en: string];

export interface Film {
  shots: Shot[];
  headings: Heading[];
}

export const film = (f: Film) => f;
